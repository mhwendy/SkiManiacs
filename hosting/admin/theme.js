'use strict';
// Applies the stored theme before first paint and wires the Auto/Light/Dark switch.
(function () {
  const KEY = 'admin-theme';
  const root = document.documentElement;

  function read() {
    try {
      const value = localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : 'system';
    } catch {
      return 'system';
    }
  }

  function apply(preference) {
    if (preference === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', preference);
    for (const button of document.querySelectorAll('[data-theme-option]')) {
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.themeOption === preference),
      );
    }
  }

  apply(read());

  document.addEventListener('DOMContentLoaded', () => {
    apply(read());
    for (const button of document.querySelectorAll('[data-theme-option]')) {
      button.addEventListener('click', () => {
        const preference = button.dataset.themeOption;
        try {
          if (preference === 'system') localStorage.removeItem(KEY);
          else localStorage.setItem(KEY, preference);
        } catch {
          // Storage can be unavailable (private mode); the choice still applies now.
        }
        apply(preference);
      });
    }
  });
})();
