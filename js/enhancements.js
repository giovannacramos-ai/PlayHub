
(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const storageKey = 'playhub-favorites-v1';
  const readFavorites = () => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); }
    catch { return []; }
  };
  let favorites = [];
  let account = null, ready = false, busy = false;
  let favoritesMode = false;
  let activeCard = null;
  const allGames = (window.PLAYHUB_GAMES || []).map(g => ({...g, ...Object.fromEntries(Object.entries(window.PLAYHUB_ULTIMATE?.[g.id] || {}).filter(([k,v]) => v !== null && v !== ""))}));
  const pageSize = 24;
  let currentPage = 1;

  const coverCandidates = game => {
    const path = typeof game.cover === 'string' && /^assets\/catalogo\/\d{3}\.svg$/.test(game.cover) ? game.cover : null;
    return [...new Set([path, fallbackCover(game.title)].filter(Boolean))];
  };
  const fallbackCover = title => `assets/fallback-cover.svg?title=${encodeURIComponent(title)}`;
  const categoryLabel = key => ({acao:'Ação',rpg:'RPG',fps:'FPS',indie:'Indie',corrida:'Corrida',aventura:'Aventura'}[key] || 'Ação');
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const wins = g => (g.awards || []).filter(a => a.status === 'won');
  const nominations = g => (g.awards || []).filter(a => a.status === 'nominated');
  const goty = g => wins(g).find(a => a.category === 'Jogo do Ano');
  const awardBadge = g => goty(g) ? `<span class="award-chip">🏆 GOTY ${goty(g).year}</span>` : wins(g).length ? `<span class="award-chip">🏆 ${wins(g).length} prêmio(s)</span>` : nominations(g).length ? `<span class="award-chip nominee">☆ ${nominations(g).length} indicação(ões)</span>` : '';
  function renderGames() {
    const container = $('#cardsContainer'); if (!container || !allGames.length) return;
    container.innerHTML = allGames.map(game => {
      const title = escapeHTML(game.title);
      const covers = coverCandidates(game);
      const desc = game.description || `Informações detalhadas de ${title} ainda não foram cadastradas. Consulte a página oficial do jogo para confirmar os dados.`;
      const img = `<img class="game-cover-image" data-covers="${escapeHTML(JSON.stringify(covers))}" alt="Arte ilustrativa de ${title}" loading="lazy">`;
      return `<article class="game-card" data-category="${game.category}" data-title="${title}" data-game-id="${game.id}" data-wins="${wins(game).length}" data-nominations="${nominations(game).length}" data-goty="${Boolean(goty(game))}"><div class="game-cover">${img}<span class="game-tag">${categoryLabel(game.category).toUpperCase()}</span></div><div class="game-info"><div class="game-card-actions"><button class="favorite-button" type="button" aria-label="Adicionar ${title} aos favoritos" aria-pressed="false">♡</button><button class="details-button" type="button">Ver detalhes</button></div><div class="game-meta"><span>${escapeHTML(game.genre || categoryLabel(game.category))}</span><span class="rating">${game.release ? 'Data de referência: '+escapeHTML(game.release) : 'Dados em atualização'}</span></div><h3>${title}</h3>${awardBadge(game)}<p>${escapeHTML(desc)}</p><a href="${escapeHTML(game.officialUrl || `https://www.google.com/search?q=${encodeURIComponent(game.title+' site oficial jogo')}`)}" target="_blank" rel="noopener noreferrer" class="game-link">Consultar jogo <span aria-hidden="true">↗</span></a></div></article>`;
    }).join('');
    $$('.game-cover-image', container).forEach(img => {
      const urls = JSON.parse(img.dataset.covers);
      let index = 0;
      img.addEventListener('error', () => {
        if (++index < urls.length) img.src = urls[index];
      });
      img.src = urls[0];
    });
    applyCatalog();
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
  async function loadFavorites() {
    try {
      const r = await fetch('api/session.php', {cache:'no-store'});
      const data = await r.json();
      if (!r.ok || !data.ok) throw Error();
      account = data.user ? data : null;
      if (account) {
        const r = await fetch('api/favorites.php', {cache:'no-store'});
        const d = await r.json(); if (!r.ok || !d.ok) throw Error();
        favorites = d.ids;
      } else {
        const old = readFavorites();
        favorites = allGames.filter(g => Array.isArray(old) && (old.includes(g.title) || old.includes(g.id))).map(g=>g.id);
      }
      ready = true; updateFavoriteButtons(); applyCatalog();
    } catch { toast('Não foi possível carregar favoritos. Atualize a página.'); }
  }
  async function toggleFavorite(card) {
    if (!ready || busy) return;
    busy = true;
    const id = Number(card.dataset.gameId), saved = !favorites.includes(id);
    try {
      if (account) {
        const r = await fetch('api/favorites.php', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({csrf:account.csrf,game_id:id,saved})});
        const d = await r.json(); if (!r.ok || !d.ok) throw Error();
        favorites = d.ids;
      } else {
        const next = saved ? [...favorites,id] : favorites.filter(x=>x!==id);
        localStorage.setItem(storageKey,JSON.stringify(next)); favorites=next;
      }
      updateFavoriteButtons(); applyCatalog();
      if (activeCard) $('#dialogFavorite').textContent = favorites.includes(Number(activeCard.dataset.gameId)) ? '♥ Remover dos favoritos' : '♡ Adicionar aos favoritos';
      toast(saved ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
    } catch { toast('Não foi possível salvar. Tente novamente.'); }
    finally { busy=false; }
  }

  const updateFavoriteButtons = () => {
    $$('.game-card').forEach(card => {
      const title = card.dataset.title || $('h3', card)?.textContent.trim();
      const button = $('.favorite-button', card);
      if (!button) return;
      const saved = favorites.includes(Number(card.dataset.gameId));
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
      const favoriteMatch = !favoritesMode || favorites.includes(Number(card.dataset.gameId));
      const af = $('#awardFilter')?.value || 'all';
      const awardMatch = af === 'all' || (af === 'won' && Number(card.dataset.wins)>0) || (af === 'nominated' && Number(card.dataset.nominations)+Number(card.dataset.wins)>0) || (af === 'goty' && card.dataset.goty === 'true');
      card.hidden = !(categoryMatch && queryMatch && favoriteMatch && awardMatch);
    });
    const visible = cards.filter(card => !card.hidden);
    if (sort === 'az') visible.sort((a,b) => a.dataset.title.localeCompare(b.dataset.title, 'pt-BR'));
    if (sort === 'za') visible.sort((a,b) => b.dataset.title.localeCompare(a.dataset.title, 'pt-BR'));
    if (sort === 'rating') visible.sort((a,b)=>Number(b.dataset.reviewRating||0)-Number(a.dataset.reviewRating||0)||Number(b.dataset.reviewCount||0)-Number(a.dataset.reviewCount||0));
    if (sort === 'awards') visible.sort((a,b)=>Number(b.dataset.wins)-Number(a.dataset.wins));
    if (sort === 'default') visible.sort((a,b)=>Number(a.dataset.gameId)-Number(b.dataset.gameId));
    visible.forEach(card => container.append(card));
    const pages=Math.max(1,Math.ceil(visible.length/pageSize)); if(currentPage>pages)currentPage=1;
    cards.forEach(card=>{card.hidden=!visible.includes(card);});
    visible.forEach((card,index)=>{card.hidden=index<(currentPage-1)*pageSize||index>=currentPage*pageSize;});
    const count=$('#resultCount'); if(count)count.textContent=`${visible.length} ${visible.length===1?'jogo encontrado':'jogos encontrados'} · página ${currentPage} de ${pages}`;
    renderPagination(visible.length);
    const empty=$('#emptyState'); if(empty)empty.hidden=visible.length>0;
  };

  if ($('#cardsContainer')) {
    const filter = document.createElement('label');
    filter.className = 'sort-control award-filter';
    filter.innerHTML = 'Premiações <select id="awardFilter"><option value="all">Todos</option><option value="won">Premiados</option><option value="nominated">Indicados (inclui vencedores)</option><option value="goty">Jogo do Ano</option></select>';
    $('#cardsContainer').before(filter);
    $('#awardFilter').addEventListener('change',()=>{currentPage=1;applyCatalog();});
    $('#sortGames')?.add(new Option('Mais prêmios registrados','awards'));
    renderGames();
    loadFavorites();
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
        toggleFavorite(card);
      }
      if (event.target.closest('.details-button')) openDetails(card);
    });
  }

  document.addEventListener("playhub:ratings",applyCatalog);
  window.addEventListener("DOMContentLoaded",()=>{const id=new URLSearchParams(location.search).get("review");if(id){const card=$$(".game-card").find(c=>c.dataset.gameId===id);if(card)openDetails(card);}});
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
    if (extra) extra.innerHTML = [['Desenvolvedora',game.developer],['Distribuidora',game.publisher],['Gênero',game.genre],['Data de referência',game.release],['Plataformas',game.platforms],['Classificação indicativa',game.age]].map(([label,value]) => `<div class="detail-fact"><strong>${label}</strong><span>${value ? escapeHTML(value) : 'Não informado no catálogo'}</span></div>`).join('');
    let specs = $('#ultimateSpecs');
    if (!specs) { specs = document.createElement('section'); specs.id='ultimateSpecs'; extra.after(specs); }
    specs.replaceChildren();
    const add = (tag, value) => { const el=document.createElement(tag); el.textContent=value; specs.append(el); return el; };
    add('h3','Requisitos de sistema — resumo');
    if(game.modes) add('p','Recursos e modos: '+game.modes);
    let found=false;
    for(const [os,req] of Object.entries(game.requirements || {})) {
      for(const [key,label] of [['minimum','Mínimos'],['recommended','Recomendados']]) {
        if(!req[key]) continue;
        found=true; add('h4',({pc:'Windows',mac:'macOS',linux:'Linux'}[os]||os)+' — '+label); add('p',req[key]);
      }
    }
    if(!found) add('p','Consulte a fonte para os requisitos completos.');
    if(game.source) { const a=add('a','Consultar fonte oficial · '+game.checked); a.href=game.source; a.target='_blank'; a.rel='noopener noreferrer'; }
    let awardPanel = $('#dialogAwards');
    if (!awardPanel) { awardPanel = document.createElement('section'); awardPanel.id = 'dialogAwards'; awardPanel.className = 'award-panel'; (extra || $('#dialogDescription')).after(awardPanel); }
    awardPanel.innerHTML = `<h3>🏆 Prêmios e indicações</h3><p>${wins(game).length} vitória(s) · ${nominations(game).length} indicação(ões) sem vitória</p>` + ((game.awards || []).length ? [...game.awards].sort((a,b)=>b.year-a.year).map(a=>`<div class="award-entry"><strong>${a.status==='won'?'🏆 Vencedor':'☆ Indicado'} — ${escapeHTML(a.category)}</strong><a href="${escapeHTML(a.source)}" target="_blank" rel="noopener noreferrer">${escapeHTML(a.event)} ${a.year} · Fonte</a></div>`).join('') : '<p>Sem premiações registradas no catálogo.</p>') + '<small>Levantamento parcial; não representa o histórico completo.</small>';
    const dialogImage = $('#dialogImage');
    const urls = [...new Set([image?.getAttribute('src'), ...coverCandidates(game)].filter(Boolean))];
    let coverIndex = 0;
    dialogImage.onerror = () => {
      if (++coverIndex < urls.length) dialogImage.src = urls[coverIndex];
      else dialogImage.onerror = null;
    };
    dialogImage.src = urls[0];
    $('#dialogImage').alt = image?.alt || `Arte ilustrativa de ${title}`;
    const saved = favorites.includes(Number(card.dataset.gameId));
    $('#dialogFavorite').textContent = saved ? '♥ Remover dos favoritos' : '♡ Adicionar aos favoritos';
    dialog.showModal();
    document.dispatchEvent(new CustomEvent("playhub:game",{detail:Number(card.dataset.gameId)}));
  }
  $('#closeGameDialog')?.addEventListener('click', () => $('#gameDialog')?.close());
  $('#gameDialog')?.addEventListener('click', event => {
    if (event.target === $('#gameDialog')) $('#gameDialog').close();
  });
  $('#dialogFavorite')?.addEventListener('click', () => {
    if (!activeCard) return;
    toggleFavorite(activeCard);
  });

})();
