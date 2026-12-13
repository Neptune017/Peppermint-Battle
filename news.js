(() => {
  const panel=document.getElementById('news-panel');
  const body=panel.querySelector('.news-content');
  const img=(path,label)=>`<a href="${path}" target="_blank" rel="noopener"><img src="${path}" alt="${escapeHTML(label)}" loading="lazy"></a>`;
  const group=(title,html)=>html?`<h3>${title}</h3><section>${html}</section>`:'';
  const display=c=>[c.title==='General'?'':c.title,c.name].filter(Boolean).join(' ');
  const card=c=>`<article>${img(c.art,display(c))}<h4>${display(c)}</h4><b>${displayedCardType(c)} · ${c.cost} Mana${c.attack?' · '+c.attack+' ATK':''}${Strip.exclusive(c)?' · Strip only':''}</b><p>${c.ability}</p>
    <details><summary>View crops</summary>${['hand','battle','hand-mobile','battle-mobile'].map(size=>size.replace('-',' ')+img(ActionPack.crop(c,size),size)).join('')}</details></article>`;
  function stripArt(){
    if(!Strip.enabled())return '';
    const names=['Alex','Manuel','Jet','Brody','Chase','Coyote'];
    const art=(n,type)=>'<article>'+img('assets/strip/'+type+'/'+stripAssets[type][n]+'.webp',n)+'<h4>'+n+'</h4></article>';
    return '<div class="news-strip">'+group('Body cards',names.slice(0,2).map(n=>art(n,'body')).join(''))+
      (Strip.showLoss()?group('Strip losses · Shared across outfits',names.map(n=>art(n,'loss')).join('')):'')+'</div>';
  }
  function fx(c,kind){
    const file=cityEffectFile(c,kind);
    return `<article><button class="news-fx" aria-label="Replay ${display(c)} ${kind}" data-sheet="${file}"></button><h4>${display(c)}</h4><b>${kind==='strike'?'Attack':'Effect'}</b></article>`;
  }
  let observer;
  function renderNews(){
    observer?.disconnect();
    const fighters=heroLibrary.filter(c=>['Fighter','Transformation'].includes(c.type));
    const cards=cityCards.filter(Strip.visible);
    body.innerHTML=`<header>${img('assets/deck-logos/hero-city.webp','Hero City')}${img('assets/booster-packs/hero-city.webp','Hero City booster')}</header>
      <h2>Tournament • Eight decks, one champion</h2>
      <p>Choose Custom or Prebuilt, then Tournament. Pick Standard, Formation, Strip or Formation + Strip. Choose your deck on the VS screen. Follow the bracket, spectate the other matches or skip ahead. Sign in to earn battle rewards and 500 extra Diamonds for winning the final.</p>
      <p>Four-Mana Fighters are now Super Rare. All Action Pack cards are Rare. Five Onsen cards have left Island Paradise. Hero City includes Avatar Gem, Brody is a Brawler, Thief Raccoon immediately shows the stolen card in your hand and Champion’s Celebration counts Life cards.</p>
      <p>Rival Actions appear before their effects. Listen for each draw and watch for the new Strip only label. Chase and Alex have updated poses.</p>
      <h2>Hero City enters the ring</h2><b>13 December 2026 · Patch notes</b>
      <p>Try Hero City on either side of a trial match. Your rival starts with a randomly chosen Fighter from the deck and the matching card in hand. Beat Hero City in a standard trial to unlock its booster in the Card Shop.</p>
      <p>The set includes 27 distinct cards, including two Zodiac Guardians. The trial deck runs two copies of Rugby Dog and an Avatar Gem for transformations. The arena also appears in the shop. On this field, your cards must attack each turn to survive, unless you just summoned them.</p>
      <p>Island Paradise, Winter Ball and Toxic Sewer gain six cards between them. Planting and Locker Room have new illustrations. Open any image for a closer look.</p>
      <h2 id="news-poses">Avatar · VS · Victory · Loss</h2>`+
      fighters.map(c=>'<h3>'+display(c)+'</h3><div class="news-row">'+['avatar-headshots/'+c.id,'versus-characters/'+c.id,'result-characters/'+c.id+'-victory','result-characters/'+c.id+'-loss'].map(p=>img('assets/'+p+'.webp?v=city7',display(c))).join('')+'</div>').join('')+
      stripArt()+'<h2 id="news-cards">Card gallery</h2>'+
      group('Hero City',cards.filter(c=>heroLibrary.includes(c)).map(card).join(''))+
      [['ip-','Island Paradise'],['wb-','Winter Ball'],['ts-','Toxic Sewer']].map(([prefix,title])=>group(title,cards.filter(c=>c.id.startsWith(prefix)).map(card).join(''))).join('')+
      group('Updated illustrations',allCardCatalog().filter(c=>['locker-room','ww-planting'].includes(c.id)&&Strip.visible(c)).map(card).join(''))+
      '<h2 id="news-effects">Attacks & effects</h2><p>Each animation uses 20 raster frames with detailed props, impact lighting and particle trails. Select a preview to replay it.</p>'+
      group('Hero City and other deck additions',cards.map(c=>(c.type==='Action'?'':fx(c,'strike'))+fx(c,'skill')).join(''));
    observer=new IntersectionObserver(entries=>entries.forEach(({target:t,isIntersecting})=>{
      if(isIntersecting){t.style.backgroundImage='url("'+t.dataset.sheet+'")';t.classList.add('running');}
      else t.classList.remove('running');
    }),{root:panel});
    body.querySelectorAll('.news-fx').forEach(t=>observer.observe(t));
  }
  panel.addEventListener('click',e=>{
    if(e.target.closest('[data-news-close]'))panel.close();
    const nav=e.target.closest('[data-news-jump]');
    if(nav)panel.querySelector('#news-'+nav.dataset.newsJump)?.scrollIntoView();
    const t=e.target.closest('.news-fx');
    if(t){t.classList.remove('running');void t.offsetWidth;t.classList.add('running','replay');}
  });
  panel.addEventListener('close',()=>{observer?.disconnect();body.replaceChildren();});
  document.getElementById('menu-news').addEventListener('click',()=>{
    renderNews();panel.showModal();panel.scrollTop=0;
  });
  window.addEventListener('peppermint-auth-state',()=>{if(panel.open)renderNews();});
})();
