const ActionPack = (() => {
  const rows = [
    ["Doctor's Inspection",4,"Replace the opponent's Outfit cards in hand with their respective Body cards. Send the Outfits to Pandemonium Zone.",true],
    ["Art Class",2,"Destroy an opponent's Outfit and replace it with their Body card, and then copy their Body into the opposite zone.",true],
    ["Spin the Bottle",3,"Randomly destroy an Outfit on either player's field.",true],
    ["Bare It All",3,"Destroy an outfit card. The Body card replacing it gains attack equal to the destroyed Outfits attack point at the time of destroying.",true],
    ["Wardrobe Malfunction",2,"Remove an Outfit's special effect.",true],
    ["Blader Lesson",2,"A Blader class card receives 2 attack. If you don't control any, draw a Blader card instead.",false],
    ["Brawler Lesson",2,"A Brawler class card receives 2 attack. If you don't control any, draw a Brawler card instead.",false],
    ["Shielder Lesson",2,"A Shielder class card receives 2 attack. If you don't control any, draw a Shielder card instead.",false],
    ["Healer Lesson",2,"A Healer class card receives 2 attack. If you don't control any, draw a Healer card instead.",false],
    ["Enchanter Lesson",2,"An Enchanter class card receives 2 attack. If you don't control any, draw an Enchanter card instead.",false],
    ["Summoner Lesson",2,"A Summoner class card receives 2 attack. If you don't control any, draw a Summoner card instead.",false],
    ["Trickster Lesson",2,"A Trickster class card receives 2 attack. If you don't control any, draw a Trickster card instead.",false],
    ["Shooter Lesson",2,"A Shooter class card receives 2 attack. If you don't control any, draw a Shooter card instead.",false],
    ["Ignis Lesson",3,"All Ignis element cards on your Battle Zones gain 1 attack. If you don't control any, draw an Ignis card instead.",false],
    ["Aqua Lesson",3,"All Aqua element cards on your Battle Zones gain 1 attack. If you don't control any, draw an Aqua card instead.",false],
    ["Aer Lesson",3,"All Aer element cards on your Battle Zones gain 1 attack. If you don't control any, draw an Aer card instead.",false],
    ["Solar Lesson",3,"All Solar element cards on your Battle Zones gain 1 attack. If you don't control any, draw a Solar card instead.",false],
    ["Glacial Lesson",3,"All Glacial element cards on your Battle Zones gain 1 attack. If you don't control any, draw a Glacial card instead.",false],
    ["Mind Lesson",3,"All Mind element cards on your Battle Zones gain 1 attack. If you don't control any, draw a Mind card instead.",false],
    ["Dark Lesson",3,"All Dark element cards on your Battle Zones gain 1 attack. If you don't control any, draw a Dark card instead.",false],
    ["Terra Lesson",3,"All Terra element cards on your Battle Zones gain 1 attack. If you don't control any, draw a Terra card instead.",false],
    ["Decoy",2,"Summon this card as if it was a Creature card with 0 attack. It is destroyed at the beginning of your next turn, but Rival cards can only attack this card as long as it's on the field.",false],
    ["Instruction",2,"If you control two Battle Zone cards with the same element or same class, but different attack points, the weaker one gains 2 attack points.",false],
    ["Overcrowded",2,"Choose a card in a full Rival row. It loses 2 ATK.",false],
    ["Access Denied",0,"When your Rival summons a card during their turn, you may return it to their hand after they pay its Mana cost.",false],
    ["Contract",1,"Select a Fighter card you control, that is in front of an empty Life Zone. If you have a Creature card with the same element in your hand, put it to the Life Zone as Familiar to raise Fighter card's attack by 1.",false],
    ["Something You Need",1,"Move a Life card to your Rival’s empty corresponding Life Zone. One Rival Battle Zone card loses 2 ATK. Unavailable in Formation mode.",false],
    ["Body Painting",2,"If you control a Body card, and your opponent controls a Creature or Outfit card, copy the special effect of your opponent's card to your Body card.",true],
    ["Initiation",4,"If you have at least 2 Battle Zone cards, destroy a Rival outfit card and the Body card replacing it has their attack reduced to 0.",true],
    ["Stolen Clothes",2,"Select a Body card your Rival controls and send all Outfit and Transformation cards to Pandemonium Zone from their deck, hand and Bonus deck with the same name.",true]
  ];
  const cards = rows.flatMap(([name,cost,ability,stripOnly]) => {
    const key = name.replace(/[^a-z]/gi,'').replace('EnchanterLesson','Enchant').replace('SpintheBottle','SpinTheBottle');
    const paired = ['ArtClass','SpinTheBottle','BareItAll','WardrobeMalfunction','Initiation'].includes(key);
    return (paired ? ['male','female'] : [null]).map(gender=>({
      id:'ap-'+key.toLowerCase()+(gender?'-'+gender:''), title:'Action Pack', name,cost,ability,stripOnly,
      ...(gender ? {gender,pair:key} : {}), actionKey:key, type:'Action',role:'Action',attack:0,element:'None',
      maxCopies:3, art:'assets/action-pack/'+key+(gender==='female'?'-Fem':'')+'.webp'
    }));
  });
  const decoy = c=>c?.actionKey==='Decoy' && c.type==='Creature';
  function expire(side) {
    side.lanes.forEach((unit,i)=>{ if(decoy(unit)) {
        const actor=match.eventActor;
        match.eventActor=side;
        destroyUnit(side,i);
        match.eventActor=actor;
      } });
  }
  function prepareEffect(card) {
    const key=card.actionKey || card.pair;
    const manifest=window.peppermintCombatFrameSheetManifest;
    const sheets=window.peppermintCombatFrameSheets;
    if(!key || !manifest || !sheets) return;
    const id=card.id+':action';
    if(!manifest.assets[id]){
      manifest.assets[id]={enabled:true,file:'assets/effects/action-pack/'+key+'.webp',
        columns:5,rows:4,frames:20,fps:24,mode:'impact',width:248,height:248,
        pulse:false,blend:'source-over'};
      sheets.reload();
    }
    return sheets;
  }
  function flash(side,i,card) {
    if(match.simulating)return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node=combatLane(side,i) || document.querySelector('.battlefield');
    if(!node) return;
    const rect=node.getBoundingClientRect();
    const origin={x:rect.left+rect.width/2,y:rect.top+rect.height/2};
    const sheets=prepareEffect(card);
    if(!sheets) return;
    const started=performance.now();
    function show(){
      if(side!==match.player && side!==match.opponent) return;
      const duration=sheets.play({card,kind:'action',origin,impactAt:0,viewport:{w:innerWidth,h:innerHeight}});
      if(!duration && performance.now()-started<1200) requestAnimationFrame(show);
    }
    show();
  }
  function crop(card,size='hand'){
    const art=card.art.split('?')[0];
    if(!['assets/museum/','assets/fairy-hunt/','assets/hero-city/','assets/action-pack/','assets/strip/body/','assets/strip/actions/'].some(dir=>art.startsWith(dir))) return card.art;
    const file=art.split('/').pop();
    return 'assets/cards/crops/'+size+'/ap-'+file+(['fh-18.webp','cain-sharp.webp'].includes(file)?'?v=play20':'');
  }
  function react(side,unit,i) {
    const rival=side===match.player?match.opponent:match.player;
    const card=rival.hand.find(c=>c.actionKey==='AccessDenied');
    if(!card || side.lanes[i]!==unit || isEffectProtected(unit) || match.active!==(side===match.player?'player':'opponent')) return false;

    rival.hand.splice(rival.hand.indexOf(card),1);
    rival.destroyed.push(card);
    returnFighterToHand(side,i);
    render(); flash(side,i,card); announceEffect('Access Denied returned '+unit.name+' to hand.');
    return true;
  }
  function play(side,card,simulate=false) {
    const rival=side===match.player?match.opponent:match.player;
    const own=side.lanes.filter(c=>c&&!c.tentacles), foes=rival.lanes.filter(c=>c&&!c.tentacles);
    const key=card.actionKey, body=Strip.isBody, outfit=Strip.outfit;
    const no=()=>{if(!simulate) announceEffect('No eligible target for '+card.name+'.'); return false;};
    if(!side.hand.includes(card)||card.cost>match.energy||card.stripOnly&&(!side.bodyDeck||!Strip.enabled())) return false;
    function finish(fn,unit,owner=side,lane=0){
      if(simulate) return true;
      if(!consumeSewerAction(side,card)) return false;
      const i=unit?owner.lanes.indexOf(unit):lane;
      fn(); render(); flash(owner,Math.max(i,0),card); return true;
    }
    function pick(list,fn){
      if(!list.length) return no();
      if(simulate) return true;
      if(list.length===1) return fn(list[0]);
      chooseEffect(side,card.name,card.ability,list.map((c,i)=>({value:String(i),label:c.name,card:c,
        detail:c.detail || ((foes.includes(c)?'Rival · ':'')+(c.title||c.type))})),v=>fn(list[Number(v)]));
      return true;
    }
    const buff=(c,n)=>addPermanentAttack(c,n,card.name);
    if(card.name.endsWith(' Lesson')){
      const tag=card.name.split(' ')[0], group=card.cost===3;
      const matches=c=>tag==='Trickster'?HeroCity.trickster(c):c[group?'element':'role']===tag;
      const targets=own.filter(matches);
      if(!targets.length) return side.deck.some(matches)?finish(()=>drawMatching(side,matches,tag)):no();
      if(!group) return pick(targets,c=>finish(()=>buff(c,2),c));
      const used=finish(()=>targets.forEach(c=>buff(c,1)),targets[0]);
      if(used && !simulate) targets.slice(1).forEach(c=>flash(side,side.lanes.indexOf(c),card));
      return used;
    }
    switch(key){
      case 'AccessDenied':
        if(!simulate) announceEffect('Use this when your rival summons a card.');
        return false;
      case 'Decoy':
        if(simulate)return side.lanes.some(c=>!c);
        return chooseSummonSpot(side,card,i=>finish(()=>{
          side.destroyed.splice(side.destroyed.indexOf(card),1); Museum.recovered(side,card,side.lanes);
          side.lanes[i]={...card,type:'Creature',role:'',ready:false};
          if(!simulate && (match.simulating || !window.checkReaction?.(side.lanes[i],side,i,true))) react(side,side.lanes[i],i);
        },null,side,i));
      case 'Instruction':
        return pick(own.filter(c=>own.some(d=>(d.element===c.element||c.role&&d.role===c.role)&&effectiveAttack(c,side)<effectiveAttack(d,side))),c=>finish(()=>buff(c,2),c));
      case 'Overcrowded':
        return pick(foes.filter(c=>{const start=Math.floor(rival.lanes.indexOf(c)/3)*3;return rival.lanes.slice(start,start+3).every(Boolean);}),c=>finish(()=>buff(c,-2),c,rival));
      case 'Contract': {
        const eligible=c=>side.hand.filter(h=>h.type==='Creature'&&h.element===c.element);
        return pick(own.filter(c=>{const i=side.lanes.indexOf(c);return outfit(c)&&i<3&&!side.life.middle[i]&&!familiarAtLane(side,i)&&eligible(c).length;}),c=>pick(eligible(c),h=>finish(()=>{
          side.hand.splice(side.hand.indexOf(h),1);
          h.attachedTo=c.instance; h.familiarOwner=c.name; side.life.familiars[side.lanes.indexOf(c)]=h;
        },c)));
      }
      case 'SomethingYouNeed': {
        if(match.formationMode){
          if(!simulate) announceEffect('Something You Need cannot be used in Formation mode.');
          return false;
        }
        if(!foes.length)return no();
        const gifts=side.life.middle.flatMap((c,i)=>c&&!rival.life.middle[i]&&!rival.life.familiars[i]?[{name:'Life Zone '+(i+1),i}]:[]);
        if(side.life.main&&!rival.life.main) gifts.push({name:'Main Life',i:-1});
        return pick(gifts,({i})=>pick(foes,c=>finish(()=>{
          const a=i<0?side.life:side.life.middle,b=i<0?rival.life:rival.life.middle,k=i<0?'main':i;
          b[k]=a[k];a[k]=null;buff(c,-2);
        },c,rival)));
      }
      case 'DoctorsInspection':
        if(!rival.hand.some(outfit))return no();
        return finish(()=>{rival.hand=rival.hand.map(c=>{
          if(!outfit(c)) return c;
          rival.destroyed.push(c);
          return Strip.detach(rival,c)||Strip.makeDeck([c],allCardCatalog())[0];
        });},null,rival);
      case 'BodyPainting':
        if(!foes.some(c=>outfit(c)||c.type==='Creature'))return no();
        return pick(own.filter(body),c=>pick(foes.filter(d=>outfit(d)||d.type==='Creature'),d=>finish(()=>{
          // The engine dispatches passive, activated and death effects by id.
          // Keep the Body's instance, name, class, art and printed stats.
          c.id=d.id;c.ability=d.ability;c.abilityUsedTurn=null;
        },c)));
      case 'WardrobeMalfunction':
        return pick([...own,...foes].filter(outfit),c=>finish(()=>{c.id='silenced-'+c.instance;c.ability='';},c,own.includes(c)?side:rival));
      case 'StolenClothes': {
        const piles=[rival.deck,rival.hand,rival.transformationDeck];
        const same=(c,d)=>d.name===c.name&&(outfit(d)||d.type==='Transformation');
        return pick(foes.filter(c=>body(c)&&piles.some(p=>p.some(d=>same(c,d)))),c=>finish(()=>{
          for(const pile of piles) for(let j=pile.length-1;j>=0;j--) if(same(c,pile[j]))rival.destroyed.push(...pile.splice(j,1));
        },c,rival));
      }
      case 'Initiation': case 'ArtClass': case 'SpinTheBottle': case 'BareItAll': {
        if(key==='Initiation'&&own.length<2)return no();
        const both=['SpinTheBottle','BareItAll'].includes(key);
        const targets=(both?[...own,...foes]:foes).filter(c=>outfit(c)&&!isEffectProtected(c)&&(key!=='ArtClass'||!side.lanes[rival.lanes.indexOf(c)]));
        const strip=c=>{
          const owner=own.includes(c)?side:rival,i=owner.lanes.indexOf(c);
          return finish(()=>{
            const atk=effectiveAttack(c,owner);
            destroyUnit(owner,i);
            const b=owner.lanes[i];
            if(!body(b))return;
            if(key==='ArtClass')side.lanes[i]=cloneCard(b);
            if(key==='BareItAll')buff(b,atk);
            if(key==='Initiation')buff(b,-effectiveAttack(b,owner));
          },c,owner);
        };
        if(simulate) return targets.length>0;
        return key==='SpinTheBottle'&&targets.length?strip(targets[Math.floor(Math.random()*targets.length)]):pick(targets,strip);
      }
      default:return no();
    }
  }
  return {cards,play,decoy,expire,react,flash,crop,prepareEffect};
})();
