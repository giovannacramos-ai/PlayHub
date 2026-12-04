(async()=>{
 const list=document.getElementById('library'), count=document.getElementById('libraryCount');
 try {
  const r=await fetch('api/favorites.php',{cache:'no-store'}), d=await r.json();
  if(!r.ok||!d.ok) throw Error();
  const games=(window.PLAYHUB_GAMES||[]).filter(g=>d.ids.includes(g.id));
  count.textContent=games.length; list.replaceChildren();
  if(!games.length){list.textContent='Nenhum favorito ainda. Adicione jogos pelo catálogo.';return;}
  for(const g of games){const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:14px;margin:12px 0';const img=document.createElement('img');img.width=120;img.loading='lazy';img.alt='';img.src=g.cover||'assets/fallback-cover.svg';img.onerror=()=>{img.onerror=null;img.src='assets/fallback-cover.svg';};const title=document.createElement('strong');title.textContent=g.title;row.append(img,title);list.append(row);}
 }catch{list.textContent='Não foi possível carregar a biblioteca.';}
})();
