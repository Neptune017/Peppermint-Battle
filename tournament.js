(()=>{
const el=id=>document.getElementById(id), delay=ms=>new Promise(r=>setTimeout(r,ms));
window.tearFoil=()=>{
 try{
 const ctx=soundContext??=new AudioContext(),src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
 const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.46),ctx.sampleRate),data=buffer.getChannelData(0);
 let grit=1;
 for(let i=0;i<data.length;i++){
   if(i%311===0)grit=Math.random()**2;
   const t=i/data.length;
   data[i]=(Math.random()*2-1)*(.12+grit)*Math.sin(Math.PI*t)**.55;
 }
 src.buffer=buffer; f.type='highpass'; f.frequency.value=1700;g.gain.value=.45;
 src.connect(f).connect(g).connect(ctx.destination);src.start();
 }catch{}
};
let drawAt=0;
window.drawSwish=()=>{
 try{
 const ctx=soundContext??=new AudioContext(), t=Math.max(ctx.currentTime,drawAt);
 drawAt=t+.14;
 const buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.125),ctx.sampleRate), data=buf.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 src.buffer=buf; filter.type='bandpass';filter.frequency.setValueAtTime(4600,t);filter.frequency.exponentialRampToValueAtTime(850,t+.12);
 [[0,0],[.03,.22],[.085,.025],[.09,.38],[.123,0]].forEach(([dt,v])=>gain.gain.linearRampToValueAtTime(v,t+dt));
 src.connect(filter).connect(gain).connect(ctx.destination);src.start(t);
 }catch{}
};
function modal(cls){
 const d=document.createElement('dialog');d.className=cls;
 document.body.append(d);d.oncancel=e=>e.preventDefault();return d;
}
async function announce(card,prompt){
 const d=modal('cup-action');
 d.innerHTML=`<small>${prompt?'YOUR RESPONSE':'RIVAL ACTION'}</small><img src="${card.art}" alt=""><h2>${escapeHTML(card.name)}</h2><p>${escapeHTML(prompt||card.ability)}</p>`+(prompt?'<button>Activate</button> <button>Pass</button>':'');
 d.showModal();
 const yes=prompt?await new Promise(r=>d.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>r(!i))):await delay(1250);
 d.close();d.remove();return prompt?yes:true;
}
async function wrestlingPrompt(action,attacker,owner,defender,i){
 if(defender.isAI)return announce(action);
 const target=defender.lanes[i];
 const attack=attackBreakdown(attacker,owner,{attacking:true,targetIndex:i});
 const defense=attackBreakdown(target,defender,{defending:true,targetIndex:i});
 // Include the two attack triggers without committing either effect on Pass.
 function preview(amount,source){
   attack.change+=amount;
   attack.total=Math.max(0,attacker.attack+attack.change);
   attack.modifiers.push({amount,source});
 }
 if(attacker.id==='hc-jet'&&!attacker.tentacles)preview(1,attacker.name);
 if(target.id==='hc-coyote'&&!isEffectProtected(attacker)&&!attacker.tentacles)preview(-1,target.name);
 const d=modal('cup-action duel'),tip=el('card-tooltip');
 const cards=[attacker,target],stats=[attack,defense];
 d.innerHTML='<small>YOUR RESPONSE</small><h2>Wrestling</h2><p>Force this attack? Select either card for details.</p><div class="duel-pair">'+cards.map((c,j)=>
   '<button class="duel-card" type="button" aria-expanded="false"><small>'+(j?'YOUR DEFENDER':'RIVAL ATTACKER')+'</small><img alt="" src="'+c.art+'"><span>'+escapeHTML(c.title||'')+'</span><strong>'+escapeHTML(c.name)+'</strong><b>'+stats[j].total+' ATK</b></button>'
 ).join('<em>VS</em>')+'</div><button data-choice="yes">Activate</button> <button data-choice="no">Pass</button>';
 hideCardTooltip();
 const marker=document.createComment('tooltip');
 tip.before(marker);d.append(tip);
 const buttons=[...d.querySelectorAll('.duel-card')];
 function closeTip(){
   hideCardTooltip();
   buttons.forEach(b=>b.setAttribute('aria-expanded','false'));
 }
 buttons.forEach((b,j)=>b.onclick=event=>{
   event.stopPropagation();
   const open=tip.dataset.previewCard===cards[j].instance;
   closeTip();
   if(open)return;
   showCardTooltip(cards[j],event,stats[j]);
   tip.classList.add('pinned');b.setAttribute('aria-expanded','true');
 });
 d.onclick=e=>{
   if(e.target.closest('.tooltip-dismiss')||!tip.contains(e.target))closeTip();
   e.stopPropagation();
 };
 d.oncancel=e=>{e.preventDefault();closeTip()};
 d.showModal();
 const result=await new Promise(resolve=>d.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>resolve(b.dataset.choice==='yes')));
 closeTip();marker.replaceWith(tip);d.close();d.remove();
 return result;
}
window.actionFlash=c=>announce(c);
window.checkReaction=(c,o,i,decoy=false)=>{
 if(match.active!==combatSide(o)||o.lanes[i]!==c||isEffectProtected(c))return false;
 const e=o===match.player?match.opponent:match.player;
 const deny=e.hand.find(a=>a.actionKey==='AccessDenied'),w=!decoy&&e.lanes[i]&&e.hand.find(a=>a.id==='hc-wrestling');
 if(!deny&&!w)return false;
 queueRivalAnimation(async()=>{
 let choice='pass';
 if(deny&&await announce(deny,!e.isAI&&`Return ${c.name} to the rival’s hand? They still spend Mana.`))choice='deny';
 else if(w&&await wrestlingPrompt(w,c,o,e,i))choice='wrestle';
 if(decoy){if(choice==="deny")ActionPack.react(o,c,i);return}
 if(!match.over)triggerOnSummon(c,o,i,choice);
 });
 return true;
};
const select=el('deck-select-dialog'), panel=document.createElement('section'), bracket=modal('cup-board');
panel.id='battle-setup'; select.append(panel);
const decks=Object.keys(deckNames).filter(id=>!['fun','mixed','collection'].includes(id));
let custom=false, tournament=false, cup=null;
const rules=[['Standard','Break the last Life card.','standard','collection'],['Formation','Highest ATK after 12 turns.','formation','formation-custom'],['Strip','Outfits leave Bodies on the field.','strip-test','strip'],['Formation + Strip','Build a formation with Outfits and Bodies.','hybrid','hybrid-custom']];
function setModeImage(img){
 const art=img.dataset.modeArt;
 const gender=window.peppermintCurrentUser?.cardGender;
 let file=art;
 if(art==='strip') file=gender==='male'?'strip':gender==='female'?'strip-female':'strip-mixed';
 if(art==='hybrid' && (gender==='male'||gender==='female')) file+='-'+gender;
 img.src='assets/menu-buttons/'+file+'.webp?v=menu29';
}
window.addEventListener('peppermint-auth-state',()=>panel.querySelectorAll('img[data-mode-art]').forEach(setModeImage));
function setup(stage=0){
 tournament=stage===2;
 panel.innerHTML=`<span class="eyebrow">${['BEFORE BATTLE',custom?'CUSTOM DECK':'PREBUILT DECK','TOURNAMENT • 8 DECKS'][stage]}</span><h2>${['Choose your deck type','Choose a mode','Choose tournament rules'][stage]}</h2><div></div>`;
 const hu=localStorage.getItem('peppermint-battle-language')==='hu';
 panel.querySelector('h2').textContent=(hu?['Hogyan szeretnél játszani?','Válassz játékmódot','Válassz bajnoksági szabályokat']:['Choose how to play','Choose a mode','Choose tournament rules'])[stage];
 if(hu)panel.querySelector('.eyebrow').textContent=['CSATA ELŐTT',custom?'SAJÁT PAKLI':'KÉSZ PAKLI','BAJNOKSÁG • 8 PAKLI'][stage];
 const artwork={'Explore the Academy':'academy','Custom deck':'custom','Prebuilt deck':'prebuilt',Tutorial:'tutorial',Standard:'standard',Formation:'formation',Strip:'strip','Formation + Strip':'hybrid',Tournament:'tournament'};
 function option(name,desc,run){
 const b=document.createElement('button'),art=artwork[name];
 b.type='button';
 if(art){
 const img=document.createElement('img');img.alt='';img.dataset.modeArt=art;setModeImage(img);b.append(img);
 }else b.className='setup-back';
 const title=document.createElement('strong'),detail=document.createElement('small');
 const labels=hu&&(art||name==='Back')&&{
 custom:['Saját pakli','Játssz az összegyűjtött lapjaiddal.'],
 prebuilt:['Kész pakli','Válassz kész paklit a VS képernyőn.'],
 academy:['Akadémia felfedezése','Járd be a három emeletet, és beszélgess az akadémia lakóival.'],
 tutorial:['Oktatójáték','Ismerd meg a játékot lépésről lépésre.'],
 standard:['Normál','Pusztítsd el az ellenfél utolsó életkártyáját.'],
 formation:['Formáció','12 kör után a nagyobb támadóerő nyer.'],
 strip:['Vetkőzés','A ruhák elvesztése után a testek a pályán maradnak.'],
 hybrid:['Formáció + Vetkőzés','Építs formációt ruhákból és testekből.'],
 tournament:['Bajnokság',window.peppermintCurrentUser?'Három győzelemért a csatajutalmak mellé 500 gyémánt jár.':'Jelentkezz be a csatajutalmakért és az 500 gyémántos fődíjért.'],
 back:['Vissza',stage===2?'Játékmódok':'Pakliválasztás']
 }[art||'back'];
 title.textContent=labels?labels[0]:name;detail.textContent=labels?labels[1]:desc;b.append(title,detail);
 b.onclick=run;panel.lastChild.append(b);
 }
 if(!stage){
 option('Custom deck','Play with cards you’ve collected.',()=>{custom=true;setup(1)});
 option('Prebuilt deck','Choose a ready-to-play deck on the VS screen.',()=>{custom=false;setup(1)});
 option('Tutorial','Learn the game step by step.',()=>{custom=false;vs('tutorial')});
 option('Explore the Academy','Explore three floors and meet the academy residents.',()=>location.href='./academy.html');
 return;
 }
 function vs(mode){
 selectedBattleMode=mode;
 if(tournament&&selectedPlayerDeck!=='fun'&&!decks.includes(selectedPlayerDeck))selectedPlayerDeck='academy';
 showVersus();
 }
 rules.slice(0,Strip.enabled()?4:2).forEach(rule=>option(rule[0],rule[1],()=>vs(rule[custom?3:2])));
 if(!tournament){
 option('Tournament',window.peppermintCurrentUser?'Three wins • battle rewards + 500 Diamonds for the champion':'Sign in to earn battle rewards and the 500 Diamond bonus',()=>setup(2));
 }
 option('Back',stage===2?'Battle modes':'Deck types',()=>setup(stage-1));
}
el('menu-battle').addEventListener('click',()=>setup());
el('restart').addEventListener('click',()=>setup());
setup();
const startLabel=versusStart.innerHTML,restartLabel=el('restart').innerHTML;
window.setupVS=()=>{
 const b=pendingBattle;
 el('versus-rival-deck-name').classList.remove('hidden');
 el('versus-player-character').textContent=avatarLabel(b.playerAvatar||profileResultCharacter('peppermint'));
 setVersusCharacterImage('versus-player-art',b.playerAvatar||profileResultCharacter('peppermint'));
 el('versus-rival-art').parentNode.classList.toggle('drawing',tournament);
 versusStart.innerHTML=tournament?'Draw bracket':startLabel;
 document.querySelectorAll('.vs-choice').forEach(n=>n.remove());
 el('versus-rival-art').style.visibility=tournament?'hidden':'';
 if(b.tutorialMode)return;
 for(const side of ['player','rival']){
 const own=side==='player',label=el(`versus-${side}-deck-name`);
 if(own&&b.collectionOnly)continue;
 if(!own&&tournament){el('versus-rival-name').textContent='Tournament';label.textContent='7 rivals • Random draw';continue}
 const picker=document.createElement('select');picker.className='vs-choice';picker.setAttribute('aria-label',side+' deck');
 for(const id of own?[...decks,'fun']:decks)picker.add(new Option(deckNames[id],id));
 picker.value=own?b.playerDeckId:b.opponentDeckId;
 label.after(picker);label.classList.add('hidden');
 picker.onchange=()=>{
 if(own){selectedPlayerDeck=b.playerDeckId=picker.value;return}
 selectedRivalDeck=b.opponentDeckId=picker.value;
 b.opponent=newPlayer(true,picker.value,null,true,b.formationMode,b.strip);
 setVersusCharacterImage('versus-rival-art',b.opponent.avatar);
 el('versus-rival-name').textContent=avatarLabel(b.opponent.avatar);
 };
 }
};
function deal(id){return newPlayer(true,id,null,true,cup.b.formationMode,cup.b.strip)}
window.startCup=(b,saved)=>{
 if(!tournament)return false;
 tournament=false;
 cup={b,saved,round:0,index:0,rounds:[],last:''};
 const id=saved?'collection':b.playerDeckId;
 const roster=newPlayer(false,b.playerDeckId,saved,false,b.formationMode,b.strip);
 b.playerAvatar=ownedProfileAvatar(window.peppermintCurrentUser)||b.playerAvatar||profileResultCharacter('peppermint');
 b.cupName=playerProfileName(window.peppermintCurrentUser)||'YOU';
 // A saved deck may also be a copy of one of the preset lists.
 const signature=s=>[...s.hand,...s.deck,...s.life.middle,s.life.main].filter(Boolean).map(c=>c.id).sort().join('|');
 const eligible=decks.filter(d=>d!==id&&(!saved||signature(deal(d))!==signature(roster)));
 const entrants=shuffleDeck(eligible).slice(0,7).map(id=>{
 const team=deal(id),pool=[...team.hand,...team.deck,...team.life.middle,team.life.main].filter(c=>c&&isFighterCard(c)&&(!b.strip||!Strip.childAvatar(c)));
 const avatar=pool.find(c=>c.id===team.avatar?.id)||shuffleDeck(pool)[0]||team.avatar;
 return {id,name:avatar.name,avatar};
 });
 entrants.push({id,human:true,name:b.cupName,avatar:b.playerAvatar||profileResultCharacter('peppermint')});
 cup.rounds.push(shuffleDeck(entrants),Array(4).fill(null),[null,null],[null]);
 showTree();return true;
};
function pair(){return cup.rounds[cup.round].slice(cup.index,cup.index+2)}
function advance(winner){
 const {round,index,rounds}=cup;
 rounds[round+1][index/2]=winner;
 cup.last=winner.name+' advanced';
 cup.index+=2;
 if(cup.index===rounds[round].length){cup.index=0;cup.round++}
}
function team(p){
 return p?`<span class="entrant ${p.human?'mine':''}"><img src="${avatarPortrait(p.avatar.id)}" alt="${escapeHTML(p.avatar.name)}"><b>${p.human?'YOU · ':''}${escapeHTML(p.name)}</b></span>`:'<span class="entrant waiting">—</span>';
}
window.addEventListener('peppermint-auth-state',()=>{
 if(cup&&(cup.b.stripAccount!==window.peppermintCurrentUser?.id||(cup.b.strip&&!Strip.enabled())))location.reload();
});
function showTree(){
 const final=cup.round===3, next=pair(), human=next.some(p=>p.human);
 bracket.innerHTML=`<span class="eyebrow">TOURNAMENT • ${cup.b.formationMode?'FORMATION':'STANDARD'}${cup.b.strip?' + STRIP':''}</span>
 <h2>${final?escapeHTML(next[0].name)+' wins the tournament!':['Quarterfinals','Semifinals','Final'][cup.round]}</h2>
 <div class="tree">${cup.rounds.map((row,r)=>`<div>${row.map((p,i)=>`<div class="${r===cup.round&&[cup.index,cup.index+1].includes(i)?'current':''}">${team(p)}</div>`).join('')}</div>`).join('')}</div>
 <p>${!final&&cup.last?escapeHTML(cup.last)+' • ':''}${final?(next[0].human?(window.peppermintCurrentUser?'Champion bonus • 500 Diamonds':'Tournament champion'):'Tournament complete'):escapeHTML(next.map(p=>p.name).join(' vs '))}</p>
 ${final?'':human?'<button id="cup-play">Play match</button>':'<button id="watch">Spectate</button> <button id="skip">Skip match</button>'} <button id="leave-cup">${final?'Main menu':'Leave tournament'}</button>`;
 if(!bracket.open)bracket.showModal();
 el('leave-cup').onclick=()=>{bracket.close();cup=null;el('main-menu-dialog').showModal()};
 if(final)return;
 if(human)el('cup-play').onclick=()=>{
 const rival=next.find(p=>!p.human);
 bracket.close();
 pendingBattle={...cup.b,cup:true,saved:cup.saved,opponentDeckId:rival.id,opponent:seat(rival)};
 document.querySelectorAll('.vs-choice').forEach(n=>n.remove());
 el('versus-rival-art').parentNode.classList.remove('drawing');
 el('versus-rival-art').style.visibility='';
 el('versus-saved-deck-group').classList.add('hidden');
 for(const [side,p] of [['player',next.find(p=>p.human)],['rival',rival]]){
 setVersusCharacterImage('versus-'+side+'-art',p.avatar);
 const label=el('versus-'+side+'-deck-name');
 label.textContent=p.name;label.classList.add('hidden');
 }
 el('versus-player-name').textContent=cup.b.cupName;
 el('versus-player-character').textContent='YOU';
 el('versus-rival-name').textContent=rival.name;
 versusStart.innerHTML=startLabel;
 versusDialog.showModal();
 };
 else {el('watch').onclick=()=>simulate(true);el('skip').onclick=()=>simulate(false)}
}
window.backToCup=()=>{
 if(!pendingBattle?.cup)return false;
 pendingBattle=null;versusDialog.close();showTree();return true;
};
function seat(p){
 const side=newPlayer(true,p.id,null,false,cup.b.formationMode,cup.b.strip);
 side.avatar=p.avatar;
 const needed=[p.avatar.id];
 const pool=[...side.hand,...side.deck,...side.life.middle,side.life.main].filter(Boolean);
 const hand=needed.map(id=>pool.find(c=>c.id===id)).filter(Boolean);
 const rest=shuffleDeck(pool.filter(c=>!hand.includes(c)));
 side.hand=shuffleDeck(hand.concat(rest.splice(0,5-hand.length)));
 if(!cup.b.formationMode){side.life.middle=rest.splice(0,3);side.life.main=rest.shift()}
 side.deck=rest;
 return side;
}
window.recordCup=won=>{
 if(!cup)return;
 if(won!==null)advance(pair().find(p=>!!p.human===won));
 match.champion=won===true&&cup.round===3;
 el('restart').textContent='View bracket';
};
window.resumeCup=()=>{
 if(!cup||!match.cup)return false;
 el('restart').innerHTML=restartLabel;showTree();return true;
};
el('result-menu').addEventListener('click',()=>{cup=null;el('restart').innerHTML=restartLabel});

async function simulate(watch){
 const backup={...match},queue=rivalAnimations,players=pair(),sides=players.map(seat);
 const {formationMode,strip}=cup.b;
 const controls=modal('spectator-controls');
 const shell=document.querySelector('.app-shell');
 function fit(){
   shell.style.zoom='';
   shell.style.zoom=Math.min(1,(innerHeight-8)/shell.scrollHeight);
 }
 controls.innerHTML='<button id="fast">Skip to result</button>';
 bracket.innerHTML='<h2>Simulating match…</h2>';
 if(watch){
   bracket.close();
   controls.show();
   document.body.classList.add('watching');
   document.querySelector('.app-shell').inert=true;
   window.scrollTo(0,0);
   el('fast').onclick=()=>{watch=false;controls.close();bracket.showModal()};
 }
 try{
   Object.assign(match,{formationMode,strip,simulating:!watch,spectating:true,feed:[],over:false,simWinner:null,turnSerial:0,collectionOnly:false,tutorialMode:false,fieldCard:null,pendingDharmaRevives:[],battleDestroyedCards:0,attackResolving:false,selected:null,avatarGemUses:0,
    player:sides[0],opponent:sides[1],playerDeckId:players[0].id,opponentDeckId:players[1].id,
    playerProfileAvatar:players[0].avatar,playerProfileName:players[0].name,playerDeckName:null,
    attackMode:false,attackerLane:null,turn:1,maxEnergy:1,energy:1,turnEnergyCap:1,active:'player'});
   if(watch){
     mainLifeChainState={player:null,opponent:null};
     battleHistory.length=0;el('battle-history-list').replaceChildren();
     window.peppermintSyncPlayerIdentity();
     sides[0].hand.forEach(c=>queueDrawAnimation(sides[0],c));
     render();fit();window.addEventListener("resize",fit);await delay(900);
   }
   for(let i=0;i<2*(formationMode?FORMATION_TURN_LIMIT:60)&&!match.over;i++){
     match.simulating=!watch;
     match.turn=1+Math.floor(i/2);match.maxEnergy=Math.min(10,match.turn);
     match.secondPlayerBonusPending=i===1;match.active='transition';match.feed=[];
     if(!(i%2))sides.forEach(clearTemporaryAttackModifiers);
     await rivalTurn(sides[i%2]);
     if(watch){render();await delay(match.over?1300:450)}
     else if(i%4===0)await delay(0);
   }
   const score=s=>lifeCount(s)*1e7+formationAttackTotal(s)*10000+s.deck.length*100+s.hand.length;
   const winner=match.simWinner?sides.indexOf(match.simWinner):Number(score(sides[1])>score(sides[0]));
   advance(players[winner]);
 }finally{
   window.removeEventListener('resize',fit);
   shell.style.zoom='';
   document.body.classList.remove('watching');
   document.querySelector('.app-shell').inert=false;
   controls.close();controls.remove();
   rivalAnimations=queue;
   for(const k in match)if(!(k in backup))delete match[k];
   Object.assign(match,backup);window.peppermintSyncPlayerIdentity();showTree();
 }
}
})();
