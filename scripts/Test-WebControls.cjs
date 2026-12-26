// node scripts/Test-WebControls.cjs <headless-chromium.exe> [412,915] [--source]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const browser = process.argv[2], size = process.argv[3] || '412,915', readable = process.argv.includes('--source');
const touch = process.argv.includes('--touch');
const keyboard = process.argv.includes('--keyboard');
const dark = process.argv.includes('--dark');
const screenshot = process.argv.find(arg => arg.startsWith('--screenshot='))?.slice('--screenshot='.length);
const root = path.resolve(__dirname, '..');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'tm-web-controls-'));
assert.ok(browser && fs.existsSync(browser), 'Pass a Chromium headless executable.');
const setup = `
    const originalMatchMedia = window.matchMedia.bind(window);
    window.matchMedia = query => {
        const media = originalMatchMedia(query);
        if (query.includes('viewport-segments')) {
            Object.defineProperty(media, 'matches', {get: () => query.includes(window.testFold + '-viewport-segments') || originalMatchMedia(query).matches});
        }
        return media;
    };
    if (${keyboard}) Object.defineProperty(screen.orientation, 'type', {value: 'portrait-primary'});
    window.addEventListener('error', event => { if (event.message) document.documentElement.dataset.failure ??= event.message; });
    window.alert = () => {}; window.confirm = () => true; window.open = () => null;
    if (${touch}) Object.defineProperty(navigator, 'userAgent', {value: 'Mozilla/5.0 (Android 15; Mobile)'});
    else Object.defineProperty(navigator, 'userAgent', {value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'});
    Object.defineProperty(navigator, 'vibrate', {value: ${process.argv.includes("--no-vibration") ? "undefined" : "ms => window.testVibration = ms"}});
    navigator.serviceWorker.register = () => Promise.resolve();
    localStorage.setItem('currentLang', 'en');
`;
const test = `(async () => {
    const check = (condition, name) => { if (!condition) throw Error(name); };
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const frame = () => new Promise(requestAnimationFrame);
    const css = (element, pseudo) => getComputedStyle(element, pseudo);
    for (let attempt = 0; attempt < 50 && (typeof lngObject === 'undefined' || !lngObject || typeof db === 'undefined' || !db); attempt++) await wait(100);
    check(lngObject && db, 'local translations and timer storage load');
    if (${dark}) { selectedColor = 1; applyTheme(); }
    await frame();
    if (!dialogWelcome.open) dialogWelcome.showModal();
    const welcomePage = matchMedia('(orientation: landscape) and (pointer: coarse) and (max-height: 480px)').matches;
    check(dialogWelcome.classList.contains('dialog-page-active') === welcomePage, 'Welcome uses only the short touch-landscape page policy');
    const welcomeHeader = dialogWelcome.querySelector('.dialog-header');
    const welcomeActions = dialogWelcome.querySelector('.ui-dialog__actions');
    const welcomeBounds = dialogWelcome.getBoundingClientRect();
    if (welcomePage) {
        check(Math.abs(welcomeBounds.width - innerWidth) < 1 && Math.abs(welcomeBounds.height - innerHeight) < 1, 'Welcome fills the available viewport: '+[welcomeBounds.width,welcomeBounds.height,innerWidth,innerHeight,css(dialogWelcome).width,css(dialogWelcome).height,css(dialogWelcome).maxWidth,css(dialogWelcome).padding,css(dialogWelcome).borderWidth,css(dialogWelcome).boxSizing,css(document.body).margin,css(document.documentElement).zoom]);
        check(Math.abs(welcomeHeader.getBoundingClientRect().top - welcomeActions.getBoundingClientRect().top) < 1, 'Welcome actions share the top title row');
        check(!welcomeHeader.querySelector('.dialog-close-icon'), 'Welcome explicitly omits the X');
        check(btnYesChallenge.checkVisibility() && btnNoChallenge.checkVisibility(), 'Welcome keeps explicit Yes and No in the top row');
        check(css(welcomeHeader).backgroundColor === css(welcomeActions).backgroundColor, 'Welcome top bar has one background');
        check(css(welcomeHeader).backgroundColor === (selectedColor === 1 ? 'rgb(36, 36, 36)' : 'rgb(255, 255, 255)'), 'Welcome uses the Android app-bar surface');
        check(welcomeHeader.getBoundingClientRect().height === 64, 'Welcome uses the Android full-screen app-bar height');
        btnNoChallenge.click();
        check(!dialogWelcome.open, 'Welcome No invokes the existing dismissal');
    } else {
        check(welcomeBounds.width < innerWidth && css(welcomeActions).display === 'flex', 'compact Welcome retains footer actions');
        dialogWelcome.querySelector('.close').click();
    }
    check(document.querySelector('#superContainer').checkVisibility(), 'main timer visible');
    check(!document.querySelector('#extrasDialog, #preAgenda, #personalPresets, #switch-meeting-panel'), 'web editions retain their smaller feature set');
    const bar = document.getElementById('options');
    const more = () => document.getElementById('btnMoreOptions');
    const toolbarButtons = [...bar.querySelectorAll('.btnAction')].filter(b => b !== more() && b.style.display !== 'none');
    const gap = parseFloat(css(bar).columnGap);
    if (${keyboard}) check(innerWidth > innerHeight && document.documentElement.classList.contains('touch-portrait'),
        'keyboard test requires a short viewport on a portrait touch device');
    const needsMore = ${touch} && (${keyboard} || matchMedia('(orientation: portrait)').matches) &&
        toolbarButtons.length * (toolbarButtons[0].getBoundingClientRect().width + gap) - gap > bar.getBoundingClientRect().width;
    check(!!more() === needsMore, 'overflow only on crowded mobile portrait bars');
    if (${keyboard}) check(needsMore, 'keyboard test requires a crowded toolbar');
    if (needsMore) {
        const last = toolbarButtons.at(-1);
        check(!last.offsetWidth && more().offsetTop === toolbarButtons[0].offsetTop, 'one collapsed row');
        more().click();
        check(last.offsetWidth && last.offsetTop > more().offsetTop, 'more reveals additional actions');
        more().click();
        check(!last.offsetWidth, 'more collapses additional actions');
        more().click();
    }
    const main = document.querySelector('#cmbSpeechType'), shell = main.parentElement;
    const language = document.querySelector('#ddLang');
    check(css(main).appearance === 'none' && css(language).appearance === 'none', 'main and language selects use the same component');
    check(css(shell, '::after').content === css(language.parentElement, '::after').content, 'select arrows are shared');
    check(Math.abs(main.getBoundingClientRect().width - shell.getBoundingClientRect().width) <= 1, 'hidden custom action leaves full width');
    const originalArrow = parseFloat(css(shell, '::after').insetInlineEnd);
    main.value = '99'; main.dispatchEvent(new Event('change', { bubbles: true })); await frame();
    check(dialogCustomTimes.open && !btnEditCustom.hidden, 'custom choice opens the existing editor');
    check(parseFloat(css(shell, '::after').insetInlineEnd) >= originalArrow + 44, 'visible edit action reserves arrow space');
    const action = btnEditCustom.getBoundingClientRect(), mainBounds = main.getBoundingClientRect();
    check(action.left >= mainBounds.right && action.right <= shell.getBoundingClientRect().right + 1, 'custom edit button has its own column');
    txtCustom.value = 'Control test'; txtCustom.focus();
    check(css(txtCustom.nextElementSibling).top === '3px', 'custom name floats its label');
    for (const direction of ['ltr', 'rtl']) {
        document.documentElement.dir = direction;
        const clock = document.querySelector('#lblMin').getBoundingClientRect(), field = txtMin.getBoundingClientRect();
        check(clock.left >= field.left - 1 && clock.right <= field.right + 1 && Math.abs(clock.top + clock.height / 2 - field.top - field.height / 2) < 1,
            'duration accessory fits and is centered in ' + direction);
    }
    document.documentElement.dir = 'ltr';
    function checkSegments(dialogs, fullscreen = false) {
        // Headless Chromium exposes a single screen. Exercise the actual segment
        // rules with fixed first-pane dimensions for both hinge orientations.
        const responsive = [...document.styleSheets].find(sheet => sheet.href?.includes('/responsive.'));
        for (const axis of ['horizontal', 'vertical']) {
            const width = axis === 'horizontal' ? Math.floor(innerWidth / 2) - 5 : innerWidth;
            const height = axis === 'vertical' ? Math.floor(innerHeight / 2) - 5 : innerHeight;
            const simulation = document.createElement('style');
            simulation.textContent = [...responsive.cssRules]
                .filter(rule => rule.conditionText?.includes(axis + '-viewport-segments'))
                .flatMap(rule => [...rule.cssRules]).map(rule => rule.cssText).join(' ')
                .replaceAll('env(viewport-segment-width 0 0)', width + 'px')
                .replaceAll('env(viewport-segment-height 0 0)', height + 'px')
                .replaceAll('env(viewport-segment-right 0 0)', width + 'px')
                .replaceAll('env(viewport-segment-bottom 0 0)', height + 'px')
                .replaceAll('env(viewport-segment-left 0 0)', '0px')
                .replaceAll('env(viewport-segment-top 0 0)', '0px');
            document.head.append(simulation);
            window.testFold = axis;
            window.dispatchEvent(new Event('resize'));
            for (const dialog of dialogs) {
                const rect = dialog.getBoundingClientRect();
                const fits = rect.left >= 0 && rect.top >= 0 && rect.right <= width && rect.bottom <= height;
                check(rect.width > 0 && rect.height > 0 && fits && (!fullscreen || (rect.width === width && rect.height === height)),
                    dialog.id + ' fits first ' + axis + ' segment');
            }
            simulation.remove();
            delete window.testFold;
            window.dispatchEvent(new Event('resize'));
        }
    }
    txtMin.click();
    check(dialogSetTime.open, 'readonly duration uses the existing editor');
    checkSegments([dialogCustomTimes, dialogSetTime]);
    for (const id of ['txtH', 'txtM', 'txtS']) {
        const number = document.getElementById(id);
        check(number.classList.contains('ui-textfield__input--numeric') && css(number).borderBottomStyle === 'solid' && css(number).paddingTop === '0px',
            'numeric duration fields reuse the underline without floating-label padding');
    }
    document.getElementById('txtH').value = '0'; document.getElementById('txtM').value = '1'; document.getElementById('txtS').value = '0';
    document.getElementById('btnSetTime').click();
    check(!dialogSetTime.open && txtMin.value === '00:01:00', 'setting a duration writes the selected input');
    txtAvg.value = '00:02:00'; txtMax.value = '00:03:00'; btnSave.click();
    check(!dialogCustomTimes.open && minimum === 60 && average === 120 && maximum === 180, 'saving custom timing retains validation and timer behavior');

    function tripleClick(button, pointerType, counts) {
        for (const detail of counts) {
            button.dispatchEvent(new PointerEvent('click', { bubbles: true, pointerType, detail }));
        }
    }
    tripleClick(btnClap, 'mouse', [1, 1, 1]);
    check(dialogSetTime.open, 'three mouse clicks open Clapping even when browser counts reset');
    checkSegments([dialogSetTime]);
    dialogSetTime.querySelector('.close').click();

    addNewTime('Checkbox test', 'Speech', '00:01:00', '00:02:00', '00:03:00', '00:02:30', 'green', false);
    addNewTime('Second speaker', 'Speech', '00:01:00', '00:02:00', '00:03:00', '00:02:30', 'green', false);
    await wait(100); printTable();
    for (let attempt = 0; attempt < 30 && !speakers.rows.length; attempt++) await wait(50);
    check(speakers.rows.length >= 2, 'saved results render for select all');
    dialogTimeTable.showModal();
    check(speakers.rows[0].cells[3].textContent === '02:30', 'short results omit the hours');
    btnCompress.click(); await frame();
    const range = speakers.rows[0].cells[2], duration = speakers.rows[0].cells[3];
    check(range.textContent === '01:00 - 03:00' && range.scrollWidth <= range.clientWidth &&
        duration.scrollWidth <= duration.clientWidth, 'compact range and time fit without truncation');
    btnCompress.click(); btnMultiple.click(); await frame();
    for (const direction of ['ltr', 'rtl']) {
        document.documentElement.dir = direction;
        for (const cell of document.querySelectorAll('#tblResults .timer-check-cell')) {
            const box = cell.getBoundingClientRect(), checkbox = cell.querySelector('input').getBoundingClientRect();
            check(css(cell).paddingInlineStart === '4px' && checkbox.left >= box.left && checkbox.right <= box.right && checkbox.top >= box.top && checkbox.bottom <= box.bottom,
                'selection checkboxes are not clipped in ' + direction);
        }
    }
    document.documentElement.dir = 'ltr';
    tickAll.checked = false; tickAll.dispatchEvent(new Event('change'));
    check(getSelectedIDs().length === 0, 'uncheck all retains selection behavior');
    tickAll.checked = true; tickAll.dispatchEvent(new Event('change'));
    check(getSelectedIDs().length > 0, 'check all retains export selection IDs');
    check(!document.getElementById('resultsPagination'), 'results stay scrollable without adding pagination');
    dialogTimeTable.close();

    const buttons = [btnRestart, btnPause, btnStop], disabled = buttons.map(button => button.disabled), theme = selectedColor;
    buttons.forEach(button => button.disabled = true);
    for (const nextTheme of [1, 0, 1, 0]) {
        selectedColor = nextTheme; applyTheme();
        for (const ink of ['', 'light', 'dark']) {
            if (ink) document.getElementById('controls').dataset.timerInk = ink;
            else delete document.getElementById('controls').dataset.timerInk;
            const expectedInk = ink === 'light' || (!ink && nextTheme === 1) ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)';
            check(css(document.body).filter === 'none' && css(dialogWelcome).filter === 'none', 'themes do not filter surfaces');
            check(buttons.every(button => css(button).color === expectedInk && css(button).opacity === '0.35'), 'disabled timer icons match through theme switches: ' + JSON.stringify({nextTheme,ink,buttons:buttons.map(b=>({id:b.id,color:css(b).color,opacity:css(b).opacity,token:css(b).getPropertyValue('--action-disabled-opacity')}))}));
        }
    }
    delete document.getElementById('controls').dataset.timerInk;
    selectedColor = theme; applyTheme(); buttons.forEach((button, index) => button.disabled = disabled[index]);

    btnAbout.click(); await frame();
    const about = document.getElementById('aboutDialog'), header = about.querySelector('.dialog-header');
    const pageTitle = header.querySelector('[data-dialog-page-title]');
    check(pageTitle && pageTitle.checkVisibility() === about.classList.contains('dialog-page-active'), 'About title appears only in the full-screen header');
    if (innerWidth <= 600 || innerHeight <= 480) { const rect = about.getBoundingClientRect(); check(Math.abs(rect.width - innerWidth) < 1 && Math.abs(rect.height - innerHeight) < 1, 'About fills compact screens: '+[rect.width,rect.height,innerWidth,innerHeight,css(about).width,css(about).height]); }
    document.getElementById('easterEggLink').click(); await frame();
    const mirror = document.getElementById('easterEggDialog');
    const game = document.getElementById('memoryGameIframe').getBoundingClientRect();
    const footer = document.getElementById('footerEasterEgg').getBoundingClientRect();
    const mirrorHeader = mirror.querySelector('.dialog-header');
    const mirrorClose = mirrorHeader.querySelector('.dialog-close-icon');
    const page = about.classList.contains('dialog-page-active');
    check(mirror.open && game.height > 0 && mirrorClose.checkVisibility() === page, 'mirror uses shared close control');
    if (page) {
        check(mirrorHeader.offsetHeight === 64 && !mirrorHeader.textContent.trim() &&
            !document.getElementById('btnCloseIframe').checkVisibility(), 'mirror uses close-only app bar without footer close');
        check(game.left === 0 && game.top === 64 && game.width === innerWidth && game.bottom === innerHeight, 'game fills area below app bar');
    } else {
        check(Math.abs(game.bottom - footer.top) < 1, 'desktop game reaches the close bar');
    }
    checkSegments([about, mirror], true);
    (page ? mirrorClose : document.getElementById('btnCloseIframe')).click();
    check(!mirror.open && about.open, 'closing the game returns to About');
    const actions = document.getElementById('divCloseAbout'), actionButton = document.getElementById('btnSponsor2Us');
    const compact = matchMedia('(max-width: 600px), (max-height: 480px)').matches;
    if (compact) {
        const head = header.getBoundingClientRect(), controls = actions.getBoundingClientRect(), button = actionButton.getBoundingClientRect();
        check(css(header).backgroundColor === css(actions).backgroundColor && css(header).backgroundColor === (selectedColor === 1 ? 'rgb(36, 36, 36)' : 'rgb(255, 255, 255)'), 'About uses one Android app-bar surface');
        check(head.height === 64, 'About uses the Android full-screen app-bar height');
        check(css(about).display === 'grid' && css(actions).position === 'static', 'fullscreen header actions use shared layout without an absolute override');
        check(Math.abs(head.top - controls.top) < 1 && button.left >= head.right - 1 && button.right <= innerWidth && button.top >= head.top && button.bottom <= controls.bottom,
            'fullscreen action buttons fit the top-right row');
        check(Math.abs(head.right - controls.left) < 1 && Math.abs(head.bottom - controls.bottom) < 1 &&
            css(header).borderBottomStyle === 'solid' && css(actions).borderBottomStyle === 'solid' &&
            css(header).borderBottomWidth === css(actions).borderBottomWidth && css(header).borderBottomColor === css(actions).borderBottomColor,
            'fullscreen header divider continues across the close and action cells');
    } else check(css(about).display === 'flex' && actions.getBoundingClientRect().top >= header.getBoundingClientRect().bottom,
        'compact dialog keeps actions in the footer');
    document.getElementById('translators-tab').click();
    check(document.getElementById('translators-tab').getAttribute('aria-selected') === 'true', 'translations tab remains functional');
    const credit = document.querySelector('#bodyTranslators .ui-list__item');
    check(css(credit).paddingTop === '8px', 'translations spacing is preserved');
    document.getElementById('help-tab').click();
    const helpIcons = [...document.querySelectorAll('#bodyHelp .about-icons')];
    check(helpIcons.length === 18 && helpIcons.every(img => img.naturalWidth && img.offsetWidth >= 32), 'full-size help icons load');
    const legend = document.querySelectorAll('#bodyHelp td[data-tag^="help"]');
    check(legend.length === 10 && [...legend].every(cell => cell.textContent && cell.textContent !== 'undefined'), 'toolbar descriptions');
    check([...document.querySelectorAll('#bodyHelp .help-shortcut')].every(box => box.firstElementChild.querySelector('img') && box.scrollWidth <= box.clientWidth + 1), 'shortcut icons fit');
    const gestures = document.querySelector('#tripleTapHelp + table');
    check([...gestures.querySelectorAll('td:last-child')].every(cell => css(cell).direction === 'ltr' && ['left', 'start'].includes(css(cell).textAlign)), 'gesture descriptions align left');
    check(document.querySelectorAll('#bodyHelp table')[1] === gestures, 'triple-tap help follows Options');
    check(gestures.tBodies[0].rows.length === 4 && gestures.textContent.includes('1 minute 45 seconds'), 'four triple-tap actions and grace limit');
    check([...gestures.querySelectorAll('td')].every(cell => cell.scrollWidth <= cell.clientWidth + 1), 'gesture instructions fit the help table');
    check(document.querySelector('#bodyHelp table').classList.contains('ui-data-table--compact'), 'Help uses the shared compact table');
    check(Math.abs(language.getBoundingClientRect().width - language.parentElement.getBoundingClientRect().width) < 1, 'language select fills its field');
    about.close();
    check(css(btnBeep).display !== 'none' && css(btnClap).display !== 'none', 'audio controls available');
    const expectVibration = ${touch && !process.argv.includes('--no-vibration')};
    check((css(btnVibrate).display !== 'none') === expectVibration, 'vibration visibility');
    browserStartVibrate();
    check(window.testVibration === (expectVibration ? 1000 : undefined), 'vibration playback');
    btnBeep.click(); btnClap.click();
    check(getLocalStorageValue('isBeepEnabled') === 'true' && getLocalStorageValue('isClappingEnabled') === 'true', 'sound preferences saved');
    const name = txtSpeaker.value; pauseTimer();
    for (let i = 0; i < 50 && (!timerSounds.beep.buffer || !timerSounds.clapping.buffer); i++) await wait(50);
    browserStartBeep(); browserStartClapping();
    check(timerSounds.beep.source && timerSounds.clapping.source, 'both MP3 cues play');
    const first = timerSounds.beep.source;
    browserStartBeep();
    check(timerSounds.beep.source !== first, 'beep restarts for each cue');
    check(isStarted, 'existing timer starts with custom intervals');
    window.dispatchEvent(new Event('resize')); await wait(550);
    check(isStarted && txtSpeaker.value === name, 'resize preserves the active speech');
    pauseTimer(); check(isPaused, 'existing timer pauses');
    btnRestart.click(); check(!isStarted, 'existing timer resets');
    for (const [button, enabled] of [
        [btnChampion, () => isNinjaMode],
        [btnBeep, () => isTextPreviewMode],
        [btnInvert, () => isColorBlindnessEnabled]
    ]) {
        const before = enabled();
        tripleClick(button, 'mouse', [1, 1, 1]);
        check(enabled() !== before, button.id + ' mouse shortcut');
        tripleClick(button, 'touch', [1, 2, 3]);
        check(enabled() === before, button.id + ' touch shortcut');
    }
    btnAbout.click(); document.getElementById('translators-tab').click();
    await wait(350); await frame();
    check(css(about).opacity === '1', 'dialog opening animation completes');
    document.documentElement.dataset.controls = 'passed';
})().catch(error => document.documentElement.dataset.failure = error.stack).finally(() => fetch('/test-complete'));`;

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const gates = new Set();
const server = http.createServer((request, response) => {
    const relative = new URL(request.url, 'http://localhost').pathname.slice(1);
    if (relative === 'test-gate') { gates.add(response); response.on('close', () => gates.delete(response)); return; }
    if (relative === 'test-complete') { response.writeHead(204).end(); for (const gate of gates) gate.writeHead(204).end(); gates.clear(); return; }
    let file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
    if (readable && /\.min\.(css|js)$/.test(file)) { const source = file.replace(/\.min\.(css|js)$/, '.$1'); if (fs.existsSync(source)) file = source; }
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return response.writeHead(404).end();
    const extension = path.extname(file);
    let content = fs.readFileSync(file);
    if (extension === '.html') {
        content = content.toString().replace(/<script\b[^>]*src=["']https?:[^>]*>[\s\S]*?<\/script>/gi, '');
        content = content.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'none';"><script>${setup}</script>`);
        content = content.replace('</body>', '<img src="/test-gate" hidden alt=""><script>' + test + '</script></body>');
    }
    response.writeHead(200, { 'Content-Type': (mime[extension] || 'application/octet-stream') + (['.html', '.css', '.js', '.json'].includes(extension) ? '; charset=utf-8' : '') }).end(content);
});
server.listen(0, '127.0.0.1', () => {
    const child = spawn(browser, ['--headless=new', '--disable-gpu', '--disable-background-networking', '--no-first-run',
        '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--force-device-scale-factor=1', '--window-size=' + size,
        ...(touch ? ['--blink-settings=primaryPointerType=2,availablePointerTypes=2'] : []),
        ...(dark ? ['--force-dark-mode'] : []), '--user-data-dir=' + profile, '--dump-dom',
        ...(screenshot ? ['--screenshot=' + path.resolve(screenshot)] : []),
        `http://127.0.0.1:${server.address().port}/index.html`], { windowsHide: true });
    let stdout = '', stderr = '';
    child.stdout.on('data', data => stdout += data); child.stderr.on('data', data => stderr += data);
    const timeout = setTimeout(() => child.kill(), 25000);
    child.on('error', error => console.error(error.message));
    child.on('close', code => {
        clearTimeout(timeout); server.close(); server.closeAllConnections();
        try {
            assert.equal(code, 0, stderr.slice(-1000));
            const opening = stdout.slice(0, 2000);
            assert.match(opening, /data-controls="passed"/, stdout.match(/data-failure="[^"]+/)?.[0] || 'Browser test did not complete');
            assert.doesNotMatch(opening, /data-failure=/);
            console.log('PASS ' + path.basename(root) + ' ' + size + ' ' + (readable ? 'source' : 'minified') + ': fields, duration editing, checkbox bounds, theme states, fullscreen header actions, translations, and timer behavior.');
        } catch (error) { console.error(error.message); process.exitCode = 1; }
    });
});
