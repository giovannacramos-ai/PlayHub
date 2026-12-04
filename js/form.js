(() => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const contact = document.getElementById('contactForm');
  const login = document.getElementById('loginForm');

  function showError(input, errorElement, message) {
    if (errorElement) errorElement.textContent = message;
    if (input) input.setAttribute('aria-invalid', String(Boolean(message)));
  }

  contact?.addEventListener('submit', event => {
    event.preventDefault();
    const fields = [
      ['nome', value => value.trim().length >= 2, 'Informe seu nome com pelo menos 2 caracteres.'],
      ['email', value => emailPattern.test(value.trim()), 'Informe um e-mail válido.'],
      ['assunto', value => value.trim().length >= 3, 'Informe um assunto com pelo menos 3 caracteres.'],
      ['mensagem', value => value.trim().length >= 10, 'Escreva uma mensagem com pelo menos 10 caracteres.']
    ];
    let firstInvalid = null;
    let valid = true;
    fields.forEach(([id, test, message]) => {
      const input = document.getElementById(id);
      const error = document.getElementById(`erro-${id}`);
      const ok = test(input.value);
      showError(input, error, ok ? '' : message);
      if (!ok) { valid = false; firstInvalid ??= input; }
    });
    const status = document.getElementById('formStatus');
    if (!valid) {
      status.hidden = true;
      firstInvalid?.focus();
      return;
    }
    status.textContent = 'Validação concluída! Este formulário é demonstrativo e não enviou dados para um servidor.';
    status.hidden = false;
    contact.reset();
  });

  const password = document.getElementById('loginSenha');
  const toggle = document.getElementById('togglePassword');
  toggle?.addEventListener('click', () => {
    const visible = password.type === 'password';
    password.type = visible ? 'text' : 'password';
    toggle.textContent = visible ? 'Ocultar' : 'Mostrar';
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.setAttribute('aria-label', visible ? 'Ocultar senha' : 'Mostrar senha');
  });

  login?.addEventListener('submit', event => {
    event.preventDefault();
    const email = document.getElementById('loginEmail');
    const emailError = document.getElementById('loginEmailErro');
    const passwordError = document.getElementById('loginSenhaErro');
    const emailOk = emailPattern.test(email.value.trim());
    const passwordOk = password.value.length >= 6;
    showError(email, emailError, emailOk ? '' : 'Digite um e-mail válido.');
    showError(password, passwordError, passwordOk ? '' : 'A senha deve ter pelo menos 6 caracteres.');
    const status = document.getElementById('loginStatus');
    if (emailOk && passwordOk) {
      status.textContent = 'Dados validados para demonstração. Nenhuma autenticação real foi realizada.';
      status.hidden = false;
    } else {
      status.hidden = true;
      (emailOk ? password : email).focus();
    }
  });
})();