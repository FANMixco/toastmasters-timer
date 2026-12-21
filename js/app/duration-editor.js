const dialogSetTime = document.getElementById('setTimeDialog');
let hasCustomChange = false;

(function () {
    const fields = ['txtH', 'txtM', 'txtS'].map(id => document.getElementById(id));
    const [hours, minutes] = fields;
    const defaultMinuteMax = Number(minutes.max);
    const setButton = document.getElementById('btnSetTime');
    const title = document.getElementById('setTimeTitle');
    // Application policy: only duration fields opt into touch steppers.
    const touchPointers = matchMedia('(any-pointer: coarse)');
    const steppers = fields.map((field, index) => UIControls.mountNumberInput(field, {
        higherUnits: fields.slice(0, index).reverse()
    }));
    const syncSteppers = () => steppers.forEach(control => control.setSteppers(touchPointers.matches));
    touchPointers.addEventListener('change', syncSteppers);
    syncSteppers();
    let destination;
    let limit;

    function writeFields(values) {
        fields.forEach(function (field, index) {
            const number = Number(values[index]);
            field.value = Number.isInteger(number) && number >= 0 && number <= Number(field.max) ? number : 0;
        });
        steppers.forEach(control => control.refresh());
    }

    window.setNewTime = function (inputText, currentText, maxSeconds, hoursDisabled) {
        if (dialogSetTime.open) return;
        destination = inputText ? document.getElementById(inputText) : null;
        limit = maxSeconds;
        const clapping = !inputText;
        hours.disabled = Boolean(hoursDisabled);
        minutes.max = hoursDisabled && maxSeconds
            ? Math.min(defaultMinuteMax, Math.floor(maxSeconds / 60))
            : defaultMinuteMax;
        title.textContent = clapping ? lngObject?.clapping ?? "Clapping" : lngObject?.setTime ?? "Set time";
        setButton.textContent = clapping ? lngObject?.save ?? "Save" : lngObject?.set ?? "Set";
        writeFields(String(currentText || '').split(':'));
        dialogSetTime.showModal();
    };

    setButton.addEventListener('click', function () {
        if (!fields.every(field => field.reportValidity())) return;
        const values = fields.map(field => Number(field.value));
        if (limit) {
            clappingTime = Math.min(values[1] * 60 + values[2], limit);
        } else {
            destination.value = values.map(value => String(value).padStart(2, '0')).join(':');
            hasCustomChange = true;
        }
        dialogSetTime.close();
    });
    document.getElementById('btnClearTime').addEventListener('click', () => writeFields([0, 0, 0]));
    dialogSetTime.querySelector('.close').addEventListener('click', () => dialogSetTime.close());
    dialogSetTime.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && fields.includes(event.target)) {
            event.preventDefault();
            setButton.click();
        }
    });
})();
