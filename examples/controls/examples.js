/* Example interactions only; no timer scripts, storage or platform bridges. */
'use strict';

// Capture caller markup before the framework mounts headers and ARIA bindings.
document.querySelectorAll('.example-card').forEach(section => {
    const sample = section.querySelector('[data-sample]');
    const code = section.querySelector('details code');
    if (sample && code) code.textContent = sample.outerHTML;
});

document.querySelectorAll('[data-example-tabs]').forEach(group => {
    UIControls.mountTabs(group, { hidePanels: true });
});

let messageTimeout;
function announce(message) {
    const snackbar = document.getElementById('example-message');
    clearTimeout(messageTimeout);
    snackbar.textContent = message;
    snackbar.classList.add('is-visible');
    messageTimeout = setTimeout(() => snackbar.classList.remove('is-visible'), 3000);
}

document.querySelectorAll('dialog').forEach(dialog => {
    const explicitChoice = dialog.id === 'confirm-example';
    const compact = explicitChoice || dialog.id === 'duration-example';
    UIControls.mountDialog(dialog, {
        generateHeader: !dialog.classList.contains('ui-dialog--static'),
        title: () => dialog.querySelector('.ui-dialog__title').textContent,
        close: () => { if (!explicitChoice) dialog.close(); },
        ...(compact ? { fullscreen: () => false } : {})
    });
    UIControls.dismissible(dialog, () => { if (!explicitChoice) dialog.close(); });
});

const durationForm = document.getElementById('example-duration-form');
function openExample(id) {
    if (id === 'duration-example') {
        const values = document.getElementById('example-duration').value.split(':');
        ['hours', 'minutes', 'seconds'].forEach((name, index) => {
            durationForm.elements.namedItem(name).value = Number(values[index]);
        });
    }
    document.getElementById(id).showModal();
}

document.querySelectorAll('[data-open]').forEach(button => {
    button.addEventListener('click', () => openExample(button.dataset.open));
});
document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => button.closest('dialog').close());
});
document.querySelectorAll('[data-answer]').forEach(button => {
    button.addEventListener('click', () => {
        button.closest('dialog').close(button.dataset.answer);
        announce('Selected: ' + button.textContent);
    });
});
document.querySelector('[data-apply]').addEventListener('click', event => {
    event.currentTarget.closest('dialog').close();
    announce('Example applied');
});
document.getElementById('example-notify').addEventListener('click', () => announce('This is a framework snackbar.'));

const select = document.getElementById('example-select');
const customAction = document.getElementById('example-select-action');
select.addEventListener('change', () => { customAction.hidden = select.value !== 'custom'; });
customAction.addEventListener('click', () => openExample('duration-example'));
durationForm.addEventListener('submit', event => {
    event.preventDefault();
    const value = ['hours', 'minutes', 'seconds'].map(name => String(Number(durationForm.elements.namedItem(name).value)).padStart(2, '0')).join(':');
    document.getElementById('example-duration').value = value;
    document.getElementById('duration-example').close();
});

const selectAll = document.getElementById('example-select-all');
const rows = Array.from(document.querySelectorAll('#example-table tbody input[type="checkbox"]'));
function updateSelection() {
    const count = rows.filter(row => row.checked).length;
    selectAll.checked = count === rows.length;
    selectAll.indeterminate = count > 0 && count < rows.length;
    document.getElementById('example-selection').textContent = count + ' rows selected';
}
selectAll.addEventListener('change', () => {
    rows.forEach(row => { row.checked = selectAll.checked; });
    updateSelection();
});
rows.forEach(row => row.addEventListener('change', updateSelection));

// Opt-in framework flag; no device policy is required by the component.
const numberExample = document.getElementById('example-number');
const numberControl = UIControls.mountNumberInput(numberExample);
document.getElementById('example-steppers').addEventListener('change', event => {
    numberControl.setSteppers(event.target.checked);
});
['input', 'change'].forEach(type => numberExample.addEventListener(type, () => {
    document.getElementById('example-number-events').textContent = type + ': ' + numberExample.value;
}));

document.getElementById('example-clear-duration').addEventListener('click', () => {
    ['hours', 'minutes', 'seconds'].forEach(name => { durationForm.elements.namedItem(name).value = 0; });
});
