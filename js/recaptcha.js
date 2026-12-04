(() => {
  const widgets = new Map();
  window.playhubCaptchaReady = () => {
    document.querySelectorAll('.playhub-captcha').forEach(el => {
      if (!el.dataset.sitekey) { el.textContent = 'CAPTCHA não configurado.'; return; }
      widgets.set(el.closest('form'), grecaptcha.render(el, {sitekey: el.dataset.sitekey, theme: 'dark', size: 'normal'}));
    });
  };
  window.playhubCaptchaToken = form => widgets.has(form) ? grecaptcha.getResponse(widgets.get(form)) : '';
  window.playhubCaptchaReset = form => { if (widgets.has(form)) grecaptcha.reset(widgets.get(form)); };
})();
