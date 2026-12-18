const HeroCity = (() => {
  const enemy=o=>o===match.player?match.opponent:match.player;
  const hero=c=>c?.title==='Wrestling Hero';
  const trickster=c=>c?.role==='Trickster'||c?.id==='hc-shark';
  const bound=c=>Museum.rooted(c)||!!c?.pin && [match.player,match.opponent].some(o=>o?.lanes.some(u=>u && u.instance===c.pin && u.pin===c.instance));
  const pinned=c=>c?.pinned && bound(c);
  function bonus(c,o){
    if(!['hc-zodiac-jet','hc-zodiac-alex'].includes(c.id))return 0;
    return [...o.hand,...o.lanes,...enemy(o).lanes].filter(x=>c.id==='hc-zodiac-jet'?x?.element==='Ignis':x?.role==='Brawler').length;
  }
  function summon(c,o,e,i,wrestle=true){
    if(['hc-shark','hc-zodiac-jet','hc-zodiac-alex'].includes(c.id)) showCombatCue(c,o,i);
    const search={'hc-academy-alex':'Jet','hc-alex':'Arrest','hc-manuel':'Brody'}[c.id];
    if(search)drawMatching(o,x=>x.name===search,search);
    const partner={'hc-bull':'Alex','hc-monkey':'Jet'}[c.id];
    if(partner && [...o.lanes,...e.lanes].some(x=>x?.name===partner))drawMatching(o,x=>x.id==='avatar-gem','Avatar Gem');
    if(c.id==='hc-raccoon' && e.hand.length){const [taken]=e.hand.splice(Math.floor(Math.random()*e.hand.length),1);o.hand.push(taken);queueDrawAnimation(o,taken);render();announceEffect('Thief Raccoon stole a card.');}
    const reaction=e.hand.find(x=>x.id==='hc-wrestling');
    if(reaction && e.lanes[i] && o.lanes[i]===c && !isEffectProtected(c) && match.active===combatSide(o)
       && wrestle){
      showCombatCue(reaction,e,-1,[combatLane(o,i)]);
      consumeSewerAction(e,reaction);
      battle(c,i,o,{type:'lane',index:i},true);
      if(!match.simulating) render();
    }
  }
  function attack(c,o,i,target,type){
    if(c.id==='hc-jet'){addPermanentAttack(c,1,c.name);showCombatCue(c,o,i);}
    for(const j of adjacentZones(i))if(o.lanes[j]?.id==='hc-brody'){addPermanentAttack(o.lanes[j],1,'Brody');showCombatCue(o.lanes[j],o,j);}
    if(target?.id==='hc-coyote'&&!isEffectProtected(c)){addPermanentAttack(c,-1,'Coyote');showCombatCue(target,enemy(o),enemy(o).lanes.indexOf(target),[combatLane(o,i)]);}
    if(type==='life'){
      if(c.id==='hc-giraffe'){drawCard(o);showCombatCue(c,o,i);}
      if(c.id==='hc-fox'){addPermanentAttack(c,1,c.name);showCombatCue(c,o,i);}
    }
  }
  function destroyed(o,c,i,inBattle,killer){
    if(inBattle && killer){
      if(killer.id==='hc-academy-jet'){drawCard(enemy(o));showCombatCue(killer,enemy(o),enemy(o).lanes.indexOf(killer));}
      if(enemy(o).celebrating && !isEffectProtected(killer))addPermanentAttack(killer,1,"Champion’s Celebration");
    }
    if(c.id==='hc-dog' && enemy(o).lanes[i]){showCombatCue(c,o,i);returnFighterToHand(enemy(o),i);}
    if(hero(c)&&adjacentZones(i).some(j=>o.lanes[j]?.id==='hc-chase')){
      const chase=adjacentZones(i).find(j=>o.lanes[j]?.id==='hc-chase');
      showCombatCue(o.lanes[chase],o,chase,[combatLane(o,i)]);
      returnFighterToHand(o,i);return true;
    }
  }
  function end(o){
    o.celebrating=false;
    if(match.fieldCard?.id==='hc-field')o.lanes.forEach((c,i)=>{
      if(c && !c.attacked && c.enteredCity!==match.turnSerial)destroyUnit(o,i);
    });
  }
  function play(o,a,simulate=false){
    if(a.id.startsWith('mm-'))return Museum.play(o,a,simulate);
    if(a.id.startsWith('fh-'))return FairyHunt.play(o,a,simulate);
    if(match.energy<a.cost||!o.hand.includes(a)||a.stripOnly&&!o.bodyDeck)return false;
    const e=enemy(o), own=o.lanes, foes=e.lanes, options=[];
    const add=(label,run,detail='')=>options.push({label,run,detail,value:options.length});
    const power=(c,s=o)=>effectiveAttack(c,s,{});
    const legal=c=>c&&!isEffectProtected(c);
    switch(a.id){
      case 'hc-field':
        if(match.fieldCard?.id!==a.id)add(a.name,()=>{o.destroyed.splice(o.destroyed.indexOf(a),1);setSharedField(o,a.id,a);playFieldActivationFx(a.id);});
        break;
      case 'hc-champion':
        if(!o.celebrating)add(a.name,()=>o.celebrating=true);
        break;
      case 'hc-rocket':
        if(!match.formationMode && own.filter(hero).length>=2)own.forEach((c,i)=>{
          if(!hero(c)||!canCardAttack(c))return;
          const hit=(index,main)=>add(c.name+' → '+(main?'Main Life':'Life '+(index+1)),()=>battle(c,i,o,{type:'life',index,main},true));
          e.life.middle.forEach((v,j)=>{if(v)hit(j,false);});
          if(allMiddleLifeGone(e)&&e.life.main)hit(i,true);
        });
        break;
      case 'hc-pin':
      case 'hc-arrest':
        own.forEach((c,i)=>{
          const t=foes[i];if(!c||!legal(t))return;
          if(a.id==='hc-arrest' && hero(c))add(c.name+' → '+t.name,()=>addPermanentAttack(t,trickster(t)?-2:-1,a.name));
          if(a.id==='hc-pin' && legal(c)&&!bound(c)&&!bound(t)&&power(c)>power(t,e))add(c.name+' → '+t.name,()=>{
            c.pin=t.instance;c.pinned=false;t.pin=c.instance;t.pinned=true;
          });
        });
        break;
      case 'hc-weight':
      case 'hc-oil':
        for(const b of o.bodyDeck||[]){
          if(!o.hand.some(c=>a.id==='hc-weight'?hero(c)&&c.name===b.name:(Strip.outfit(c)||Strip.isBody(c))&&c.name!==b.name))continue;
          if(own.some(c=>!c)) options.push({label:b.name,detail:'Body',card:b,value:options.length,body:b});
        }
        break;
      case 'hc-wardrobe':
        for(const c of [...foes,...own])if(legal(c)&&Strip.outfit(c)&&c.ability)add(c.name,()=>{c.id='silenced-'+c.instance;c.ability='';},c.title);
        break;
      case 'hc-quarrel':
        for(const x of own.filter(legal))for(const y of own.filter(legal))if(x.name==='Jet'&&y.name==='Alex'){
          for(const [up,down] of [[x,y],[y,x]])add(up.name+' +1 / '+down.name+' −1',()=>{addPermanentAttack(up,1,a.name);addPermanentAttack(down,-1,a.name);});
        }
        break;
      case 'ip-solarium':
        for(const c of own.filter(Strip.isBody))if(legal(c))add(c.name,()=>addPermanentAttack(c,1,a.name));
        break;
      case 'ip-tentacles':
        for(const c of [...foes,...own])if(legal(c)&&c.title==='Island Paradise')add(c.name,()=>{c.tentacles=true;delete c.poisonTurns;delete c.pin;},own.includes(c)?'Ally':'Rival');
        break;
      case 'ts-patchingoutfit':
      case 'wb-tailoring':
        for(const pile of a.id==='wb-tailoring'?[o.destroyed,o.deck]:[o.destroyed]){
          for(const c of pile)if(Strip.outfit(c)&&own.some(b=>Strip.isBody(b)&&b.name===c.name))
            add(c.name,()=>o.hand.push(...pile.splice(pile.indexOf(c),1)),c.title+' • '+(pile===o.deck?'Deck':'Pandemonium'));
        }
        break;
      case 'wb-domination':
        for(const t of e.hand){
          if(!isBattleCard(t)||!canSummonCard(e,t))continue;
          const valid=i=>own[i]&&!foes[i]&&t.attack<power(own[i])&&Strip.laneOK(e,t,i);
          if(own.some((_,i)=>valid(i)))options.push({label:t.name,card:t,detail:'Rival hand',valid,value:options.length});
        }
        break;
      case 'wb-jealousy':
        own.forEach((c,i)=>{
          if(!c||!isFighterCard(c)||!legal(c))return;
          for(const j of adjacentZones(i))if(own[j]&&foes[j]&&power(foes[j],e)>power(own[j]))
            add(c.name+' → '+foes[j].name,()=>battle(c,i,o,{type:'lane',index:j},true));
        });
        break;
    }
    if(simulate||!options.length)return !!options.length;
    const apply=i=>{
      const {card:t,valid,body:b}=options[i];
      if(valid)return chooseSummonSpot(o,t,lane=>{
        if(!e.hand.includes(t)||!consumeSewerAction(o,a))return;
        e.hand.splice(e.hand.indexOf(t),1);
        Strip.attach(e,t,lane);
        t.ready=false;
        addPermanentAttack(t,-1,a.name);
        render();
        triggerOnSummon(t,e,lane);
      },valid,e);
      if(b)return chooseSummonSpot(o,b,lane=>{
        if(!o.bodyDeck.includes(b)||!consumeSewerAction(o,a))return;
        o.bodyDeck.splice(o.bodyDeck.indexOf(b),1);
        own[lane]=b;b.ready=false;b.enteredCity=match.turnSerial;
        if(a.id==='hc-oil')addPermanentAttack(b,1,a.name);
        render();
      });
      if(consumeSewerAction(o,a)){options[i].run();render();}
    };
    if(options.length===1)apply(0);else chooseEffect(o,a.name,a.ability,options,apply);
    return true;
  }
  return {play,summon,attack,destroyed,end,bonus,trickster,bound,pinned};
})();
