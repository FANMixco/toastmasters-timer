// Detects if device is in standalone mode
const isInStandaloneMode = () => ('standalone' in window.navigator) && (window.navigator.standalone);

var browserResult = new UAParser().getResult();

(() => {
    btnEmail.style.display = 'none';

    if (os === "iOS") {
        btnVibrate.style.display = "none";
    }

    if (browserResult.browser.name === '2345Explorer' || browserResult.browser.name === 'IE' || browserResult.browser.name === 'IEMobile')
        alert('Unsupported Browser. Please download a modern browser like Chrome or Firefox');

    setTimeout(() => {
        // Checks if should display install popup notification:
        if (os === "iOS" && !isInStandaloneMode())
            showSnackbar(lngObject.installiOS, 3000);

        try {
            if (lngObject.copyright3) {
                document.getElementById('spanCopyright3').innerHTML = `. ${lngObject.copyright3}`;
            }
        } catch { }

        timeDialogInvert(selectedColor);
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
        const dial = document.getElementById('circleCntrls');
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
            const area = dial.getBoundingClientRect();
            const width = document.documentElement.clientWidth;
            const height = document.documentElement.clientHeight;
            const buttonSize = button.offsetHeight;
            const right = width - margin;
            const aboveFooter = right - button.offsetWidth - gap - 300 < footerBounds.right &&
                right > footerBounds.left && footerBounds.top > area.top;
            const bottom = aboveFooter ? Math.max(margin, Math.ceil(height - footerBounds.top + gap)) : margin;
            const available = height - bottom - area.top;
            const sideWidth = right - button.offsetWidth - gap - margin;
            const stacked = sideWidth < 270 && available - area.width >= buttonSize + 96;
            message.style.fontSize = width < 600 || height < 850 ? '14px' : '16px';
            message.style.maxWidth = Math.min(300, stacked ? width - 2 * margin : sideWidth) + 'px';
            message.style.right = (stacked ? margin : margin + button.offsetWidth + gap) + 'px';
            const row = Math.max(message.offsetHeight, buttonSize);
            const groupHeight = stacked ? buttonSize + gap + message.offsetHeight : row;
            button.style.bottom = bottom + (stacked ? 0 : (row - buttonSize) / 2) + 'px';
            message.style.bottom = bottom + (stacked ? buttonSize + gap : (row - message.offsetHeight) / 2) + 'px';

            // Only reserve space when the widget would reach the dial.
            const clearance = area.bottom - (height - bottom - groupHeight - gap);
            dial.style.paddingBottom = '0px';
            const circle = dial.querySelector('.circle').getBoundingClientRect();
            const room = area.bottom - circle.bottom;
            const padding = clearance > room ? Math.min(clearance, 2 * (clearance - room)) : 0;
            dial.style.boxSizing = 'border-box';
            dial.style.paddingBottom = Math.ceil(padding) + 'px';
        };
        if ('ResizeObserver' in window) {
            const observer = new ResizeObserver(update);
            observer.observe(footer);
            observer.observe(button);
            observer.observe(dial, { box: 'border-box' });
        }
        window.addEventListener('resize', update);
        window.visualViewport?.addEventListener('resize', update);
        update();
    }
})();
