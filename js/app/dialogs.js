// Web timer bindings; shared mechanics live in components/native-ui.js.
function initializeTimerDialogs() {
  document.querySelectorAll('.ui-dialog--header-actions[data-dialog-size]').forEach(dialog => UIControls.mountDialog(dialog, {
    generateHeader: false
  }));
  document.querySelectorAll('.dialog-close-icon').forEach(button => {
    const dialog = button.closest('dialog');
    const close = dialog.querySelector('button.close');
    button.setAttribute('aria-labelledby', close.id);
    button.addEventListener('click', () => close.click());
    if (dialog === dialogCustomTimes) {
      dialog.addEventListener('cancel', event => {
        event.preventDefault();
        closeCustomDialog();
      });
    }
  });
  UIControls.mountTabs(dialogAbout.querySelector('.ui-tabs'), {
    hidePanels: true
  });
}
