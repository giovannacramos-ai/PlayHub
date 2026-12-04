(async()=>{
 const root=document.getElementById('phDashboard'); if(!root)return;
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 try {
 const r=await fetch('api/dashboard.php',{cache:'no-store',credentials:'same-origin'}),d=await r.json();if(!r.ok||!d.ok)throw Error();
 const f=d.favorites.length,v=d.reviews,c=d.comments;
 const labels={acao:'Ação',rpg:'RPG',fps:'FPS',indie:'Indie',corrida:'Corrida',aventura:'Aventura'};
 const counts=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));
 const ids=new Set(d.favorites);for(const g of window.PLAYHUB_GAMES||[])if(ids.has(g.id)&&Object.hasOwn(counts,g.category))counts[g.category]++;
 const distinct=Object.values(counts).filter(n=>n>0).length;
 const achievements=[['🎮','Player One',1,1],['❤️','Primeiro favorito',f,1],['🏆','Primeira avaliação',v,1],['💬','Voz da comunidade',c,5],['🧭','Explorador',distinct,6],['💎','Colecionador',f,25],['⭐','Crítico gamer',v,25],['🔥','Mestre gamer',v,50],['👑','Lenda PlayHub',v,100],['🌌','Colecionador supremo',f,100]];
 const unlocked=achievements.filter(a=>a[2]>=a[3]).length;
 root.replaceChildren();root.append(el('p',`Nível ${1+Math.floor((f+v)/10)} · ${unlocked}/10 conquistas`,'ph-level'));
 const grid=el('div',undefined,'ph-stat-grid');for(const [label,value] of [['Favoritos',f],['Jogos avaliados',v],['Média das notas',d.average===null?'—':Number(d.average).toLocaleString('pt-BR',{maximumFractionDigits:1})+' / 5'],['Comentários',c]]){const card=el('div',undefined,'ph-stat');card.append(el('strong',value),el('span',label));grid.append(card);}root.append(grid,el('h3','Categorias favoritas'));
 if(!f)root.append(el('p','Adicione favoritos para ver suas categorias.'));
 else for(const [k,n] of Object.entries(counts).sort((a,b)=>b[1]-a[1])){const row=el('div',undefined,'ph-category');row.append(el('span',`${labels[k]} · ${n} (${Math.round(n/f*100)}%)`));const bar=el('progress');bar.max=f;bar.value=n;bar.setAttribute('aria-label',labels[k]);row.append(bar);root.append(row);}
 root.append(el('h3','Conquistas'));const ag=el('div',undefined,'ph-stat-grid');for(const [emoji,name,n,target] of achievements){const ok=n>=target;const card=el('div',undefined,'ph-stat '+(ok?'ph-unlocked':'ph-locked'));card.append(el('strong',emoji+' '+name),el('span',ok?'Desbloqueada':`${n}/${target} · Bloqueada`));const bar=el('progress');bar.max=target;bar.value=Math.min(n,target);bar.setAttribute('aria-label',name);card.append(bar);ag.append(card);}root.append(ag,el('p','Nível: 1 + um nível a cada 10 favoritos ou avaliações. Conquistas refletem os dados atuais.','muted'));
 }catch{root.textContent='Não foi possível carregar as estatísticas. Atualize a página.';}
})();
