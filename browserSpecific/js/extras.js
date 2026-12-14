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
    const watchWidget = new MutationObserver(connectWidget);
    watchWidget.observe(document.body, { childList: true, subtree: true });
    connectWidget();

    function connectWidget() {
        const button = document.getElementById('bmc-wbtn');
        if (!button) return;
        watchWidget.disconnect();

        const originalBottom = button.style.getPropertyValue('bottom');
        const originalPriority = button.style.getPropertyPriority('bottom');
        const margin = parseFloat(getComputedStyle(button).bottom) || 18;
        const update = () => {
            const buttonBounds = button.getBoundingClientRect();
            const footerBounds = footer.getBoundingClientRect();
            const current = parseFloat(getComputedStyle(button).bottom);
            if (!Number.isFinite(current)) return;
            const restingBottom = buttonBounds.bottom + current - margin;
            const restingTop = restingBottom - buttonBounds.height;
            const overlaps = buttonBounds.left < footerBounds.right && buttonBounds.right > footerBounds.left &&
                restingTop < footerBounds.bottom + gap && restingBottom > footerBounds.top - gap;
            const next = overlaps ? Math.ceil(margin + restingBottom - footerBounds.top + gap) : margin;
            if (next === current) return;
            button.style.setProperty('bottom', next === margin ? originalBottom : next + 'px',
                next === margin ? originalPriority : 'important');
        };
        new MutationObserver(update).observe(button, { attributes: true, attributeFilter: ['style'] });
        if ('ResizeObserver' in window) {
            const observer = new ResizeObserver(update);
            observer.observe(footer);
            observer.observe(button);
        }
        window.addEventListener('resize', update);
        window.visualViewport?.addEventListener('resize', update);
        update();
    }
})();
