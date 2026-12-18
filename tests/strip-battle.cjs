// Run with node tests/strip-battle.cjs. Exercise browser scripts with a minimal DOM.
process.chdir(require('node:path').resolve(__dirname, '..'));
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const element=()=>new Proxy({style:{setProperty(){}},dataset:{},children:[],value:'',classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll:()=>[],querySelector:()=>null,getBoundingClientRect:()=>({width:100,height:100}),getAttribute:()=>null},{get(t,k){return k in t?t[k]:()=>{}}});
const ids={};
const env={assert,NodeFilter:{},MutationObserver:class{observe(){}},console,document:Object.assign(element(),{createTreeWalker:()=>({nextNode(){}}),body:element(),documentElement:element(),createElement:element,getElementById:id=>ids[id]??=element()}),performance,crypto,location:{search:'',href:'http://localhost'},navigator:{userAgent:''},URL,URLSearchParams,localStorage:{getItem(){return null},setItem(){}},addEventListener(){},dispatchEvent(){},requestAnimationFrame(){},cancelAnimationFrame(){},Image:class{},Audio:class{},CustomEvent:class{},setTimeout(){},setInterval(){},clearTimeout(){},clearInterval(){},matchMedia:()=>({matches:false,addEventListener(){}})};
env.window=env;
vm.createContext(env);
for (const name of ['strip-assets','action-pack','strip-battle','museum-cards','museum','fairy-cards','fairy','hero-cards','hero-city','game','strip-ui','boosters']) {
 let src=fs.readFileSync(name+'.js','utf8');
 if(name==='boosters')src=src.replace('  function collectionCards()', '  window.testCollection={drawOne,isUnlocked,collectionCards,visiblePack,normalizeSave,load(save){profileId="test";player=save;}}; function collectionCards()');
 vm.runInContext(src,env,{filename:name+'.js'});
}
vm.runInContext(`
const catalog=allCardCatalog();
const get=id=>cloneCard(catalog.find(c=>c.id===id));
const pack=()=>testCollection.visiblePack('island-paradise').filter(Strip.exclusive);
assert.equal(pack().length,0);
beginMatch({strip:true,stripAccount:'test'},null);
assert.equal(match.player,null);
assert.equal(Strip.label('Fighter or Creature from your destroyed zone',true),'Body or Creature from your destroyed zone');
assert.equal(Strip.label('Fighters',true),'Outfits');
window.peppermintCurrentUser={id:'test',cardGender:'female'};
assert.equal(pack().length,0);
window.peppermintCurrentUser.stripAllowed=true;
assert.equal(pack().length,2);
assert.equal(Strip.variant(Strip.actions[0]).gender,'female');
for(const id of ['academy','wild-west','island-paradise','living-toy','winter-ball','valhalla','toxic-sewer','fun']){
 const p=newPlayer(true,id,null,true,false,true);
 const cards=[...p.hand,...p.deck,...p.life.middle,p.life.main];
 assert.equal(p.bodyDeck.length,new Set(cards.filter(Strip.outfit).map(c=>c.name)).size);
 assert.ok(['Aemi','Zoya','Lynda','Medusa','Natsuki','Sabrina','Clary','Rebeccah','Wendy','Maman Elyza','Lorette','Esmeralda'].includes(p.avatar.name));
 assert.ok(!cards.some(c=>c.gender==='male'));
 const normal=newPlayer(true,id,null,true);
 assert.ok(![...normal.hand,...normal.deck,...normal.life.middle,normal.life.main].some(Strip.exclusive));
}
window.peppermintCurrentUser.cardGender='both';
assert.equal(pack().length,2);
const [a,b]=Strip.actions.map(c=>c.id);
const save=testCollection.normalizeSave({version:3,cards:{[a]:3,[b]:3},deckSlots:[{name:'Test',id:'test',cards:[a,b,a,b]}]});
assert.deepEqual(save.deckSlots.find(s=>s.id==='test').cards,[a,b,a]);
save.deckSlots[0].cards=Array(20).fill('dharma');
testCollection.load(save);
const slotId=save.deckSlots[0].id;
assert.ok(window.peppermintCollection.battleDeck(slotId,false));
save.deckSlots[0].cards[0]=a;
assert.equal(window.peppermintCollection.battleDeck(slotId,false),null);
assert.ok(window.peppermintCollection.battleDeck(slotId,true));
window.peppermintCurrentUser.stripAllowed=false;
assert.equal(window.peppermintCollection.battleDeck(slotId,true),null);
window.peppermintCurrentUser.stripAllowed=true;
match.strip=true;
const p=match.player=newPlayer(false,'academy',null,false,false,true);
match.opponent=newPlayer(true,'wild-west',null,true,false,true);
const body=p.bodyDeck.find(c=>c.name==='Dharma');
assert.equal(body.attack,1);assert.equal(body.cost,0);assert.equal(body.title,'');
assert.equal(body.role,get('dharma').role);
render=animateCardShatter=logBattleEvent=announceEffect=playSpecialFx=()=>{};
animateSummon=()=>({then(){}});
match.energy=20;
const outfit=get('dharma'),second=get('dharma');
p.hand=[outfit,second];playCard(outfit.instance,1);
assert.equal(p.lanes[1],outfit);
assert.equal(Strip.available(p,second),false);
destroyUnit(p,1,true);
assert.equal(p.lanes[1],body);
assert.equal(playCost(p,second),4);
assert.ok(cardMarkup(second).includes('card-cost">4'));
playCard(second.instance,0);assert.equal(p.lanes[0],null);
playCard(second.instance,1);assert.equal(match.energy,11);
destroyUnit(p,1,true);assert.equal(p.lanes[1],body);
destroyUnit(p,1,true);assert.equal(p.lanes[1],null);
assert.ok(p.destroyed.includes(body));assert.ok(!canSummonCard(p,second));
const creature=cloneCard(catalog.find(c=>c.type==='Creature'));
p.destroyed.push(creature);
assert.deepEqual(p.destroyed.filter(c=>Strip.recovery(p,c)),[body,creature]);
assert.ok(Strip.recovery({bodyDeck:null},outfit));
const cooking=get('cooking');p.hand=[cooking];
chooseEffect=(owner,title,copy,choices,cb)=>{assert.deepEqual(choices.map(c=>c.value),[body.instance,creature.instance]);cb(body.instance)};
resolveUseCooking(p,cooking.instance);assert.ok(p.hand.includes(body));
playCard(body.instance,0);assert.equal(p.lanes[0],body);
destroyUnit(p,0,true);
p.destroyed=[outfit,body,creature];
p.lanes[1]=second;
resolveTriggerOnSummon(second,p,1);
resolveDharmaRevives(p);
assert.equal(p.lanes[0],null);
assert.ok(pendingSpot);
finishSummonSpot(1);assert.ok(pendingSpot);
finishSummonSpot(2);assert.equal(p.lanes[2],body);
const ai=match.opponent;
match.energy=20;
ai.hand=[cloneCard(Strip.actions.find(c=>c.pair==='TextileFreeSauna'))];
p.lanes=[body,null,null];
const enemy=cloneCard(catalog.find(c=>Strip.outfit(c)&&ai.bodyDeck.some(b=>b.name===c.name)));
ai.lanes=[enemy,null,null];
assert.ok(Strip.action(ai,ai.hand[0]));
assert.ok(Strip.isBody(ai.lanes[0]));
assert.equal(match.energy,15);
assert.ok(resultCharacterPath(get('ww-wade'),'loss').includes('strip/loss/wade'));
match.strip=false;
assert.ok(!resultCharacterPath(get('ww-wade'),'loss').includes('strip/loss'));
assert.equal(Strip.actions.filter(Strip.visible).length,10);
window.peppermintCurrentUser.cardGender='male';
assert.equal(Strip.actions.filter(Strip.visible).length,5);
assert.equal(Strip.variant(Strip.actions[1]).gender,'male');
match.strip=true;
const kids=['Kage','Lynda','Den','Fritz'].map(name=>catalog.find(c=>c.name===name && Strip.outfit(c)));
for(const kid of kids){
  assert.ok(Strip.childAvatar(kid));
  assert.ok(!resultCharacterPath(kid,'loss').includes('strip/loss'));
}
for(const gender of ['male','female','both']){
  window.peppermintCurrentUser.cardGender=gender;
  assert.ok(!Strip.childAvatar(Strip.opponentAvatar(kids.map(card=>({card}))).card));
}
const rick=get('ww-rick'),gem=get('avatar-gem'),guardian=get('zodiac-guardian-rick');
const [rickBody]=Strip.makeDeck([rick],catalog);
assert.ok(resultCharacterPath(rick,'loss').endsWith('/rick.webp'));
p.lanes=[rickBody,null,null];
p.hand=[gem];p.destroyed=[];p.transformationDeck=[guardian];
chooseEffect=(owner,title,copy,choices,cb)=>cb(choices[0].value);
resolveUseAvatarGem(p,gem.instance);
assert.equal(p.lanes[0],guardian);
assert.equal(guardian.underBody,rickBody);
assert.deepEqual(p.destroyed,[gem]);
destroyUnit(p,0,true);
assert.equal(p.lanes[0],rickBody);
assert.deepEqual(p.destroyed,[gem,guardian]);
window.peppermintCombatEffects=true;
match.energy=25;
for(const target of [rickBody,second]){
  p.lanes=[target,null,null];
  const pain=get('ip-no-pain-no-gain');
  p.hand=[pain,get('cooking')];
  const before=target.attackBonus||0;
  resolveActivateAction(p,pain.instance);
  assert.equal(target.attackBonus,before+1);
  const massage=cloneCard(Strip.actions.find(c=>c.pair==='Massage'));
  p.hand=[massage];
  Strip.action(p,massage);
  assert.equal(target.attackBonus,before+2);
}
assert.ok(Strip.buffTheme(rickBody,'Wild West'));
p.lanes=[rickBody,second,null];
const wedding=get('wb-wedding-proposal');
p.hand=[wedding];
resolveActivateAction(p,wedding.instance);
assert.equal(rickBody.attackBonus,3);
assert.equal(second.attackBonus,3);
for(const card of catalog.filter(Strip.outfit)){
  assert.ok(stripAssets.body[card.name],card.name);
  if(!Strip.childAvatar(card)) assert.ok(stripAssets.loss[card.name],card.name);
}
console.log('Strip Battle tests passed');
`,env);

// Strip Battle avatar and transformation regressions are exercised below.
vm.runInContext(`
{
 const account=window.peppermintCurrentUser;
 const pool=()=>testCollection.visiblePack('action-pack');
 assert.ok(testCollection.isUnlocked('action-pack'));
 account.stripAllowed=false;
 assert.equal(pool().length,22);
 for(let i=0;i<30;i++)assert.ok(!testCollection.drawOne('action-pack',i===0).card.stripOnly);
 account.stripAllowed=true;
 for(const gender of ['male','female','both']){
   account.cardGender=gender;
   assert.equal(pool().length,gender==='both'?35:30);
   assert.equal(new Set(pool().map(c=>c.name)).size,30);
 }
 const player=match.player,enemy=match.opponent;
 player.isAI=true; enemy.isAI=true;
 match.formationMode=false;match.active='player';match.tutorialMode=false;
 queueDrawAnimation=()=>{};
 for(const template of pool()){
   const action=cloneCard(template), key=action.actionKey;
   const unit=get('dharma');
   const target=get('dharma');
   const pet={...get('runny'),type:'Creature',element:unit.element};
   const bare=Strip.makeDeck([unit],catalog)[0];
   for(const side of [player,enemy]){
     side.hand=[];side.deck=[];side.destroyed=[];side.transformationDeck=[];
     side.life={middle:[null,null,null],familiars:[null,null,null],main:null};
     side.lanes=[null,null,null];side.bodyDeck=Strip.makeDeck([unit],catalog);
   }
   match.energy=10;match.eventActor=player;
   player.hand=[action];enemy.lanes[0]=target;
   if(action.name.endsWith(' Lesson')){
     unit[action.cost===2?'role':'element']=action.name.split(' ')[0];
     player.lanes[0]=unit;
   }
   if(key==='Instruction')player.lanes=[unit,{...get('dharma'),attack:12},null];
   if(key==='Contract'){player.lanes[0]=unit;player.hand.push(pet);}
   if(key==='SomethingYouNeed'){
     player.life.middle[1]=pet;match.formationMode=true;
     assert.equal(ActionPack.play(player,action),false);
     match.formationMode=false;
   }
   if(key==='Overcrowded')enemy.lanes=[target,get('dharma'),get('dharma')];
   if(key==='Initiation')player.lanes=[unit,pet,null];
   if(key==='DoctorsInspection'){enemy.hand=[target];enemy.lanes[0]=null;}
   if(key==='StolenClothes'){enemy.lanes[0]=bare;enemy.deck=[target];enemy.hand=[unit];enemy.transformationDeck=[{...unit,type:'Transformation'}];}
   if(key==='BodyPainting')player.lanes[0]=bare;
   if(key==='AccessDenied'){
     match.active='opponent';assert.ok(ActionPack.react(enemy,target,0));match.active='player';
     assert.ok(enemy.hand.includes(target));continue;
   }
   resolveActivateAction(player,action.instance);
   assert.equal(match.energy,10-action.cost,key);
   assert.ok(!player.hand.includes(action),key);
   if(action.name.endsWith(' Lesson'))assert.equal(unit.attackBonus,action.cost===2?2:1,key);
   if(key==='Contract')assert.equal(familiarAtLane(player,0),pet);
   if(key==='Instruction')assert.equal(unit.attackBonus,2);
   if(key==='SomethingYouNeed'){assert.equal(enemy.life.middle[1],pet);assert.equal(target.attackBonus,-2);}
   if(key==='Overcrowded')assert.equal(target.attackBonus,-2);
   if(key==='Decoy'){
     assert.ok(canTargetLane(target,2,player,0));assert.ok(!canTargetLane(target,2,player,2));
     ActionPack.expire(player);assert.equal(player.lanes[0],null);assert.equal(action.type,'Action');
   }
   if(key==='DoctorsInspection')assert.ok(Strip.isBody(enemy.hand[0]));
   if(key==='StolenClothes')assert.equal(enemy.destroyed.length,3);
   if(key==='WardrobeMalfunction')assert.equal(target.ability,'');
   if(key==='BodyPainting')assert.equal(bare.ability,target.ability);
   if(key==='ArtClass')assert.ok(Strip.isBody(player.lanes[0]));
   if(['ArtClass','SpinTheBottle','Initiation','BareItAll'].includes(key))assert.ok(Strip.isBody(enemy.lanes[0]),key);
   if(key==='Initiation')assert.equal(effectiveAttack(enemy.lanes[0],enemy),0);
   if(key==='BareItAll')assert.ok(enemy.lanes[0].attackBonus>0);
 }
 console.log('Action Pack tests passed');
 window.peppermintCurrentUser={id:'test',cardGender:'both',stripAllowed:true};
 window.peppermintCombatEffects=null;
 assert.ok(testCollection.visiblePack('action-pack').every(c=>c.rarity==='Rare'));
 assert.ok(testCollection.collectionCards().filter(c=>c.cost===4 && (c.type||'Fighter')==='Fighter').every(c=>c.rarity==='Super Rare'));
 assert.equal(heroDeck.filter(c=>c.id==='avatar-gem').length,1);
 assert.equal(heroDeck.find(c=>c.id==='hc-brody').role,'Brawler');
 assert.equal(heroLibrary.length,27);
 assert.equal(testCollection.visiblePack('hero-city').length,27);
 for(let i=0;i<100;i++){
   const p=newPlayer(true,'hero-city',null,true,false,i%2===0);
   assert.ok(p.hand.some(c=>c.id===p.avatar.id));
   assert.equal(p.transformationDeck.length,2);
   assert.equal([...p.hand,...p.deck,...p.life.middle,p.life.main].filter(c=>c.id==='hc-dog').length,2);
 }
 const city=match.player=newPlayer(false,'hero-city'),other=match.opponent=newPlayer(true,'hero-city');
 city.lanes=[get('hc-jet'),get('hc-brody'),null];other.lanes=[get('hc-shark'),null,null];
 match.energy=6;city.hand=[get('hc-arrest')];
 assert.ok(HeroCity.play(city,city.hand[0]));
 assert.equal(other.lanes[0].attackBonus,-2);
 HeroCity.attack(city.lanes[0],city,0,null,'lane');
 assert.equal(city.lanes[1].attackBonus,1);
 assert.equal(city.lanes[0].attackBonus,1);
 
 match.strip=true;
 for(const n of ['jet','brody','chase','coyote','manuel','alex']){
   const file=resultCharacterPath(get('hc-'+n),'loss').split('?')[0];
   assert.equal(file,'assets/strip/loss/'+(['manuel','alex'].includes(n)?'hc-':'')+n+'.webp');
   assert.ok(resultCharacterPath(get('hc-'+n),'victory').startsWith('assets/result-characters/'));
 }
 window.peppermintCurrentUser.stripLoss=false;
 assert.equal(Strip.enabled(),true);
 assert.ok(resultCharacterPath(get('hc-alex'),'loss').startsWith('assets/result-characters/'));
 window.peppermintCurrentUser.stripLoss=true;
 window.peppermintCurrentUser.stripAllowed=false;
 assert.equal(Strip.showLoss(),false);
 window.peppermintCurrentUser.stripAllowed=true;
 match.strip=false;match.energy=20;match.turnSerial=2;
 other.lanes[0].ready=true;city.hand=[get('hc-pin')];
 assert.ok(HeroCity.play(city,city.hand[0]));
 assert.equal(canCardAttack(other.lanes[0]),false);
 city.lanes[0]=null;
 assert.ok(canCardAttack(other.lanes[0]));
 city.lanes=[get('hc-jet'),get('hc-brody'),get('hc-chase')];
 city.lanes[0].enteredCity=2;city.lanes[2].attacked=true;
 match.fieldCard={id:'hc-field'};
 HeroCity.end(city);
 assert.equal(city.lanes[0].id,'hc-jet');
 assert.equal(city.lanes[1],null);
 assert.ok(city.hand.some(c=>c.id==='hc-brody'));
 assert.equal(city.lanes[2].id,'hc-chase');
 match.fieldCard=null;
 city.isAI=true;city.bodyDeck=Strip.makeDeck(heroLibrary,allCardCatalog());
 city.lanes=[null,null,null];
 city.hand=[get('hc-weight'),get('hc-alex')];
 assert.ok(HeroCity.play(city,city.hand[0]));
 assert.equal(city.lanes[0].type,'Body');
 assert.equal(city.lanes[0].name,'Alex');
 city.hand=[get('ip-solarium')];
 assert.ok(HeroCity.play(city,city.hand[0]));
 assert.equal(city.lanes[0].attackBonus,1);
 city.destroyed.push(get('hc-alex'));city.hand=[get('ts-patchingoutfit')];
 assert.ok(HeroCity.play(city,city.hand[0]));
 assert.equal(city.hand[0].id,'hc-alex');
 city.hand=[];other.hand=[get('hc-champion')];city.lanes=[get('hc-raccoon'),null,null];
 HeroCity.summon(city.lanes[0],city,other,0);
 assert.equal(city.hand[0].id,'hc-champion');assert.equal(other.hand.length,0);
 city.celebrating=true;match.formationMode=false;match.simulating=true;match.feed=[];
 other.lanes=[null,null,null];other.life.middle[0]=get('hc-jet');
 battle(city.lanes[0],0,city,{type:'life',index:0},true);
 assert.equal(city.lanes[0].attackBonus,1);
 console.log('Hero City tests passed');
}
`,env);

vm.runInContext(`
{
 const mm=i=>cloneCard(museumCards[i]);
 assert.equal(testCollection.visiblePack('museum').length,25);
 for(const gender of ['male','female','both']){
   window.peppermintCurrentUser={id:'test',cardGender:gender,stripAllowed:true};
   for(let i=0;i<20;i++){
     const side=newPlayer(true,'museum',null,true,false,true);
     assert.ok(side.avatar.id.startsWith('mm-'));
     assert.ok(!Strip.childAvatar(side.avatar));
     assert.ok(side.hand.some(x=>x.id===(rivalZodiacFighters[side.avatar.id]||side.avatar.id)));
   }
 }
 const o=newPlayer(true,'museum'),e=newPlayer(true,'fairy-hunt');
 Object.assign(match,{player:o,opponent:e,simulating:true,strip:false,formationMode:false,over:false,energy:10,turnSerial:4,turn:2,active:'player',fieldCard:null});
 o.lanes=[mm(15),mm(20),null];o.destroyed=[mm(16),mm(17)];o.hand=[mm(3)];
 assert.ok(Museum.play(o,o.hand[0],false));
 assert.equal(o.lanes[0].attackBonus,2);
 assert.equal(o.lanes[1].attackBonus,2);
 o.lanes=[mm(17),mm(11),mm(15)];
 destroyUnit(o,2,true);
 assert.equal(o.lanes[1],null);
 assert.equal(o.lanes[2].id,'mm-15');
 assert.equal(o.lanes[0].attackBonus,1);
 o.hand=[mm(24)];assert.ok(Museum.play(o,o.hand[0],false));
 Museum.ai(o);assert.equal(o.hand[0].id,'mm-11');
 assert.ok(!Museum.activate(o,match.fieldCard.card,true));
 console.log('Museum tests passed');
}
`,env);
