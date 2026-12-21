const btnEmail = document.getElementById('btnEmail'),
    btnShare = document.getElementById('btnShare'),
    btnDownload = document.getElementById('btnDownload'),
    btnSponsor2Us = document.getElementById('btnSponsor2Us');

let os = getMobileOperatingSystem();
let requestWakeLock;
// Desktop browsers can expose vibrate() without vibration hardware.
const canVibrate = (os === 'Android' || os === 'iOS') && typeof navigator.vibrate === 'function';
const timerSounds = {
    beep: { duration: 1 },
    clapping: { duration: 1.5 }
};
let timerAudio;

function browserChangeTitle(currentTime) {
    document.title = currentTime !== '' ? `${currentTime} - Toastmasters Timer` : `Toastmasters Timer`;
}

function browserChangeFavIcon(fav) {
    document.querySelector("link[rel*='icon']").href = fav === '' ? `img/favicon-32x32.png` : `img/${fav}.png`;
}

async function loadTimerSound(name, sound) {
    try {
        const response = await fetch('./browserSpecific/sounds/' + name + '.mp3');
        if (!response.ok) throw new Error(response.statusText);
        sound.buffer = await timerAudio.decodeAudioData(await response.arrayBuffer());
    } catch (error) {
        console.warn('Cannot load timer sound', name, error);
    } finally {
        sound.loading = false;
    }
}

// Resume directly in the user gesture, before fetching or decoding either cue.
function browserPrepareAudio() {
    if (!isBeepEnabled && !isClappingEnabled) return;
    try {
        timerAudio ??= new AudioContext();
        if (timerAudio.state !== 'running') {
            timerAudio.resume().catch(error => console.warn('Cannot resume timer audio', error));
        }
        for (const [name, sound] of Object.entries(timerSounds)) {
            if (!sound.buffer && !sound.loading) {
                sound.loading = true;
                loadTimerSound(name, sound);
            }
        }
    } catch (error) {
        console.warn('Cannot initialize timer audio', error);
    }
}

function playTimerSound(sound) {
    if (!sound.buffer || timerAudio.state !== 'running') return;
    sound.source?.stop();
    const source = timerAudio.createBufferSource();
    source.buffer = sound.buffer;
    source.connect(timerAudio.destination);
    source.start(0, 0, sound.duration);
    sound.source = source;
}

function browserStartBeep() {
    playTimerSound(timerSounds.beep);
}

const vibrationDebug = new URLSearchParams(location.search).has('debugVibration');

function browserStartVibrate(duration = 1000) {
    let result = 'Unavailable';
    try {
        if (canVibrate) result = navigator.vibrate(duration) ? 'Accepted' : 'Rejected';
    } catch (error) {
        result = error.name;
        console.warn('Vibration request failed', error);
    }
    if (vibrationDebug) {
        showSnackbar(`${result} · ${duration} ms · ${document.visibilityState} · activation ${navigator.userActivation?.hasBeenActive}`, 5000);
    }
}

if (vibrationDebug) {
    window.addEventListener('load', () => {
        showSnackbar(`Vibration test · ${os} · API ${typeof navigator.vibrate} · enabled ${isVibrateEnabled}`, 3000);
    });
}

function browserStartClapping() {
    playTimerSound(timerSounds.clapping);
}

function browserStopClapping() {
    timerSounds.clapping.source?.stop();
}

function activateWakeLock() {
    try {
        navigator.getWakeLock("screen").then((wakeLock) => {
            request = wakeLock.createRequest();
        });
    }
    catch (e) { }
}

function deactivateWakeLock() {
    try {
        if (request) {
            request.cancel();
        }
    }
    catch (e) { }
}

window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('loading-container').style.display = "none";
    document.getElementById('superContainer').style.removeProperty('display');
});

if (!canVibrate) document.getElementById('btnVibrate').style.display = 'none';
if (typeof AudioContext !== 'function') {
    document.getElementById('btnClap').style.display = 'none';
    document.getElementById('btnBeep').style.display = 'none';
}

// The timer updates the saved preference in the button's click handler.
document.addEventListener('click', event => {
    if (event.target.closest?.('#btnBeep, #btnClap')) browserPrepareAudio();
});

document.addEventListener('visibilitychange', () => {
    if (timerAudio && !document.hidden && isStarted && !isPaused) browserPrepareAudio();
});

function browserExport() {
    showSnackbar(lngObject.lblExportMsg);
    setTimeout(() => {
        const dText = document.getElementById('titleMeeting').innerHTML;
        const { jsPDF } = window.jspdf;

        let doc = new jsPDF('landscape', 'pt', 'a4');

        // Define header
        function addHeader(data) {
            doc.setFontSize(12);
            doc.setTextColor(40);
            doc.text(dText, data.settings.margin.left, 30);
        }

        // Define footer
        function addFooter(data) {
            doc.setFontSize(8);
            doc.setTextColor(40);
            let str = 'Exported by Toastmasters Timer. Created by Federico Navarrete, federiconavarrete.com';
            doc.textWithLink(str, data.settings.margin.left, doc.internal.pageSize.height - 30, { url: "https://federiconavarrete.com" });
        }

        // Convert hex color to RGB
        function hexToRgb(hex) {
            let bigint = parseInt(hex.slice(1), 16);
            let r = (bigint >> 16) & 255;
            let g = (bigint >> 8) & 255;
            let b = bigint & 255;
            return [r, g, b];
        }

        // Get the color of the row
        function getRowColor(rowElement) {
            let style = window.getComputedStyle(rowElement);
            let bgColor = style.backgroundColor;
            let color = style.color;

            if (bgColor.startsWith('#')) {
                bgColor = hexToRgb(bgColor);
            } else if (bgColor.startsWith('rgb')) {
                bgColor = bgColor.match(/\d+/g).map(Number);
            }

            if (color.startsWith('#')) {
                color = hexToRgb(color);
            } else if (color.startsWith('rgb')) {
                color = color.match(/\d+/g).map(Number);
            }

            return {
                fillColor: bgColor,
                textColor: color
            };
        }

        // Convert HTML table to JSON
        let table = document.getElementById("tblResults");
        let res = doc.autoTableHtmlToJson(table);
        //let totalCols = 0;

        // Draw table with header and footer
        doc.autoTable({
            head: [res.columns], // Columns as an array of strings
            body: res.data,      // Rows as an array of arrays of strings
            startY: 60,
            margin: { top: 50, bottom: 30 },
            didDrawPage: function (data) {
                // Header
                addHeader(data);

                // Footer
                addFooter(data);
            },
            didParseCell: function (data) {
                if (data.row.section === 'body') { // Process only body rows
                    let rowIndex = data.row.index;
                    let rowElement = table.rows[rowIndex + 1]; // Skip the header row

                    // Extract colors for the current row
                    let colors = getRowColor(rowElement);

                    // Apply the extracted styles
                    data.cell.styles.fillColor = colors.fillColor;
                    data.cell.styles.textColor = colors.textColor;
                }
            }
        });

        // Save the PDF
        doc.save(`${dText.replace(/ /g, '_').replace(/\//g, '_')}.pdf`);
        insertIAd();
    }, 250);
}

for (const dialog of document.querySelectorAll('dialog.ui-dialog')) {
    if (!dialog.showModal) dialogPolyfill.registerDialog(dialog);
}

btnSponsor2Us.addEventListener('click', () => {
    window.open("https://github.com/sponsors/FANMixco");
});

btnShare.addEventListener('click', async () => {
    const hNone = 'style="display: none!important;"';
    const tmpTable = '<style>table, th, td { border: 1px solid black; border-collapse: collapse; }</style>' + document.getElementById('tblResults').outerHTML.replace(/id="thDel"/g, `id="thDel" ${hNone}`).replace(/class="tdDel/g, `${hNone} class="tdDel`).replace(/filter: invert\(100%\);/g, '').replace(/filter:invert\(100%\);/g, '');
    const tableHtml = document.getElementById('titleMeeting').outerHTML + tmpTable + `<p><i>Exported by Toastmasters Timer. Created by <a href="https://federiconavarrete.com" target="_blank">Federico Navarrete</a></i>.</p>`;

    try {
        await navigator.share({
            title: document.getElementById('titleMeeting').innerHTML,
            text: 'Check out the meeting timing results. Exported by Toastmasters Timer. Created by Federico Navarrete, https://federiconavarrete.com',
            files: [
                new File([tableHtml], `${document.getElementById('titleMeeting').innerHTML.replace(/ /g, '_').replace(/\//g, '_')}.html`, { type: 'text/html' })
            ]
        });
        insertIAd();
    } catch (error) {
        console.error('Error sharing:', error);
    }
});

btnEmail.addEventListener('click', () => { });

btnDownload.addEventListener('click', browserExport);

function browserSetTimerRunning(running) {
    if (running) browserPrepareAudio();
    const button = document.getElementById('bmc-wbtn');
    if (!button) return;

    const opacity = isNinjaMode ? 0 : 0.1;
    fade.to(button, fastTransition, running ? opacity : 1.5);
    button.style.pointerEvents = running ? 'none' : '';
}
