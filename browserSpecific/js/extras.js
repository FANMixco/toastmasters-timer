var browserResult = new UAParser().getResult();

(() => {
    btnEmail.style.display = 'none';

    if (os === "iOS") {
        btnVibrate.style.display = "none";
    }

    if (browserResult.browser.name === '2345Explorer' || browserResult.browser.name === 'IE' || browserResult.browser.name === 'IEMobile')
        alert('Unsupported Browser. Please download a modern browser like Chrome or Firefox');

    setTimeout(() => {
        // iPadOS can request desktop sites with a Macintosh user agent.
        const appleMobile = os === 'iOS' ||
            (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
        if (appleMobile && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches) {
            // @khmyznikov/pwa-install 0.7.0
            import('../../js/lib/pwa-install/pwa-install.bundle.js').then(() => {
                const installer = document.createElement('pwa-install');
                installer.setAttribute('manifest-url', 'manifest.json');
                document.body.appendChild(installer);
            }).catch(error => console.warn('Could not load install instructions', error));
        }

        try {
            if (lngObject.copyright3) {
                document.getElementById('spanCopyright3').innerHTML = `. ${lngObject.copyright3}`;
            }
        } catch { }

    }, 1000);
})();

function insertIAd() {
    // Create a new script element
    const script = document.createElement('script');

    // Set the attributes for the script element
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.dataset.zone = '12486976';
    script.src = 'https://al5sm.com/tag.min.js';

    // Append the script to the head or body
    document.body.appendChild(script);
}

//Translator
load();

//Analytics
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());

gtag('config', 'G-8XCS79V4BL');

setTimeout(() => {
    const about3 = document.getElementById('about3');

    about3.innerHTML = about3.innerHTML.replace('{0}', new Date().getFullYear());
}, 1500);

if (typeof navigator.serviceWorker !== 'undefined') {
    navigator.serviceWorker.register('pwabuilder-sw.js');
}

(() => {
    const footer = document.getElementById('footerApp');
    const gap = 12;
    let attachedButton;
    const watchWidget = new MutationObserver(connectWidget);
    watchWidget.observe(document.body, { childList: true });
    connectWidget();

    function connectWidget() {
        // The widget appends a panel, button and message on each DOMContentLoaded.
        const [button, ...duplicates] = document.querySelectorAll('body > #bmc-wbtn');
        for (const duplicate of duplicates) {
            const panel = duplicate.previousElementSibling;
            const message = duplicate.nextElementSibling;
            if (panel?.querySelector('#bmc-close-btn')) panel.remove();
            if (message?.textContent === document.querySelector('script[data-name="BMC-Widget"]')?.dataset.message) {
                message.remove();
            }
            duplicate.remove();
        }
        if (!button || button === attachedButton) return;
        attachedButton = button;

        const message = button.nextElementSibling;
        const circle = document.querySelector('.circle');
        const margin = parseFloat(getComputedStyle(button).bottom) || 18;
        // Keep the widget's fade and scale, without animating layout changes.
        button.style.transitionProperty = 'opacity, transform, background-color';
        message.classList.add('coffee-message');
        message.style.boxSizing = 'border-box';
        message.style.padding = '7px 10px';
        message.style.lineHeight = '1.2';
        message.style.transformOrigin = 'right center';

        const update = () => {
            const footerBounds = footer.getBoundingClientRect();
            const ring = circle.getBoundingClientRect();
            const width = document.documentElement.clientWidth;
            const height = document.documentElement.clientHeight;
            const buttonSize = button.offsetHeight;
            const right = width - margin;
            const aboveFooter = right - button.offsetWidth < footerBounds.right &&
                right > footerBounds.left && footerBounds.top > 0;
            const bottom = aboveFooter ? Math.max(margin, Math.ceil(height - footerBounds.top + gap)) : margin;
            const available = height - bottom - ring.bottom;
            const sideWidth = right - button.offsetWidth - gap - margin;
            const stacked = sideWidth < 270 && available >= buttonSize + 96;
            message.style.fontSize = width < 600 || height < 850 ? '14px' : '16px';
            message.style.maxWidth = Math.min(300, stacked ? width - 2 * margin : sideWidth) + 'px';
            message.style.right = (stacked ? margin : margin + button.offsetWidth + gap) + 'px';

            // The widget floats over the page. Never change the timer's layout.
            const messageBottom = bottom + (stacked ? buttonSize + gap : (buttonSize - message.offsetHeight) / 2);
            button.style.bottom = bottom + 'px';
            message.style.bottom = messageBottom + 'px';

            // Omit the temporary greeting if it would obscure the dial or footer.
            const x = width - parseFloat(message.style.right);
            const y = height - messageBottom;
            const cx = ring.left + ring.width / 2;
            const cy = ring.top + ring.height / 2;
            const dx = Math.max(x - message.offsetWidth - cx, cx - x, 0);
            const dy = Math.max(y - message.offsetHeight - cy, cy - y, 0);
            const coversDial = Math.hypot(dx, dy) < ring.width / 2 + gap;
            const coversFooter = x - message.offsetWidth < footerBounds.right && y > footerBounds.top - 4;
            message.style.clipPath = coversDial || coversFooter ? 'inset(100%)' : '';
        };
        if ('ResizeObserver' in window) {
            const observer = new ResizeObserver(update);
            observer.observe(footer);
            observer.observe(button);
            observer.observe(circle);
        }
        window.addEventListener('resize', update);
        window.visualViewport?.addEventListener('resize', update);
        update();
    }
})();

// Keep the mobile portrait toolbar on one line until the user expands it.
(() => {
    if (os !== 'Android' && os !== 'iOS') return;

    const bar = document.getElementById('options');
    const actions = [...bar.querySelectorAll('.btnAction')].filter(button => button.style.display !== 'none');
    const portrait = matchMedia('(orientation: portrait)');
    const more = document.createElement('button');
    more.type = 'button';
    more.id = 'btnMoreOptions';
    more.className = 'btnAction';
    more.setAttribute('aria-label', 'More options');
    more.innerHTML = '<img src="browserSpecific/img/icons/dots-horizontal.svg" alt="">';

    function expand(open) {
        more.setAttribute('aria-expanded', String(open));
    }

    function layout() {
        const width = bar.getBoundingClientRect().width;
        if (!width) return;
        const gap = parseFloat(getComputedStyle(bar).columnGap);
        const size = actions[0].getBoundingClientRect().width;
        const slots = Math.max(1, Math.floor((width + gap) / (size + gap)));
        // The soft keyboard can make a portrait phone's viewport landscape.
        const portraitLayout = portrait.matches || document.documentElement.classList.contains('touch-portrait');
        if (!portraitLayout || slots >= actions.length) {
            more.remove();
            return;
        }
        const firstExtra = actions[slots - 1];
        if (more.nextElementSibling === firstExtra) return;
        firstExtra.before(more);
        more.setAttribute('aria-controls', actions.slice(slots - 1).map(button => button.id).join(' '));
        expand(false);
    }

    more.addEventListener('click', () => expand(more.getAttribute('aria-expanded') !== 'true'));
    bar.addEventListener('keydown', event => {
        if (event.key === 'Escape' && more.isConnected && more.getAttribute('aria-expanded') === 'true') {
            expand(false);
            more.focus();
        }
    });
    const observer = new ResizeObserver(() => requestAnimationFrame(layout));
    observer.observe(bar);
    observer.observe(actions[0]);
    window.addEventListener('DOMContentLoaded', layout);
    portrait.addEventListener('change', layout);
    layout();
})();
