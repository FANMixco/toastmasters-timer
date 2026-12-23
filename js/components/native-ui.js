/* Reusable mechanics; callers supply application labels, actions and content. */
(function (global) {
  'use strict';

  const dialogs = new WeakMap(),
    tabGroups = new WeakMap();
  let nextId = 0;
  function createCloseButton(label = 'Close') {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    return button;
  }
  function dismissible(dialog, close) {
    let startedOutside = false;
    const outside = event => {
      if (event.target !== dialog) return false;
      const r = dialog.getBoundingClientRect();
      return event.clientX < r.left || event.clientX >= r.right || event.clientY < r.top || event.clientY >= r.bottom;
    };
    const dismiss = event => {
      const button = Array.from(dialog.querySelectorAll('button:is(.dialog-page-close, .close)')).find(b => b.getClientRects().length);
      if (!close && !button) return;
      event.preventDefault();
      if (close) close();else button.click();
    };
    const handlers = {
      cancel: dismiss,
      pointerdown: event => {
        startedOutside = event.isPrimary && event.button === 0 && outside(event);
      },
      pointercancel: () => {
        startedOutside = false;
      },
      click: event => {
        const shouldDismiss = startedOutside && outside(event);
        startedOutside = false;
        if (shouldDismiss) dismiss(event);
      }
    };
    Object.entries(handlers).forEach(([name, fn]) => dialog.addEventListener(name, fn));
    return () => Object.entries(handlers).forEach(([name, fn]) => dialog.removeEventListener(name, fn));
  }
  function mountDialog(dialog, options = {}) {
    if (dialogs.has(dialog)) return dialogs.get(dialog);
    const generated = options.generateHeader !== false,
      footer = dialog.querySelector('.ui-dialog__actions');
    const queries = {
      page: '(max-width: 600px), (max-height: 480px), (horizontal-viewport-segments: 2), (vertical-viewport-segments: 2)',
      'touch-landscape': '(orientation: landscape) and (pointer: coarse) and (max-height: 480px)',
      'compact-landscape': '(max-width: 600px) and (orientation: landscape), (max-height: 480px) and (orientation: landscape)'
    };
    const media = global.matchMedia(queries[options.size || dialog.dataset.dialogSize] || queries.page);
    const originalLabel = dialog.getAttribute('aria-labelledby');
    const close = () => options.close ? options.close() : dialog.querySelector('button.close')?.click();
    const header = generated ? document.createElement('header') : dialog.querySelector('.dialog-header');
    const title = generated ? document.createElement('h2') : header?.querySelector('.ui-dialog__title');
    const dismiss = generated && dialog.dataset.dialogClose !== 'none' ? createCloseButton() : null;
    if (generated) {
      header.className = 'dialog-page-header';
      title.className = 'dialog-page-title';
      title.id = (dialog.id || 'ui-dialog-' + ++nextId) + '-page-title';
      if (options.titleTag) title.dataset.tag = options.titleTag;
      if (dismiss) {
        dismiss.className = 'dialog-page-close';
        header.appendChild(dismiss);
        dismiss.addEventListener('click', close);
      }
      header.appendChild(title);
      dialog.insertBefore(header, dialog.firstChild);
    }
    const marked = generated ? Array.from(dialog.querySelectorAll('[data-dialog-header-action]')) : [];
    const bindings = [...(options.headerActions || []), ...marked.map(node => ({
      node,
      when: 'fullscreen',
      action: true
    }))].map(binding => ({
      ...binding,
      parent: binding.node.parentElement,
      next: binding.node.nextSibling
    }));
    bindings.forEach(binding => {
      if (!binding.action) return;
      binding.node.classList.add('dialog-page-action');
      binding.node.classList.toggle('dialog-page-action-main', Boolean(binding.primary || binding.node.classList.contains('ui-button--primary')));
    });
    const state = {
      dialog,
      header,
      title,
      dismiss,
      footer,
      fullscreen: false,
      showHeader: false
    };
    function sync() {
      if (generated && !dialog.open) return;
      state.fullscreen = options.fullscreen ? options.fullscreen() : media.matches;
      state.showHeader = state.fullscreen || Boolean(options.alwaysHeader);
      dialog.classList.toggle('dialog-page-active', state.fullscreen);
      if (generated) dialog.classList.toggle('dialog-page-header-active', state.showHeader);
      bindings.forEach(binding => {
        const inHeader = binding.when === 'header' ? state.showHeader : state.fullscreen;
        const destination = inHeader ? header : binding.parent;
        if (binding.node.parentElement !== destination) destination.insertBefore(binding.node, inHeader || binding.next?.parentNode !== destination ? null : binding.next);
      });
      if (generated) {
        dismiss?.setAttribute('aria-label', options.closeLabel?.() || 'Close');
        if (options.title) title.textContent = options.title();
        if (state.showHeader) dialog.setAttribute('aria-labelledby', title.id);else if (originalLabel) dialog.setAttribute('aria-labelledby', originalLabel);else dialog.removeAttribute('aria-labelledby');
      }
      options.update?.(state);
      const active = document.activeElement;
      if (active && dialog.contains(active) && !active.getClientRects().length) {
        const target = state.fullscreen ? dismiss || bindings.find(b => b.node.getClientRects().length)?.node : footer?.querySelector('button.close');
        target?.focus();
      }
    }
    const observer = new MutationObserver(sync);
    observer.observe(dialog, {
      attributes: true,
      attributeFilter: ['open']
    });
    dialog.addEventListener('focusin', sync);
    media.addEventListener('change', sync);
    global.addEventListener('resize', sync);
    const controller = Object.assign(state, {
      sync,
      dispose() {
        observer.disconnect();
        dialog.removeEventListener('focusin', sync);
        media.removeEventListener('change', sync);
        global.removeEventListener('resize', sync);
        bindings.forEach(b => b.parent.insertBefore(b.node, b.next?.parentNode === b.parent ? b.next : null));
        if (generated) header.remove();
        dialog.classList.remove('dialog-page-active', 'dialog-page-header-active');
        if (originalLabel) dialog.setAttribute('aria-labelledby', originalLabel);else dialog.removeAttribute('aria-labelledby');
        dialogs.delete(dialog);
      }
    });
    dialogs.set(dialog, controller);
    sync();
    return controller;
  }
  function mountTabs(group, options = {}) {
    if (tabGroups.has(group)) return tabGroups.get(group);
    const bar = group.querySelector('.ui-tabs__tab-bar');
    if (!bar) return null;
    const tabs = Array.from(bar.children).filter(node => node.matches('.ui-tabs__tab, [role="tab"]'));
    const prefix = options.idPrefix || 'ui-tabs-' + ++nextId + '-tab';
    const panels = tabs.map((tab, index) => {
      const target = tab.getAttribute('aria-controls') || tab.getAttribute('href')?.split('#')[1];
      const panel = target && document.getElementById(target);
      if (!panel || !group.contains(panel)) throw new Error('Each tab must target a panel in its own group.');
      tab.id ||= prefix + '-' + (index + 1);
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      const label = tab.querySelector('.ui-tab-label');
      if (label) {
        label.id ||= tab.id + '-label';
        tab.setAttribute('aria-labelledby', label.id);
      }
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      if (options.focusPanels) panel.tabIndex = 0;
      return panel;
    });
    bar.setAttribute('role', 'tablist');
    function activate(index, focus = false) {
      tabs.forEach((tab, current) => {
        const active = current === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        tab.classList.toggle('is-active', active);
        panels[current].classList.toggle('is-active', active);
        if (options.hidePanels) panels[current].hidden = !active;
      });
      if (focus) tabs[index].focus();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', event => {
        event.preventDefault();
        activate(index, true);
      });
      tab.addEventListener('keydown', event => {
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        let next;
        if (step) next = (index + step * (getComputedStyle(tab).direction === 'rtl' ? -1 : 1) + tabs.length) % tabs.length;else if (event.key === 'Home') next = 0;else if (event.key === 'End') next = tabs.length - 1;else return;
        event.preventDefault();
        activate(next, true);
      });
    });
    activate(Math.max(0, tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true' || tab.classList.contains('is-active'))));
    const controller = {
      activate
    };
    tabGroups.set(group, controller);
    return controller;
  }
  const numberFields = new WeakMap();
  function mountNumberInput(input, options = {}) {
    if (numberFields.has(input)) return numberFields.get(input);
    if (input.type !== 'number') throw new TypeError('Numeric steppers require a number input.');
    let wrapper, increment, decrement;
    let stepperCleanups = [];
    const name = input.getAttribute('aria-label') || Array.from(input.labels || [], label => label.textContent.trim()).join(' ') || 'value';
    // Higher units are supplied from nearest to farthest (e.g. minutes, then hours).
    const units = [input, ...(options.higherUnits || [])];
    function planStep(direction, index = 0) {
      const field = units[index];
      if (!field || field.matches(':disabled') || field.readOnly || field.step === 'any') return null;
      const probe = field.cloneNode();
      probe.value = field.value;
      try {
        if (direction > 0) probe.stepUp(); else probe.stepDown();
      } catch { return null; }
      if (probe.value !== field.value) return [{ field, value: probe.value }];

      const boundary = direction > 0 ? field.max : field.min;
      const rollover = direction > 0 ? field.min : field.max;
      if (!boundary || !rollover || field.valueAsNumber !== Number(boundary)) return null;
      probe.value = rollover;
      if (!probe.value || !probe.validity.valid) return null;
      const higherSteps = planStep(direction, index + 1);
      return higherSteps && [{ field, value: probe.value }, ...higherSteps];
    }
    function refresh() {
      if (!wrapper) return;
      increment.disabled = !planStep(1);
      decrement.disabled = !planStep(-1);
    }
    function step(direction) {
      const changes = planStep(direction);
      if (!changes) return false;
      for (const { field, value } of changes) field.value = value;
      for (const { field } of changes) {
        field.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        field.dispatchEvent(new Event('change', { bubbles: true }));
      }
      refresh();
      return true;
    }
    function bindStepper(button, direction) {
      let timer, pointerId;
      function stop() {
        clearTimeout(timer);
        timer = null;
        const captured = pointerId;
        pointerId = undefined;
        if (captured !== undefined && button.hasPointerCapture(captured)) button.releasePointerCapture(captured);
      }
      function repeat() {
        if (pointerId === undefined || button.disabled || !button.isConnected || !button.getClientRects().length || !step(direction)) {
          stop();
          return;
        }
        timer = setTimeout(repeat, 90);
      }
      button.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0 || button.disabled) return;
        stop();
        pointerId = event.pointerId;
        button.setPointerCapture(pointerId);
        if (step(direction) && !button.disabled) timer = setTimeout(repeat, 450);
        else stop();
      });
      ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(type => button.addEventListener(type, stop));
      // Pointer presses step on pointerdown; keyboard/assistive clicks still step once.
      button.addEventListener('click', event => { if (event.detail === 0) step(direction); });
      button.addEventListener('contextmenu', event => event.preventDefault());
      const hide = () => { if (document.hidden) stop(); };
      global.addEventListener('blur', stop);
      document.addEventListener('visibilitychange', hide);
      return () => {
        stop();
        global.removeEventListener('blur', stop);
        document.removeEventListener('visibilitychange', hide);
      };
    }
    function setSteppers(enabled) {
      if (enabled && !wrapper) {
        wrapper = document.createElement('span');
        wrapper.className = 'ui-numberfield ui-numberfield--steppers';
        increment = document.createElement('button');
        decrement = document.createElement('button');
        [increment, decrement].forEach(button => {
          button.type = 'button';
          button.className = 'ui-button ui-button--icon ui-numberfield__step';
          if (input.id) button.setAttribute('aria-controls', input.id);
        });
        increment.classList.add('ui-numberfield__increment');
        decrement.classList.add('ui-numberfield__decrement');
        increment.setAttribute('aria-label', options.incrementLabel || 'Increase ' + name);
        decrement.setAttribute('aria-label', options.decrementLabel || 'Decrease ' + name);
        stepperCleanups = [bindStepper(increment, 1), bindStepper(decrement, -1)];
        input.before(wrapper);
        wrapper.append(increment, input, decrement);
        refresh();
      } else if (!enabled && wrapper) {
        stepperCleanups.forEach(cleanup => cleanup());
        stepperCleanups = [];
        wrapper.before(input);
        wrapper.remove();
        wrapper = null;
      }
    }
    const observer = new MutationObserver(refresh);
    for (const field of units) {
      observer.observe(field, { attributes: true, attributeFilter: ['min', 'max', 'step', 'disabled', 'readonly', 'value'] });
      field.addEventListener('input', refresh);
      field.addEventListener('change', refresh);
    }
    const controller = {
      setSteppers,
      refresh,
      dispose() {
        setSteppers(false);
        observer.disconnect();
        for (const field of units) {
          field.removeEventListener('input', refresh);
          field.removeEventListener('change', refresh);
        }
        numberFields.delete(input);
      }
    };
    numberFields.set(input, controller);
    setSteppers(Boolean(options.steppers));
    return controller;
  }
  global.UIControls = Object.freeze({
    createCloseButton,
    dismissible,
    mountDialog,
    mountTabs,
    mountNumberInput
  });
})(window);
