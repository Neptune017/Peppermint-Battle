const FairyHunt=(()=>{
  const enemy=o=>o===match.player?match.opponent:match.player;
  const fairy=c=>c?.title==='Fairy', priest=c=>c?.title==='Solar Priest';
  const units=o=>[o,enemy(o)].flatMap(side=>side.lanes.map((card,i)=>({side,card,i}))).filter(x=>x.card);
  const solar=x=>x.card.element==='Solar';
  const valid=x=>!isEffectProtected(x.card);
  const muted=(o,i)=>enemy(o).lanes[i]?.id==='fh-12'&&!enemy(o).lanes[i].tentacles;
  function bonus(c,o){
    if(!c||c.tentacles||muted(o,o.lanes.indexOf(c)))return 0;
    if(c.id==='fh-15')return o.destroyed.filter(fairy).length;
    if(c.id==='fh-20'||c.id==='fh-21')return o.destroyed.filter(x=>x.element===c.element).length;
    return 0;
  }
  function replace(o,c){
    if(!['fh-3','fh-4'].includes(c?.id))return -1;
    return o.lanes.findIndex(x=>priest(x)&&x.name===c.name);
  }
  function attach(o,c,i){
    const old=o.lanes[i];
    if(i===replace(o,c)&&old){
      Strip.transfer(old,c);o.destroyed.push(old);
      o.life.familiars?.forEach(f=>{if(f?.attachedTo===old.instance)f.attachedTo=c.instance});
      addPermanentAttack(c,1,c.name);
    }
    if(o.concealNext){c.concealed=true;o.concealNext=false}
  }
  function summon(c,o,i){
    if(!c.id.startsWith('fh-')||c.tentacles||muted(o,i))return;
    const e=enemy(o),id=c.id;
    showCombatCue(c,o,i);
    if(id==='fh-0')drawMatching(o,x=>x.type==='Action'&&x.element==='Aqua','Aqua Action');
    if(id==='fh-1')drawMatching(o,x=>['Diamond','Topaz'].includes(x.name),'Topaz / Diamond');
    if(id==='fh-5')units(o).filter(x=>fairy(x.card)).forEach(x=>addPermanentAttack(x.card,1,c.name));
    if(id==='fh-6'){
      const j=o.destroyed.findIndex(fairy);
      if(j>=0){const [x]=o.destroyed.splice(j,1);Museum.recovered(o,x,o.hand);o.hand.push(x);queueDrawAnimation(o,x)}
    }
    if(id==='fh-7'||id==='fh-10'){
      const side=id==='fh-7'?e:o;
      const choices=side.lanes.flatMap((x,j)=>x&&(side===e?isFighterCard(x)&&!isEffectProtected(x):adjacentZones(i).includes(j))?[{label:x.name,value:j}]:[]);
      if(choices.length)chooseEffect(o,c.name,c.ability,choices,j=>{const x=side.lanes[j];if(!x)return;if(side===e)addPermanentAttack(x,-1,c.name);else x.hearno=true;render()});
    }
    if(id==='fh-8'&&e.hand.length){
      const x=e.hand[Math.floor(Math.random()*e.hand.length)];
      if(!o.isAI)chooseEffect(o,c.name,c.ability,[{label:x.name,detail:x.ability,card:x,value:0}],()=>{});
    }
    if(id==='fh-11')o.concealNext=true;
    if(id==='fh-16')drawMatching(o,fairy,'Fairy');
    if(['fh-17','fh-18'].includes(id)&&units(o).some(x=>x.card.name===(id==='fh-17'?'Natsuki':'Rebeccah')))drawMatching(o,x=>x.id==='avatar-gem','Avatar Gem');
    if(!match.simulating)render();
  }
  function destroyed(c,o,battle){
    if(!battle&&c.id==='fh-13')drawMatching(o,x=>x.id==='fh-15','Solar Priest Magnus');
    if(fairy(c)&&match.fieldCard?.id==='fh-2'){
      const x=units(match.fieldCard.owner==='opponent'?match.opponent:match.player).find(x=>priest(x.card));
      if(x)addPermanentAttack(x.card,1,'Enchanted Forest Shrine');
    }
  }
  function cain(o,i,check=false){
    const c=o.lanes[i];
    if(c?.id!=='fh-14'||c.abilityUsedTurn===match.turn||muted(o,i)||c.tentacles)return false;
    const targets=units(enemy(o)).filter(x=>fairy(x.card)&&valid(x));
    if(check||!targets.length)return !!targets.length;
    chooseEffect(o,c.name,c.ability,targets.map((x,j)=>({value:j,label:battleSideName(x.side)+' · '+x.card.name})),j=>{
      const t=targets[j];if(o.lanes[i]!==c||t.side.lanes[t.i]!==t.card)return;
      c.abilityUsedTurn=match.turn;
      if(destroyUnit(t.side,t.i))addPermanentAttack(c,1,c.name);
      showCombatCue(c,o,i);render();
    });
    return true;
  }
  function play(o,a,check){
    if(!o.hand.includes(a)||match.energy<a.cost||a.stripOnly&&!o.bodyDeck)return false;
    const all=units(o),fairies=all.filter(x=>fairy(x.card)&&valid(x)),suns=all.filter(solar),opts=[];
    const add=(label,run)=>opts.push({label,run,value:opts.length});
    const boost=x=>addPermanentAttack(x.card,1,a.name);
    const name=x=>battleSideName(x.side)+' · '+x.card.name;
    const put=(c,i)=>{
      if(!o.hand.includes(c)||!Strip.laneOK(o,c,i))return;
      o.hand.splice(o.hand.indexOf(c),1);c.ready=false;Strip.attach(o,c,i);triggerOnSummon(c,o,i);
    };
    switch(a.id){
      case 'fh-2':if(match.fieldCard?.id!==a.id)add(a.name,()=>{o.destroyed.splice(o.destroyed.indexOf(a),1);setSharedField(o,a.id,a);playFieldActivationFx(a.id)});break;
      case 'fh-22':case 'fh-28':
        if(a.id==='fh-22'&&![...o.hand,...o.lanes].some(priest))break;
        for(const f of fairies)for(const s of suns)if(f.card!==s.card&&(a.id!=='fh-28'||Strip.outfit(f.card)&&f.side.bodyDeck&&(!o.isAI||f.side!==o&&s.side===o)))
          add(name(f)+' → '+name(s),()=>{if(destroyUnit(f.side,f.i))boost(s)});
        break;
      case 'fh-23':
        if(fairies.length)add(a.name,()=>{
          const empty=[];
          for(const f of fairies)if(destroyUnit(f.side,f.i)&&f.side===o&&!o.lanes[f.i])empty.push(f.i);
          const next=()=>{if(!empty.length)return;const i=empty.shift();
            const pool=o.hand.filter(c=>(priest(c)||c.title==='Angel Pawn')&&Strip.laneOK(o,c,i));
            if(!pool.length)return next();
            chooseEffect(o,a.name,a.ability,pool.map((c,j)=>({label:c.name,value:j})),j=>{put(pool[j],i);render();next()});
          };next();
        });break;
      case 'fh-24':
        for(const x of suns.filter(valid))for(const c of o.hand.filter(fairy)){
          if(!o.lanes.some((u,j)=>Strip.laneOK(o,c,j)||x.side===o&&j===x.i&&Strip.available(o,c,u)))continue;
          add(name(x)+' → '+c.name,()=>{returnFighterToHand(x.side,x.i);chooseSummonSpot(o,c,i=>{put(c,i);render()},i=>Strip.laneOK(o,c,i))});
        }break;
      case 'fh-25':if(o.lanes.some(fairy))for(const x of all.filter(x=>x.side===o&&priest(x.card)))add(name(x),()=>boost(x));break;
      case 'fh-26':for(const x of all.filter(x=>fairy(x.card)))add(name(x),()=>addPermanentAttack(x.card,all.filter(t=>fairy(t.card)).length,a.name));break;
      case 'fh-27':for(const c of o.deck.filter(fairy))add(c.name,()=>{o.destroyed.push(o.deck.splice(o.deck.indexOf(c),1)[0]);drawCard(o)});break;
    }
    if(check||!opts.length)return !!opts.length;
    const use=j=>{if(consumeSewerAction(o,a)){showCombatCue(a,o,-1);opts[j].run();render()}};
    if(opts.length===1)use(0);else chooseEffect(o,a.name,a.ability,opts,use);
    return true;
  }
  return {play,replace,attach,summon,bonus,destroyed,cain,muted};
})();

stripAssets.body.Cain='cain-sharp';
stripAssets.loss.Cain='cain-sharp';
document.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-featured-deck]');
  if(!button)return;
  event.stopImmediatePropagation();
  if(!window.requirePeppermintSignIn())return;
  document.getElementById('main-menu-dialog').close();
  window.peppermintCollection.openBoosterDisplay(button.dataset.featuredDeck);
  document.getElementById('booster-dialog').addEventListener('close',()=>{
    const menu=document.getElementById('main-menu-dialog');
    if(!document.querySelector('dialog[open]'))menu.showModal();
  },{once:true});
},true);
