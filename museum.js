const Museum=(()=>{
  for(const [name,file] of [['Esmeralda','esmeralda'],['Löwen','lowen']]){
    stripAssets.body[name]=file;
    stripAssets.loss[name]=file;
  }
  const museum=c=>c?.title==='Museum';
  const creature=c=>museum(c)&&c.type==='Creature';
  const manual=c=>c?.id==='mm-16'||c?.id==='mm-21';
  const rooted=c=>!!c&&(!!c.statue||c.stoneUntil>=match.turnSerial);
  const foe=o=>o===match.player?match.opponent:match.player;
  const bonus=(c,o)=>c&&!c.tentacles&&['mm-0','mm-1'].includes(c.id)?o.destroyed.filter(x=>x.element===c.element).length:0;
  function pick(o,a,list,fn,optional=false){
    if(!list.length)return;
    const run=i=>{if(list[i])fn(list[i]);render()};
    if(o.isAI||list.length===1&&!optional)return run(0);
    const opts=list.map((card,value)=>({card,value,label:[card.title,card.name].filter(Boolean).join(' '),detail:card.ability}));
    if(optional)opts.push({label:'Finish',value:-1});
    chooseEffect(o,a.name,a.ability,opts,run);
  }
  function recovered(o,c,dest){
    for(const u of o.lanes){
      if(!u||u.tentacles||u===c)continue;
      if(u.id==='mm-15')addPermanentAttack(u,1,u.name);
      if(u.id==='mm-20'&&museum(c)&&isFighterCard(c)&&dest!==o.deck&&u.memoryTurn!==match.turnSerial){
        u.memoryTurn=match.turnSerial;addPermanentAttack(u,2,u.name)
      }
    }
  }
  function take(o,c,dest){
    const i=o.destroyed.indexOf(c);if(i<0)return false;
    o.destroyed.splice(i,1);dest.push(c);recovered(o,c,dest);
    if(dest===o.hand)queueDrawAnimation(o,c);
    return true;
  }
  const free=(o,c)=>o.lanes.some((u,i)=>Strip.laneOK(o,c,i));
  function revive(o,c,source,next){
    chooseSummonSpot(o,c,i=>{
      if(!Strip.laneOK(o,c,i)||!o.destroyed.includes(c))return;
      o.destroyed.splice(o.destroyed.indexOf(c),1);
      recovered(o,c,o.lanes);
      Object.assign(c,{ready:source.id==='mm-4',attacked:false,attacksThisTurn:0,statue:source.id==='mm-23'});
      if(c.statue)addPermanentAttack(c,1,source.name);
      if(c.id==='mm-8')addPermanentAttack(c,2,c.name);
      Strip.attach(o,c,i);triggerOnSummon(c,o,i);render();next?.()
    },i=>Strip.laneOK(o,c,i));
  }
  function summon(c,o,i){
    if(!c.id.startsWith('mm-')||c.tentacles)return;
    const grave=o.destroyed;
    const has=name=>[o,foe(o)].some(s=>s.lanes.some(x=>x?.name===name));
    switch(c.id){
      case 'mm-2':return pick(o,c,grave.filter(x=>['Lynda','Rick'].includes(x.name)),x=>take(o,x,o.hand));
      case 'mm-7':if(o.deck.length)grave.push(o.deck.shift());break;
      case 'mm-9':return pick(o,c,grave.filter(creature),x=>{if(take(o,x,o.deck))drawCard(o)});
      case 'mm-10':return pick(o,c,o.hand.filter(creature),x=>{grave.push(o.hand.splice(o.hand.indexOf(x),1)[0]);addPermanentAttack(c,1,c.name)},true);
      case 'mm-13':case 'mm-14':if(has(c.id==='mm-13'?'Esmeralda':'Lynda'))drawMatching(o,x=>x.id==='avatar-gem','Avatar Gem');break;
      case 'mm-18':{
        const es=x=>x.name==='Esmeralda'&&isFighterCard(x);
        if(!grave.some(es))drawMatching(o,es,'Esmeralda');
        else pick(o,c,grave.filter(x=>es(x)&&free(o,x)),x=>revive(o,x,c));break
      }
      default:return
    }
    showCombatCue(c,o,i)
  }
  function activate(o,c,check=false){
    if(!c||c.tentacles||c.memoryUse===match.turnSerial)return false;
    const wade=c.id==='mm-21',field=c.id==='mm-24';
    const list=wade?o.deck.filter(museum):o.destroyed.filter(creature);
    if(!list.length||check)return !!list.length;
    pick(o,c,list,x=>{
      if(c.memoryUse===match.turnSerial)return;
      c.memoryUse=match.turnSerial;
      if(wade)o.destroyed.push(o.deck.splice(o.deck.indexOf(x),1)[0]);
      else take(o,x,field?o.hand:o.deck);
      if(!field)addPermanentAttack(c,1,c.name);
      showCombatCue(c,o,o.lanes.indexOf(c))
    });return true
  }
  function fieldFor(o){
    const f=match.fieldCard;
    return f?.id==='mm-24'&&f.owner===combatSide(o)?f.card:null
  }
  function fieldButton(zone){
    const o=match.player,c=fieldFor(o);
    if(!c||match.active!=='player'||match.over||match.spectating||!activate(o,c,true))return;
    const b=document.createElement('button');b.textContent=localStorage.getItem('peppermint-battle-language')==='hu'?'Visszavétel':'Recover';
    b.className='museum-recover';b.onclick=e=>{e.stopPropagation();if(!match.attackResolving&&fieldFor(o)===c)activate(o,c)};
    zone.append(b)
  }
  function ai(o){
    for(const c of o.lanes)if(manual(c))activate(o,c);
    activate(o,fieldFor(o))
  }
  function play(o,a,check){
    if(!o.hand.includes(a)||match.energy<a.cost)return false;
    const e=foe(o),grave=o.destroyed;
    const shooter=x=>creature(x)&&x.role==='Shooter'&&free(o,x);
    const filters={'mm-3':museum,'mm-4':shooter,'mm-6':museum,'mm-12':x=>x.type==='Action'&&displayedCardType(x)!=='Field','mm-23':x=>creature(x)&&free(o,x)};
    const targets=e.lanes.filter(c=>c&&!isEffectProtected(c)&&!rooted(c));
    const valid=filters[a.id]?grave.some(filters[a.id]):a.id==='mm-24'?match.fieldCard?.id!==a.id||!fieldFor(o):a.id==='mm-22'?targets.length>0:a.id==='mm-5'&&[e,o].some(s=>s.lanes.some(c=>c&&!isEffectProtected(c)&&(isFighterCard(c)||c.type==='Creature'||c.type==='Transformation')));
    if(check||!valid)return !!valid;
    if(a.id==='mm-24'){
      o.hand.splice(o.hand.indexOf(a),1);match.energy-=a.cost;setSharedField(o,a.id,a);playFieldActivationFx(a.id);render();return true
    }
    if(!consumeSewerAction(o,a))return false;
    showCombatCue(a,o,-1);
    const twice=second=>pick(o,a,grave.filter(filters[a.id]),x=>{
      const again=()=>{if(!second)twice(true)};
      if(a.id==='mm-4')revive(o,x,a,again);
      else if(take(o,x,o.hand))again()
    },second);
    switch(a.id){
      case 'mm-3':case 'mm-4':twice(false);break;
      case 'mm-5':for(const s of [e,o])s.lanes.slice().forEach((c,i)=>{
        if(!c||s.lanes[i]!==c||isEffectProtected(c))return;
        if(c.type==='Creature')destroyUnit(s,i);
        else if(isFighterCard(c)||c.type==='Transformation')returnFighterToHand(s,i)
      });break;
      case 'mm-6':pick(o,a,grave.filter(museum),x=>{if(take(o,x,o.deck)){drawCard(o);drawCard(o)}});break;
      case 'mm-12':pick(o,a,grave.filter(x=>x!==a&&filters[a.id](x)),x=>take(o,x,o.hand));break;
      case 'mm-22':pick(o,a,targets,x=>{x.skipAttackNext=true;x.stoneUntil=match.turnSerial+1});break;
      case 'mm-23':pick(o,a,grave.filter(filters[a.id]),x=>revive(o,x,a));break;
    }
    render();return true
  }
  const replacing=new WeakSet();
  function protect(o,i,battle,by){
    if(replacing.has(o))return false;
    const c=o.lanes[i];
    let j=battle&&museum(c)&&isFighterCard(c)?adjacentZones(i).find(k=>o.lanes[k]?.id==='mm-11'&&!o.lanes[k].tentacles):undefined;
    if(j===undefined&&['Lynda','Esmeralda'].includes(c.name)){
      const a=o.hand.find(x=>x.id==='mm-19');
      if(!a)return false;
      j=o.lanes.findIndex((x,k)=>k!==i&&museum(x)&&!isEffectProtected(x));
      if(j<0)return false;
      o.destroyed.push(o.hand.splice(o.hand.indexOf(a),1)[0]);showCombatCue(a,o,i)
    }
    if(j===undefined)return false;
    replacing.add(o);
    try{if(o.lanes[j].id==='mm-11')showCombatCue(o.lanes[j],o,j);return !!destroyUnit(o,j,battle,by)}
    finally{replacing.delete(o)}
  }
  function destroyed(o,c,battle){
    delete c.statue;delete c.stoneUntil;
    if(battle&&creature(c))for(const u of o.lanes)if(u?.id==='mm-17'&&!u.tentacles)addPermanentAttack(u,1,u.name)
  }
  return {manual,bonus,rooted,play,activate,fieldButton,ai,summon,protect,destroyed,recovered}
})();

