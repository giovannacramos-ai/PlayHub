(() => {
  const cards = [...document.querySelectorAll('#cardsContainer .game-card')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const search = document.getElementById('searchInput');
  const count = document.getElementById('resultCount');
  const empty = document.getElementById('emptyState');
  let activeFilter = 'all';
  let query = '';
  function render() {
    let visible = 0;
    cards.forEach(card => {
      const categoryMatch = activeFilter === 'all' || card.dataset.category === activeFilter;
      const text = `${card.dataset.title} ${card.textContent}`.toLocaleLowerCase('pt-BR');
      const searchMatch = text.includes(query);
      const show = categoryMatch && searchMatch;
      card.hidden = !show;
      if (show) visible++;
    });
    if (count) count.textContent = `${visible} ${visible === 1 ? 'jogo encontrado' : 'jogos encontrados'}`;
    if (empty) empty.hidden = visible !== 0;
  }
  filters.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    render();
  }));
  search?.addEventListener('input', event => {
    query = event.target.value.trim().toLocaleLowerCase('pt-BR');
    render();
  });
  render();
})();