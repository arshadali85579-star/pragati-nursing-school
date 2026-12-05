/**
 * Accessible form validation helper implementing modern-web-guidance:
 * - Keeps aria-invalid="false" until :user-invalid (or fallback) applies
 * - Links data-error id into aria-describedby only while invalid
 * - Uses one polite live region to announce blur/change errors after focus settles
 */
export function attachAccessibleValidation(formElement: HTMLFormElement | null): () => void {
  if (!formElement) return () => {};

  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap<Element, { hasInteracted: boolean; hasBlurred: boolean }>();
  const flagged = new WeakSet<Element>();
  const announced = new WeakSet<Element>();

  let announcer = document.getElementById('form-error-announcer') as HTMLDivElement | null;
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'form-error-announcer';
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.appendChild(announcer);
  }

  let announceTimer: ReturnType<typeof setTimeout> | undefined;
  let announcedField: Element | null = null;

  const linkError = (el: HTMLElement, shown: boolean) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announceError = (el: HTMLElement) => {
    const errorId = el.dataset.error;
    if (!errorId || !announcer) return;
    const errorEl = document.getElementById(errorId);
    if (!errorEl) return;
    const labelText =
      (el as HTMLInputElement).labels?.[0]?.textContent?.replace(/\*/g, '').trim() || '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      if (announcer) {
        announcer.textContent = `${labelText ? `${labelText}: ` : ''}${errorEl.textContent?.trim() || ''}`;
      }
    }, 450);
  };

  const syncAria = (el: EventTarget | null, announce = false) => {
    if (!(el instanceof HTMLElement)) return;
    if (!el.matches('input, select, textarea')) return;

    const control = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    const isInvalid = supportsUserInvalid
      ? control.matches(':user-invalid')
      : control.classList.contains('user-invalid-fallback');

    if (isInvalid) {
      if (announce && !announced.has(control)) {
        announceError(control);
        announced.add(control);
      }
      control.setAttribute('aria-invalid', 'true');
      linkError(control, true);
      flagged.add(control);
    } else if (flagged.has(control) || control.getAttribute('aria-invalid') !== 'true') {
      control.setAttribute('aria-invalid', 'false');
      linkError(control, false);
      flagged.delete(control);
      announced.delete(control);
      if (announcedField === control && announcer) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  // Initialize controls at aria-invalid="false"
  formElement.querySelectorAll('input, select, textarea').forEach((el) => {
    if (!el.hasAttribute('aria-invalid')) {
      el.setAttribute('aria-invalid', 'false');
    }
  });

  const onBlur = (e: FocusEvent) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
      return;
    }
    if (!supportsUserInvalid) {
      const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      dirtyState.set(target, state);
      if (state.hasInteracted) {
        const valid = target.validity.valid;
        target.classList.toggle('user-invalid-fallback', !valid);
        target.classList.toggle('user-valid-fallback', valid);
      }
    }
    syncAria(target, true);
  };

  const onInput = (e: Event) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
      return;
    }
    if (target.validity.valid) {
      target.classList.remove('user-invalid-fallback');
    }
    if (!supportsUserInvalid) {
      const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(target, state);
      if (state.hasBlurred) {
        const valid = target.validity.valid;
        target.classList.toggle('user-invalid-fallback', !valid);
        target.classList.toggle('user-valid-fallback', valid);
      }
    }
    if (target.hasAttribute('aria-invalid')) {
      syncAria(target, false);
    }
  };

  const onChange = (e: Event) => {
    syncAria(e.target, true);
  };

  const onInvalid = (e: Event) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
      return;
    }
    if (!supportsUserInvalid) {
      dirtyState.set(target, { hasInteracted: true, hasBlurred: true });
      target.classList.add('user-invalid-fallback');
      target.classList.remove('user-valid-fallback');
    }
    announced.add(target);
    syncAria(target, false);
  };

  const onReset = () => {
    setTimeout(() => {
      formElement.querySelectorAll('input, select, textarea').forEach((el) => {
        dirtyState.delete(el);
        el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        syncAria(el, false);
      });
    }, 0);
  };

  formElement.addEventListener('blur', onBlur, true);
  formElement.addEventListener('input', onInput);
  formElement.addEventListener('change', onChange, true);
  formElement.addEventListener('invalid', onInvalid, true);
  formElement.addEventListener('reset', onReset, true);

  return () => {
    clearTimeout(announceTimer);
    formElement.removeEventListener('blur', onBlur, true);
    formElement.removeEventListener('input', onInput);
    formElement.removeEventListener('change', onChange, true);
    formElement.removeEventListener('invalid', onInvalid, true);
    formElement.removeEventListener('reset', onReset, true);
  };
}
