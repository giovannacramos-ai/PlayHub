(() => {
  const root = document.documentElement;
  const storage = {
    get(key, fallback) { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* armazenamento indisponível */ } }
  };
  const themeButton = document.getElementById('themeToggle');
  const panelThemeButton = document.getElementById('toggleThemePanel');
  const panel = document.getElementById('accessibilityPanel');
  const fab = document.getElementById('accessibilityFab');
  const closeButton = document.getElementById('closeAccessibility');

  function setTheme(theme) {
    root.dataset.theme = theme;
    storage.set('playhub-theme', theme);
    if (themeButton) {
      themeButton.textContent = theme === 'dark' ? '☀' : '☾';
      themeButton.setAttribute('aria-label', theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro');
    }
  }
  setTheme(storage.get('playhub-theme', 'dark'));
  function toggleTheme() { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); }
  themeButton?.addEventListener('click', toggleTheme);
  panelThemeButton?.addEventListener('click', toggleTheme);

  let scale = Number(storage.get('playhub-font-scale', '1'));
  if (!Number.isFinite(scale)) scale = 1;
  function applyScale() {
    scale = Math.min(1.35, Math.max(0.9, Math.round(scale * 10) / 10));
    root.style.setProperty('--font-scale', scale);
    storage.set('playhub-font-scale', String(scale));
  }
  applyScale();
  document.getElementById('fontUp')?.addEventListener('click', () => { scale += .1; applyScale(); });
  document.getElementById('fontDown')?.addEventListener('click', () => { scale -= .1; applyScale(); });

  let contrast = storage.get('playhub-high-contrast', 'false') === 'true';
  function applyContrast() {
    root.classList.toggle('high-contrast', contrast);
    document.getElementById('highContrast')?.setAttribute('aria-pressed', String(contrast));
    storage.set('playhub-high-contrast', String(contrast));
  }
  applyContrast();
  document.getElementById('highContrast')?.addEventListener('click', () => { contrast = !contrast; applyContrast(); });

  function setPanel(open) {
    if (!panel || !fab) return;
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    fab.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('button')?.focus();
    else fab.focus();
  }
  fab?.addEventListener('click', () => setPanel(fab.getAttribute('aria-expanded') !== 'true'));
  closeButton?.addEventListener('click', () => setPanel(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel?.classList.contains('is-open')) setPanel(false);
  });

  document.getElementById('resetPrefs')?.addEventListener('click', () => {
    scale = 1; applyScale(); contrast = false; applyContrast(); setTheme('dark');
  });

  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav?.classList.toggle('is-open', open);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Abrir menu');
  }));
})();