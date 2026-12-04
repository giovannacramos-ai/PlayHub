
(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const storageKey = 'playhub-favorites-v1';
  const readFavorites = () => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); }
    catch { return []; }
  };
  let favorites = readFavorites();
  let favoritesMode = false;
  let activeCard = null;
  const allGames = window.PLAYHUB_GAMES || [];
  const pageSize = 24;
  let currentPage = 1;
  const steamImage = id => `https://cdn.akamai.steamstatic.com/steam/apps/${id}/library_600x900.jpg`;
  const fallbackCover = title => `assets/fallback-cover.svg?title=${encodeURIComponent(title)}`;
  const categoryLabel = key => ({acao:'Ação',rpg:'RPG',fps:'FPS',indie:'Indie',corrida:'Corrida',aventura:'Aventura'}[key] || 'Ação');
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function renderGames() {
    const container = $('#cardsContainer'); if (!container || !allGames.length) return;
    container.innerHTML = allGames.map(game => {
      const title = escapeHTML(game.title);
      const cover = game.appid ? steamImage(game.appid) : fallbackCover(game.title);
      const desc = game.description || `Informações detalhadas de ${title} ainda não foram cadastradas. Consulte a página oficial do jogo para confirmar os dados.`;
      const img = `<img class="game-cover-image" src="${cover}" data-fallback="${fallbackCover(game.title)}" alt="Capa de ${title}" loading="lazy" onerror="this.onerror=null;this.src=this.dataset.fallback">`;
      return `<article class="game-card" data-category="${game.category}" data-title="${title}" data-game-id="${game.id}"><div class="game-cover">${img}<span class="game-tag">${categoryLabel(game.category).toUpperCase()}</span></div><div class="game-info"><div class="game-card-actions"><button class="favorite-button" type="button" aria-label="Adicionar ${title} aos favoritos" aria-pressed="false">♡</button><button class="details-button" type="button">Ver detalhes</button></div><div class="game-meta"><span>${escapeHTML(game.genre || categoryLabel(game.category))}</span><span class="rating">${game.release ? 'Lançamento: '+escapeHTML(game.release) : 'Dados em atualização'}</span></div><h3>${title}</h3><p>${escapeHTML(desc)}</p><a href="https://www.google.com/search?q=${encodeURIComponent(game.title+' site oficial jogo')}" target="_blank" rel="noopener noreferrer" class="game-link">Consultar jogo <span aria-hidden="true">↗</span></a></div></article>`;
    }).join(''); applyCatalog();
  }
  function renderPagination(total) {
    const target=$('#catalogPagination'); if(!target)return;
    const pages=Math.max(1,Math.ceil(total/pageSize)); if(currentPage>pages)currentPage=pages;
    target.innerHTML=pages<=1?'':`<button type="button" data-page="${Math.max(1,currentPage-1)}" ${currentPage===1?'disabled':''} aria-label="Página anterior">‹</button>${Array.from({length:pages},(_,i)=>i+1).filter(n=>n===1||n===pages||Math.abs(n-currentPage)<=2).map(n=>`<button type="button" data-page="${n}" class="${n===currentPage?'is-current':''}" aria-current="${n===currentPage?'page':'false'}">${n}</button>`).join('')}<button type="button" data-page="${Math.min(pages,currentPage+1)}" ${currentPage===pages?'disabled':''} aria-label="Próxima página">›</button>`;
    target.querySelectorAll('button[data-page]').forEach(b=>b.addEventListener('click',()=>{currentPage=Number(b.dataset.page);applyCatalog();$('#jogos')?.scrollIntoView({behavior:'smooth'});}));
  }

  const toast = message => {
    const region = $('#toastRegion');
    if (!region) return;
    const item = document.createElement('div');
    item.className = 'toast';
    item.textContent = message;
    region.append(item);
    window.setTimeout(() => item.remove(), 2600);
  };
  const saveFavorites = () => {
    localStorage.setItem(storageKey, JSON.stringify(favorites));
    updateFavoriteButtons();
    applyCatalog();
  };
  const updateFavoriteButtons = () => {
    $$('.game-card').forEach(card => {
      const title = card.dataset.title || $('h3', card)?.textContent.trim();
      const button = $('.favorite-button', card);
      if (!button) return;
      const saved = favorites.includes(title);
      button.setAttribute('aria-pressed', String(saved));
      button.textContent = saved ? '♥' : '♡';
      button.setAttribute('aria-label', saved ? `Remover ${title} dos favoritos` : `Adicionar ${title} aos favoritos`);
    });
    const count = $('#favoriteCount');
    if (count) count.textContent = String(favorites.length);
  };
  const applyCatalog = () => {
    const query = ($('#searchInput')?.value || '').trim().toLocaleLowerCase('pt-BR');
    const category = $('.filter-button.is-active')?.dataset.filter || 'all';
    const sort = $('#sortGames')?.value || 'default';
    const container = $('#cardsContainer');
    if (!container) return;
    const cards = $$('.game-card', container);
    cards.forEach(card => {
      const title = (card.dataset.title || '').toLocaleLowerCase('pt-BR');
      const text = card.textContent.toLocaleLowerCase('pt-BR');
      const categoryMatch = category === 'all' || card.dataset.category === category;
      const queryMatch = !query || title.includes(query) || text.includes(query);
      const favoriteMatch = !favoritesMode || favorites.includes(card.dataset.title);
      card.hidden = !(categoryMatch && queryMatch && favoriteMatch);
    });
    const visible = cards.filter(card => !card.hidden);
    if (sort === 'az') visible.sort((a,b) => a.dataset.title.localeCompare(b.dataset.title, 'pt-BR'));
    if (sort === 'za') visible.sort((a,b) => b.dataset.title.localeCompare(a.dataset.title, 'pt-BR'));
    visible.forEach(card => container.append(card));
    const pages=Math.max(1,Math.ceil(visible.length/pageSize)); if(currentPage>pages)currentPage=1;
    cards.forEach(card=>{card.hidden=!visible.includes(card);});
    visible.forEach((card,index)=>{card.hidden=index<(currentPage-1)*pageSize||index>=currentPage*pageSize;});
    const count=$('#resultCount'); if(count)count.textContent=`${visible.length} ${visible.length===1?'jogo encontrado':'jogos encontrados'} · página ${currentPage} de ${pages}`;
    renderPagination(visible.length);
    const empty=$('#emptyState'); if(empty)empty.hidden=visible.length>0;
  };

  if ($('#cardsContainer')) {
    renderGames();
    updateFavoriteButtons();
    applyCatalog();
    $('#searchInput')?.addEventListener('input', () => { currentPage=1; applyCatalog(); });
    $('#sortGames')?.addEventListener('change', () => { currentPage=1; applyCatalog(); });
    $('#favoritesOnly')?.addEventListener('click', event => {
      favoritesMode = !favoritesMode;
      event.currentTarget.setAttribute('aria-pressed', String(favoritesMode));
      event.currentTarget.innerHTML = `${favoritesMode ? '♥' : '♡'} Favoritos <span id="favoriteCount">${favorites.length}</span>`;
      applyCatalog();
    });
    $$('.filter-button').forEach(button => button.addEventListener('click', () => {
      currentPage=1; window.setTimeout(applyCatalog, 0);
    }));
    $('#cardsContainer').addEventListener('click', event => {
      const card = event.target.closest('.game-card');
      if (!card) return;
      if (event.target.closest('.favorite-button')) {
        const title = card.dataset.title;
        favorites = favorites.includes(title) ? favorites.filter(item => item !== title) : [...favorites, title];
        saveFavorites();
        toast(favorites.includes(title) ? `${title} salvo nos favoritos.` : `${title} removido dos favoritos.`);
      }
      if (event.target.closest('.details-button')) openDetails(card);
    });
  }

  function openDetails(card) {
    activeCard = card;
    const dialog = $('#gameDialog');
    if (!dialog) return;
    const title = card.querySelector('h3')?.textContent.trim() || 'Jogo';
    const image = $('.game-cover img', card);
    $('#dialogTitle').textContent = title;
    $('#dialogDescription').textContent = $('p', card.querySelector('.game-info'))?.textContent.trim() || 'Conheça mais sobre este jogo no catálogo PlayHub.';
    $('#dialogCategory').textContent = $('.game-meta span', card)?.textContent || 'CATÁLOGO PLAYHUB';
    $('#dialogMeta').textContent = $('.rating', card)?.textContent || 'Disponível no catálogo';
    const game = allGames.find(item => String(item.id) === card.dataset.gameId) || {};
    const extra = $('#dialogExtra');
    if (extra) extra.innerHTML = [['Desenvolvedora',game.developer],['Gênero',game.genre],['Lançamento',game.release],['Plataformas',game.platforms],['Classificação indicativa',game.age]].map(([label,value]) => `<div class="detail-fact"><strong>${label}</strong><span>${value ? escapeHTML(value) : 'Não informado no catálogo'}</span></div>`).join('');
    $('#dialogImage').src = image?.src || '';
    $('#dialogImage').alt = image?.alt || `Imagem de ${title}`;
    const saved = favorites.includes(card.dataset.title);
    $('#dialogFavorite').textContent = saved ? '♥ Remover dos favoritos' : '♡ Adicionar aos favoritos';
    dialog.showModal();
  }
  $('#closeGameDialog')?.addEventListener('click', () => $('#gameDialog')?.close());
  $('#gameDialog')?.addEventListener('click', event => {
    if (event.target === $('#gameDialog')) $('#gameDialog').close();
  });
  $('#dialogFavorite')?.addEventListener('click', () => {
    if (!activeCard) return;
    const title = activeCard.dataset.title;
    favorites = favorites.includes(title) ? favorites.filter(item => item !== title) : [...favorites, title];
    saveFavorites();
    $('#dialogFavorite').textContent = favorites.includes(title) ? '♥ Remover dos favoritos' : '♡ Adicionar aos favoritos';
    toast(favorites.includes(title) ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
  });

})();
