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
  let observer, edition=0;
  function fairyNews(){
    const hu=localStorage.getItem('peppermint-battle-language')==='hu';
    const tr=(en,magyar)=>hu?magyar:en;
    const cards=fairyCards.filter(Strip.visible);
    const fighters=cards.filter(c=>['Fighter','Transformation'].includes(c.type));
    const cain=Strip.visible({stripOnly:true,gender:'male'})?
      '<div class="news-strip">'+group('Cain · Body',img('assets/strip/body/cain-sharp.webp?v=15','Cain'))+
      (Strip.showLoss()?group(tr('Cain · Strip loss','Cain · Vereség vetkőzős módban'),img('assets/strip/loss/cain-sharp.webp?v=15','Cain')):'')+'</div>':'';
    return `<header>${img('assets/deck-logos/fairy-hunt.webp','Fairy Hunt')}${img('assets/booster-packs/fairy-hunt.webp?v=play20','Fairy Hunt')}</header>
    <h2>Fairy Hunt</h2><b>${tr('14 December 2026','2026. december 14.')}</b>
    <p>${tr('Try Fairy Hunt on either side of a trial battle. Your rival starts with their avatar’s card in hand. Find the new booster on the main menu and visit the fairy forest in the Card Shop.','A próbacsatában mindkét oldalra választhatod a Fairy Hunt paklit. Ellenfeled az avatárjához tartozó lappal a kezében kezd. A főmenüben megtalálod az új csomagot, a kártyaboltban pedig a tündérerdő fogad.')}</p>
    <h3>${tr('Decks and tournaments','Paklik és bajnokságok')}</h3>
    <p>${tr('Tournaments now use your profile name and avatar. Only players can pick the Fun Deck, with one of each eligible card. Both Wardrobe Malfunction variants share a copy limit.','A bajnokságban a profilod neve és avatárja jelenik meg. A Fun Deck minden elérhető lapból egyet tartalmaz, és csak játékos választhatja. A Ruhabaleset két változatára közös példányszámkorlát vonatkozik.')}</p>
    <h3>${tr('Battle fixes and sound','Csatajavítások és hangok')}</h3>
    <p>${tr('Ryota can attack Main Life when the opposing lane and its Life Zone are empty. Wrestling now updates the field immediately. The AI skips unusable actions such as Ride the Wave. Listen for the wrapper tearing and each card sliding out.','Ryota közvetlenül támadhatja a fő életkártyát, ha a szemközti sáv és a hozzá tartozó életzóna üres. Birkózás után azonnal frissül a pálya. A gép kihagyja az éppen nem használható akciókat, például a Ride the Wave lapot. Csomagbontáskor hallhatod a fólia szakadását és minden lap kicsúszását.')}</p>
    <h2 id="news-poses">${tr('Avatars and poses','Avatárok és pózok')}</h2>
    <p>${tr('Updated Topaz’s face, Magnus’s build and earring, and Zodiac Guardian Natsuki’s raised hand.','Megújult Topaz arca, Magnus testalkata és fülbevalója, valamint Zodiákus őrző Natsuki felemelt keze.')}</p>`+
    fighters.map(c=>'<h3>'+display(c)+'</h3><div class="news-row">'+['avatar-headshots/'+c.id,'versus-characters/'+c.id,'result-characters/'+c.id+'-victory','result-characters/'+c.id+'-loss'].map(p=>img('assets/'+p+'.webp?v=14b',display(c))).join('')+'</div>').join('')+
    cain+'<h2 id="news-cards">'+tr('Card gallery','Kártyagaléria')+'</h2>'+group('Fairy Hunt',cards.map(card).join(''))+
    '<h2 id="news-effects">'+tr('Attacks and effects','Támadások és hatások')+'</h2>'+group('Fairy Hunt',cards.map(c=>(c.type==='Action'?'':fx(c,'strike'))+fx(c,'skill')).join(''));
  }
    function museumNews(hu){
    const tr=(en,magyar)=>hu?magyar:en;
    const cast=museumCards.filter(c=>['Fighter','Transformation'].includes(c.type));
    const poses=cast.map(c=>'<h3>'+display(c)+'</h3><div class="news-row">'+['avatar-headshots/'+c.id,'versus-characters/'+c.id,'result-characters/'+c.id+'-victory','result-characters/'+c.id+'-loss'].map(p=>img('assets/'+p+'.webp?v=m34',display(c))).join('')+'</div>').join('');
    const extras=[['Esmeralda','female'],['Löwen','male']].filter(([,gender])=>Strip.visible({stripOnly:true,gender})).map(([n])=>'<article><h4>'+n+'</h4>'+img('assets/strip/body/'+stripAssets.body[n]+'.webp?v=m34',n+' Body')+(Strip.showLoss()?img('assets/strip/loss/'+stripAssets.loss[n]+'.webp?v=m34',n+' Loss'):'')+'</article>').join('');
    return '<header>'+img('assets/deck-logos/museum.webp','Museum of Memories')+img('assets/booster-packs/museum.webp','Museum booster')+'</header>'+
      '<h2>Museum of Memories</h2><b>'+tr('18 December 2026','2026. december 18.')+'</b>'+
      '<p>'+tr('Lynda is looking for her mother in a museum of living memories. Summon Museum Lynda to bring Esmeralda back from Pandemonium. If she is missing from that zone, Lynda searches your deck for her.','Lynda az életre kelő emlékek múzeumában keresi édesanyját. Idézd meg Múzeumi Lyndát, hogy visszahozza Esmeraldát a Pandemoniumból. Ha ott nem találja, a paklidban keresi meg.')+'</p>'+
      '<p>'+tr('The new booster contains 25 different cards. Try the deck on either side of a prebuilt battle. Museum of Memories lets you recover one Museum Creature each turn. Each recovery strengthens Museum Esmeralda.','Az új csomagból 25 különböző lapot gyűjthetsz össze. A kész paklit mindkét oldalon kipróbálhatod. Az Emlékek Múzeuma mezővel körönként egy múzeumi lényt vehetsz vissza a kezedbe. Minden visszavétel erősíti Múzeumi Esmeraldát.')+'</p>'+
      '<h3>'+tr('Tournament arena','Bajnoki aréna')+'</h3><p>'+tr('Fairy Hunt and Museum of Memories can both enter the same bracket. Fight in a sunlit arena and hear the crowd cheer as cards shatter. A Pocket World replaces the arena while active.','A Tündérvadászat és az Emlékek Múzeuma ugyanabba a bajnokságba is bekerülhet. Az új arénában a közönség felélénkül, amikor egy lap megsemmisül. Az aktív Pocket World átveszi az aréna helyét.')+'</p>'+
      '<h2 id="news-poses">'+tr('Avatars and poses','Avatárok és pózok')+'</h2><p>'+tr('Collect the matching card to select its avatar in your account. From left to right you can preview the portrait, VS, victory and defeat poses.','A megfelelő lap megszerzése után a fiókodban választhatod ki az avatárt. A képeken balról jobbra a portré, a VS, a győztes és a vesztes póz látható.')+'</p>'+poses+
      group(tr('Body cards','Testkártyák'),extras)+
      '<h2 id="news-cards">'+tr('Card gallery','Kártyagaléria')+'</h2>'+group('Museum of Memories',museumCards.map(card).join(''))+
      '<h2 id="news-effects">'+tr('Attacks and effects','Támadások és hatások')+'</h2>'+group('Museum of Memories',museumCards.map(c=>(c.type==='Action'?'':fx(c,'strike'))+fx(c,'skill')).join(''));
  }

  function explorationNews(hu){
    const tr=(en,magyar)=>hu?magyar:en;
    return `<header>${img("mc-toy-avatar.png","Living Toy")}${img("mc-winter-avatar.png","Winter Ball")}</header>
    <h2>Exploration Campaign</h2><b>${tr('20 December 2026','2026. december 20.')}</b>
    <p>${tr('Sign in, choose Exploration Campaign on the main menu and visit Peppermint in his office. Your first assignment will take you through the portal to Palmsky City.','Jelentkezz be, válaszd a főmenüben az Exploration Campaign módot, és keresd fel Peppermintet az irodájában. Az első megbízásod a portálon át Palmsky Citybe vezet.')}</p>
    <h3>${tr('Two trials in Palmsky City','Két próba Palmsky Cityben')}</h3>
    <p>${tr('Turn the shelves in the toy store to help Fritz find Clary. Later, a trip to the Cinnamon Roll café for tea leaves lands you and Dimitri in an ice maze. Plan where each slide will end!','Forgasd el a játékbolt polcait, és segíts Fritznek megtalálni Claryt! Később teafűért indulsz a Cinnamon Roll kávézóba, de Dimitrivel egy jéglabirintusban köttök ki. Jól gondold meg, hol ér véget egy-egy csúszás!')}</p>
    <h3>${tr('One field, two decks','Közös térfél, két pakli')}</h3>
    <p>${tr('Bring your own deck or use the Academy starter if you have none. Your partner plays every second turn from a separate deck. Leave a lane open for them!','Hozd a saját paklidat! Ha még nincs, az Akadémia kezdőpaklijával játszhatsz. A társad minden második körben a saját paklijából játszik. Hagyj neki szabad sávot!')}</p>
    <p>${tr('Against Rat King, you start with your Living Toy card in hand and Toy Store in play. Against Magnus, you get your Winter Ball card in hand and Christmas Mall is already active. You decide when to play your card.','Rat King ellen a Living Toy lapoddal a kezedben kezdesz, és a Toy Store már aktív. Magnus ellen a Winter Ball lapodat kapod kézbe, a mezőn pedig a Christmas Mall vár. Te döntöd el, mikor játszod ki a lapodat.')}</p>
    <h3>${tr('What to look for','Mit érdemes keresni?')}</h3>
    <p>${tr('Look for small card icons to collect your Academy, Living Toy and Winter Ball cards. Press Esc to change outfits, switch partners or travel alone. You can challenge a recruited partner while they are off your team.','Keresd a kis kártyaikonokat, hogy megszerezd az Academy, Living Toy és Winter Ball lapjaidat! Az Esc menüben átöltözhetsz, társat válthatsz vagy egyedül is útnak indulhatsz. A már csatlakozott társaidat párbajra hívhatod, amikor épp nem kísérnek.')}</p>`;
  }

  function renderNews(){
    observer?.disconnect();
    const fighters=heroLibrary.filter(c=>['Fighter','Transformation'].includes(c.type));
    const cards=cityCards.filter(Strip.visible);
    const hu=localStorage.getItem('peppermint-battle-language')==='hu';
    panel.querySelectorAll('[data-news-jump]').forEach(button=>button.style.display=edition===0?'none':'');
    panel.dataset.edition=['exploration','museum','fairy','hero'][edition];
    const switcher='<div class="edition-tabs">'+['Exploration Campaign','Museum of Memories','Fairy Hunt','Hero City & Tournament'].map((name,i)=>'<button data-news-history="'+i+'" aria-pressed="'+(edition===i)+'">'+(i===0?'':(hu?'Előzmények · ':'History · '))+name+'</button>').join('')+'</div>';
    body.innerHTML=switcher+[()=>explorationNews(hu),()=>museumNews(hu),fairyNews,heroNews][edition]();
    function heroNews(){
    return `<header>${img('assets/deck-logos/hero-city.webp','Hero City')}${img('assets/booster-packs/hero-city.webp','Hero City booster')}</header>
      <h2>Hero City &amp; Tournament Mode</h2><b>13 December 2026 · Patch notes</b>
      <h2>Tournament Mode</h2>
      <p>Eight decks enter the bracket. Win the quarterfinal, semifinal and final to become champion. Sign in before you start to earn rewards for your battles and an extra <strong>500 Diamonds</strong> for winning the tournament.</p>
      <p>Choose Custom or Prebuilt, then Tournament. Pick ${Strip.enabled()?'Standard, Formation, Strip or Formation + Strip':'Standard or Formation'}, then select your deck on the VS screen.</p>
      <p>Each tournament draws seven different rival decks and shuffles all eight starting positions. You play under your profile name and avatar. Rivals keep their Fighter avatars throughout the tournament. Follow the characters by name as the winners advance through the bracket.</p>
      <p>Choose <strong>Spectate</strong> to watch two AI rivals play on the full battlefield with card animations and effects. Choose <strong>Skip match</strong> to simulate the battle in the background. You can also use <strong>Skip to result</strong> while watching.</p>
      <h2>Battle and card updates</h2>
      <p>Four-Mana Fighters are now Super Rare. All Action Pack cards are Rare. Five Onsen cards have left Island Paradise. Hero City includes Avatar Gem, Brody is a Brawler, Thief Raccoon immediately shows the stolen card in your hand and Champion’s Celebration counts Life cards.</p>
      <p>Rival Actions appear before their effects. Listen for each draw and watch for the new Strip only label. Chase and Alex have updated poses.</p>
      <h2>Hero City enters the ring</h2>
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
    }
    observer=new IntersectionObserver(entries=>entries.forEach(({target:t,isIntersecting})=>{
      if(isIntersecting){t.style.backgroundImage='url("'+t.dataset.sheet+'")';t.classList.add('running');}
      else t.classList.remove('running');
    }),{root:panel});
    body.querySelectorAll('.news-fx').forEach(t=>observer.observe(t));
  }
  panel.addEventListener('click',e=>{
    if(e.target.closest('[data-news-history]')){edition=Number(e.target.closest('[data-news-history]').dataset.newsHistory);renderNews();panel.scrollTop=0;return;}
    if(e.target.closest('[data-news-close]'))panel.close();
    const nav=e.target.closest('[data-news-jump]');
    if(nav)panel.querySelector('#news-'+nav.dataset.newsJump)?.scrollIntoView();
    const t=e.target.closest('.news-fx');
    if(t){t.classList.remove('running');void t.offsetWidth;t.classList.add('running','replay');}
  });
  panel.addEventListener('close',()=>{observer?.disconnect();body.replaceChildren();});
  document.getElementById('menu-news').addEventListener('click',()=>{
    edition=0;renderNews();panel.showModal();panel.scrollTop=0;
  });
  if(new URLSearchParams(location.search).has('museum')){document.getElementById('menu-news').click();edition=1;renderNews();}
  window.addEventListener('peppermint-auth-state',()=>{if(panel.open)renderNews();});
})();
