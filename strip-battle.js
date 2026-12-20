// Body cards are match-local. Never put them into the collectible catalog.
const Strip = (() => {
  const variants = [
    ['BathouseCheck-In', 'Bathhouse Check-In', 2, 'Return one Body from Pandemonium to your hand.'],
    ['ColdPlunge', 'Cold Plunge', 2, 'Freeze one opposing Outfit for its next turn.'],
    ['EnjoyingTheView', 'Enjoying the View', 1, 'Draw one card if a Body is visible on either side.'],
    ['Massage', 'Massage', 1, 'Give one of your Bodies or Outfits +1 ATK.'],
    ['TextileFreeSauna', 'Textile-Free Sauna', 5, 'Remove all Outfits on both sides, revealing their Bodies.']
  ];
  const actions = variants.flatMap(([key,name,cost,ability]) => ['male','female'].map(gender => ({
    id: 'strip-' + key.toLowerCase() + '-' + gender, name, gender, pair:key, stripOnly:true,
    title:'Demon Onsen', type:'Action', role:'Action', cost, attack:0, maxCopies:3, deckCopies:1,
    ability, element:'None', art:'assets/strip/actions/' + key.replace('BathouseCheck-In','BathouseCheck') + '-' + gender + '.webp'
  })));
  const female = new Set(['Miss Ragna','Aemi','Zoya','Lynda','Medusa','Natsuki','Sabrina','Clary','Rebeccah','Wendy','Maman Elyza','Lorette','Esmeralda']);
  const enabled = () => Boolean(window.peppermintCurrentUser?.id && window.peppermintCurrentUser.stripAllowed === true);
  const showLoss = () => enabled() && window.peppermintCurrentUser.stripLoss !== false;
  const preference = () => window.peppermintCurrentUser?.cardGender || 'both';
  const allowed = (gender) => preference() === 'both' || preference() === gender;
  const exclusive = card => card?.stripOnly || card?.id === 'locker-room';
  const visible = card => !exclusive(card) || (enabled() && (!card.gender || allowed(card.gender)));
  const variant = card => card?.pair && !allowed(card.gender)
    ? [...actions,...ActionPack.cards].find(c => c.pair === card.pair && allowed(c.gender)) : card;
  const isBody = card => card?.type === 'Body';
  const outfit = card => !!card && isFighterCard(card);
  const recovery = (owner,card) => card?.type === 'Creature' || (owner.bodyDeck ? isBody(card) : card?.type === 'Fighter');
  const label = (text,active) => active && typeof text === 'string'
    ? text.replace(/(?<!Dark )Fighter or Creature(?= (?:card )?(?:in|from) your (?:destroyed|Pandemonium) zone)/gi,'Body or Creature').replace(/fighters?/gi, word => (word[0] === 'F' ? 'Outfit' : 'outfit') + (word.endsWith('s') ? 's' : '')) : text;
  const buffLabel = text => text.replace(/Fighters or Transformation/g,'Bodies, Outfits or Transformation')
    .replace(/fighters/gi,'Bodies or Outfits').replace(/fighter/gi,'Body or Outfit');
  const buffTheme = (card,title) => card?.title === title || (isBody(card) && card.outfitTitles?.includes(title));
  const buffTarget = card => outfit(card) || isBody(card);
  const identity = c => ['mc-academy','mc-toy','body-mc-academy','body-mc-toy','mc-winter','body-mc-winter','mc-island','body-mc-island'].includes(c.id) ? 'hero:mc' : 'npc:'+c.name;
  function makeDeck(cards,catalog) {
    const bodies = new Map();
    for (const card of cards.filter(outfit)) {
      if (bodies.has(identity(card))) continue;
      const options = catalog.filter(c => outfit(c) && identity(c) === identity(card));
      const base = options.find(c => c.title === 'Academy') || options[0] || card;
      const slug = stripAssets.body[card.name];
      bodies.set(identity(card), cloneCard({id:'body-'+base.id, type:'Body', title:'', name:card.name,
        outfitTitles:[...new Set(cards.filter(c=>outfit(c) && identity(c)===identity(card)).map(c=>c.title))],
        role:base.role, element:base.element, cost:0, attack:1, ability:'',
        art:identity(card)==='hero:mc' ? 'mc-body.png' : slug ? 'assets/strip/body/'+slug+'.webp' : base.art}));
    }
    return [...bodies.values()];
  }
  function bodyLane(owner, card) {
    if (!owner?.bodyDeck || !outfit(card)) return -1;
    return owner.lanes.findIndex(c => isBody(c) && identity(c) === identity(card));
  }
  function available(owner,card,replacing=null) {
    if(typeof FairyHunt!=='undefined'&&FairyHunt.replace(owner,card)>=0)return true;
    if (!owner?.bodyDeck || !outfit(card)) return true;
    return bodyLane(owner,card) >= 0 || (owner.bodyDeck.some(b => identity(b) === identity(card))
      && !owner.lanes.some(c => c && c!==replacing && (outfit(c) || c.type === 'Transformation') && identity(c) === identity(card)));
  }
  function laneOK(owner,card,index) {
    if (!card || index < 0 || index >= owner.lanes.length || !available(owner,card)) return false;
    if(typeof FairyHunt!=='undefined'&&FairyHunt.replace(owner,card)>=0)return FairyHunt.replace(owner,card)===index;
    const required = bodyLane(owner,card);
    return required >= 0 ? index === required : !owner.lanes[index];
  }
  function inheritTurn(from,to) {
    for (const key of ['attacked','attacksThisTurn','skipAttackThisTurn','skipAttackNext','skipAttackTurns','skipAttackReason']) to[key]=from[key];
    to.ready=isBody(to)||Boolean(from.ready);
  }
  function attach(owner,card,index) {
    if(typeof FairyHunt!=='undefined')FairyHunt.attach(owner,card,index);
    const body = owner.lanes[index];
    if (owner.bodyDeck && isBody(body) && outfit(card)) {
      inheritTurn(body,card);
      card.underBody = body;
      owner.life.familiars?.forEach(f => { if(f?.attachedTo === body.instance) f.attachedTo = card.instance; });
    }
    owner.lanes[index] = card;
  }
  function detach(owner,card) {
    if (!owner.bodyDeck || !(outfit(card) || card.underBody)) return null;
    const index = owner.bodyDeck.findIndex(b => identity(b) === identity(card));
    const body = card.underBody || (index >= 0 ? owner.bodyDeck.splice(index,1)[0] : null);
    delete card.underBody;
    if (body) inheritTurn(card,body);
    return body;
  }
  function transfer(oldCard,next) {
    if (oldCard.underBody) {next.underBody = oldCard.underBody; delete oldCard.underBody;}
    else if (isBody(oldCard)) next.underBody = oldCard;
  }
  const childNames = new Set(['Kage','Lynda','Den','Fritz']);
  const childAvatar = card => childNames.has(card?.name);
  function opponentAvatar(candidates) {
    const pool = candidates.filter(c => !childAvatar(c.card) && allowed(female.has(c.card.name) ? 'female' : 'male'));
    if (pool.length) return pool[Math.floor(Math.random()*pool.length)];
    const alternatives = allCardCatalog().filter(c => outfit(c) && !childAvatar(c) && allowed(female.has(c.name) ? 'female' : 'male'));
    return {card:alternatives[Math.floor(Math.random()*alternatives.length)],openingIds:[]};
  }
  function action(owner,card,simulate=false) {
    if (!owner.bodyDeck || !enabled() || !owner.hand.includes(card) || card.cost>match.energy) return false;
    const enemy = owner===match.player ? match.opponent : match.player;
    const key = card.pair;
    const targets = key==='BathouseCheck-In' ? owner.destroyed.filter(isBody)
      : key==='ColdPlunge' ? enemy.lanes.filter(c=>outfit(c)&&!c.tentacles)
      : key==='Massage' ? owner.lanes.filter(c=>buffTarget(c)&&!c.tentacles)
      : owner.lanes.concat(enemy.lanes).filter(key==='EnjoyingTheView' ? isBody : c=>outfit(c)&&!c.tentacles);
    if (simulate) return !!targets.length;
    if (!targets.length) {announceEffect('No eligible cards for '+card.name+'.'); return false;}
    function apply(id) {
      const target = targets.find(c=>c.instance===id);
      if (!target || !owner.hand.includes(card) || !enabled() || match.energy<card.cost) return;
      owner.hand.splice(owner.hand.indexOf(card),1);
      owner.destroyed.push(card);
      match.energy -= card.cost;
      if (key==='BathouseCheck-In') {owner.hand.push(owner.destroyed.splice(owner.destroyed.indexOf(target),1)[0]); Museum.recovered(owner,target,owner.hand);}
      if (key==='Massage') addPermanentAttack(target,1,card.name);
      if (key==='ColdPlunge') target.skipAttackNext=true;
      if (key==='EnjoyingTheView') drawCard(owner);
      const affected = key==='TextileFreeSauna' ? targets : [target];
      const positions=affected.map(c=>{
        const side=enemy.lanes.includes(c)?enemy:owner;
        const lane=side.lanes.indexOf(c);
        return [side,lane<0?1:lane];
      });
      if (key==='TextileFreeSauna') for (const side of [owner,enemy]) {
        side.lanes.slice().forEach((unit,i)=>{if(outfit(unit) && side.lanes[i]===unit) destroyUnit(side,i);});
      }
      render();
      positions.forEach(([side,i])=>ActionPack.flash(side,i,card));
    }
    if (['TextileFreeSauna','EnjoyingTheView'].includes(key)) apply(targets[0].instance);
    else chooseEffect(owner,card.name,card.ability,targets.map(c=>({value:c.instance,label:c.name,detail:c.title||'Body'})),apply);
    return true;
  }
  return {showLoss,buffLabel,buffTheme,buffTarget,actions,enabled,visible,variant,exclusive,isBody,outfit,recovery,label,makeDeck,bodyLane,available,laneOK,attach,detach,transfer,childAvatar,opponentAvatar,action};
})();
