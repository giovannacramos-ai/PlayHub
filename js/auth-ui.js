(() => {
  const link = document.getElementById('accountLink');
  if (!link) return;
  fetch('api/session.php', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.json()).then(data => {
    if (!data.user) return;
    link.textContent = `👤 ${data.user.name.split(' ')[0]}`;
    link.href = 'profile.php';
    link.title = 'Meu perfil';
    const logout = document.createElement('button');
    logout.type = 'button'; logout.className = 'button button-outline button-small'; logout.textContent = 'Sair'; logout.id = 'logoutButton';
    link.insertAdjacentElement('afterend', logout);
    logout.addEventListener('click', async () => {
      logout.disabled = true;
      try {
        const response = await fetch('api/auth.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ action: 'logout', csrf: data.csrf }) });
        const result = await response.json();
        if (result.ok) window.location.reload(); else { logout.disabled = false; alert(result.message || 'Não foi possível sair.'); }
      } catch { logout.disabled = false; alert('Falha ao conectar ao servidor.'); }
    });
  }).catch(() => {});
})();
