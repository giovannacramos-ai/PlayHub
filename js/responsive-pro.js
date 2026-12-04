(() => {
  'use strict';
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  // Existing theme.js owns opening and closing. Add only complementary behavior.
  if (toggle && nav) {
    const close = (focus = false) => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');
      if (focus) toggle.focus();
    };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(true); });
    document.addEventListener('click', e => { if (!nav.contains(e.target) && !toggle.contains(e.target)) close(); });
    const desktop = matchMedia('(min-width: 1025px)');
    desktop.addEventListener('change', e => { if (e.matches) close(); });
  }
  // Scale only the fixed-width CAPTCHA widget; do not change its configuration or token.
  const widgets = document.querySelectorAll('.playhub-captcha');
  if (widgets.length && 'ResizeObserver' in window) {
    const update = el => {
      const child = el.firstElementChild;
      if (!child || !el.clientWidth || !child.offsetWidth || !child.offsetHeight) return;
      const scale = Math.min(1, el.clientWidth / child.offsetWidth);
      child.style.transformOrigin = 'top left';
      child.style.transform = scale < 1 ? `scale(${scale})` : '';
      el.style.overflow = scale < 1 ? 'hidden' : '';
      el.style.height = scale < 1 ? `${Math.ceil(child.offsetHeight * scale)}px` : '';
    };
    const resize = new ResizeObserver(entries => entries.forEach(e => update(e.target)));
    for (const el of widgets) {
      resize.observe(el);
      new MutationObserver(() => update(el)).observe(el, {childList: true, subtree: true});
      update(el);
    }
  }
})();
