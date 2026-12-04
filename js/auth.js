(() => {
  const $ = (selector) => document.querySelector(selector);
  const loginForm = $('#loginForm');
  const registerForm = $('#registerForm');
  const status = $('#authStatus');
  let csrf = '';
  const showStatus = (message, success = false) => {
    status.textContent = message;
    status.hidden = false;
    status.classList.toggle('is-success', success);
    status.classList.toggle('is-error', !success);
  };
  async function loadSession() {
    try {
      const response = await fetch('api/session.php', { credentials: 'same-origin', cache: 'no-store' });
      const data = await response.json();
      csrf = data.csrf || '';
      $('#csrfLogin').value = csrf;
      $('#csrfRegister').value = csrf;
      if (data.user) window.location.href = 'index.html';
    } catch { showStatus('Não foi possível conectar ao servidor. Abra o projeto pelo XAMPP (http://localhost), não pelo Live Server.', false); }
  }
  document.querySelectorAll('.auth-tab').forEach(tab => tab.addEventListener('click', () => {
    const register = tab.dataset.mode === 'register';
    loginForm.hidden = register;
    registerForm.hidden = !register;
    document.querySelectorAll('.auth-tab').forEach(item => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
    $('#authHeading').textContent = register ? 'Crie sua conta' : 'Acesse sua conta';
    $('#authSubheading').textContent = register ? 'Faça seu cadastro para salvar sua experiência.' : 'Entre para continuar sua experiência.';
    status.hidden = true;
  }));
  document.querySelectorAll('[data-toggle]').forEach(button => button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.toggle);
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    button.textContent = visible ? 'Ocultar' : 'Mostrar';
  }));
  async function submitAuth(action, form) {
    const payload = Object.fromEntries(new FormData(form).entries());
    payload.action = action;
    payload.csrf = csrf;
    if (action === 'register' && payload.password !== payload.confirm) { showStatus('As senhas digitadas não são iguais.', false); $('#registerConfirm').focus(); return; }
    payload['g-recaptcha-response'] = window.playhubCaptchaToken(form);
    if (!payload['g-recaptcha-response']) { showStatus('Confirme que você não é um robô.', false); return; }
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = action === 'login' ? 'Entrando...' : 'Criando conta...';
    try {
      const response = await fetch('api/auth.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok || !data.ok) { showStatus(data.message || 'Não foi possível autenticar.', false); return; }
      showStatus(data.message + ' Redirecionando...', true);
      window.location.href = 'index.html';
    } catch { showStatus('Falha de conexão. Confira se Apache e MySQL estão iniciados no XAMPP.', false); }
    finally { window.playhubCaptchaReset(form); submit.disabled = false; submit.textContent = action === 'login' ? 'Entrar no PlayHub ↗' : 'Criar minha conta ↗'; }
  }
  loginForm.addEventListener('submit', event => { event.preventDefault(); submitAuth('login', loginForm); });
  registerForm.addEventListener('submit', event => { event.preventDefault(); submitAuth('register', registerForm); });
  loadSession();
})();
