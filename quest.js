const victoryPreview=false
const storyKey=(victoryPreview?'academy.preview.victory.':'academy.quest.1.')+parent.peppermintCurrentUser.id
if(!victoryPreview&&!localStorage.getItem(storyKey)&&localStorage.getItem('academy.quest.1')&&!localStorage.getItem('academy.migrated')){
 localStorage.setItem(storyKey,localStorage.getItem('academy.quest.1'));localStorage.setItem('academy.migrated','1')
}
const sparReturn=new URLSearchParams(location.search).get('spar')
const story=victoryPreview&&!sparReturn&&!location.search.includes('winter')?{stage:4,level:6,intro:true,briefed:true}:JSON.parse(localStorage.getItem(storyKey)||'{"stage":0,"level":0}')
const commit=()=>localStorage.setItem(storyKey,JSON.stringify(story))
const modal=document.body.appendChild(document.createElement('dialog')), hud=document.body.appendChild(document.createElement('button'))
document.head.insertAdjacentHTML('beforeend',`<style>
#qh,#qm{font:600 16px system-ui;color:#fff4db;background:#241835f5;border:1px solid #ecbb70;border-radius:16px;box-shadow:0 6px 22px #170e3155}
#qh{position:fixed;left:12px;top:76px;padding:10px 15px;max-width:min(420px,85vw);text-align:left;font-size:14px;cursor:pointer}
#qm{width:min(490px,86vw);text-align:center;padding:20px;max-height:85dvh}
#qm:not(.speaking)>button{display:block;width:min(100%,330px);margin:7px auto;min-height:42px}#qm.speaking footer{flex-direction:column;align-items:stretch}#qm::backdrop{background:#140d26aa}#qm h2{color:#ffd88d;margin:0 0 12px}#qm button{position:static;cursor:pointer;background:#543775;border:1px solid #bc90d4;border-radius:9px;color:white;font:inherit;padding:9px;margin:4px}#qm button:hover{background:#85568e}
</style>`)
hud.id='qh';modal.id='qm'
const tasks=[(hu?'Beszélj Pepperminttel az irodájában • 3. szint':"Talk to Peppermint in his office • Floor 3"),(hu?'Toborozz tagokat • Palmsky City → Toy Land':"Recruit players • Palmsky City → Toy Land"),(hu?'Segíts Fritznek kiszabadítani Claryt':"Help Fritz rescue Clary"),(hu?'Hívd ki Rat Kinget kártyázni':"Challenge Rat King to a card duel"),(hu?'Clary szabad • Fritz csatlakozott!':"Clary is safe • Fritz has joined you!")]
function panel(title,body,buttons){
 modal.classList.remove('speaking')
 held=[];modal.innerHTML='<h2>'+title+'</h2>'+body+'<br>'
 for(const [name,fn] of Object.entries(buttons)){
 let el=document.createElement('button');el.textContent=name;el.onclick=()=>{modal.close();fn?.()};modal.append(el)}
 if(!modal.open)modal.showModal()
}
const rig=new Image()
rig.src=document.getElementById('actorParts').src
const crops=[ [0,245],[245,468],[468,683],[683,874],[874,1069],[1069,1254] ].map(([top,b],i)=>[[i===5?72:85,i===5?290:274],[398,297],[755,158],[1000,173]].map(([l,w])=>[l,top,w,b-top]))
function puppet(row,u,v,t,stride=0,left=false,uniform=story.uniform){
 if(!rig.naturalWidth)return
 c.save();c.translate(u,v)
 let side=row===1,scale=[1,1,1,.85,1.34,.97][row],breath=Math.sin(2.4*t+row),swing=Math.sin(stride)
 oval(0,0,29*scale,8*scale,'#210f3055')
 c.scale(left?-scale:scale,scale)
 const compact=row<4; c.save();if(compact)c.scale(.86,.69)
 function limb(i,x,y,h,angle=0,flip=1,width=1){
 const rect=crops[row][i],w=h*rect[2]/rect[3]*width
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip,1);c.drawImage(rig,...rect,-w/2,-5,w,h);c.restore()}
 if(row<3&&uniform)academyOutfit(row,swing);else {
 for(let k of [-1,1]){
 const angle=side?k*.57*swing:k*.05
 limb(3,side?k*4:k*10,-31-(side?0:Math.max(0,k*swing)*6),36,angle,side?1:k)}
 c.translate(0,-Math.abs(swing)*3+breath*1.3)
 function arm(k){limb(2,side?k*4:k*(row===4?23:19),-61,38,k*(side?-.58*swing:-.17+.08*breath+.16*swing),row===4?k:-k)}
 arm(-1)
 if(row===2)arm(1)
 limb(1,0,-66,46,breath*.017,1,side?.68:.85)
 if(row!==2)arm(1)
 }
 c.restore();limb(0,side?-6:0,(row<3&&uniform?-95.5:compact?-100:-119)+breath,62,.034*breath+.052*swing)
 c.restore()
}
function counter(t){
 puppet(3,1130,1013,t)
 c.save();c.translate(1130,1030)
 oval(0,10,89,13,'#31143155')
 box(-78,-41,156,53,grad(-41,53,'#984d42','#552a38'),8,gold)
 box(-85,-46,170,11,'#ebac55',4,ink)
 for(let i=0;i<3;i++)box(41+i*8,-62+i*2,15,20,['#458bb9','#943872','#364082'][i],2,gold)
 label(L('KÁRTYABOLT','CARD SHOP'),0,-14);label('Zesty',0,-130);c.restore()
}
let homeUse='',tvOn=false
const fixtures=[[(hu?'Kád':"Bath"),1124,581],['WC',1200,785],[(hu?'Tévé':"TV"),443,161],[(hu?'Kanapé':"Sofa"),180,489],[(hu?'Mosdó':"Sink"),878,554],[(hu?'Hűtő':"Fridge"),1158,152],[(hu?'Távirányító':"Remote"),422,461]]
function closeFixture(){
 if(room!==HOME)return ''
 if(homeUse)return (hu?'Felállás':"Get up")
 return fixtures.map(([id,u,v])=>[id,Math.hypot(u-x,v-y)]).sort((a,b)=>a[1]-b[1]).find(p=>p[1]<155)?.[0]||''
}
function useHome(id){
 held=[];step=0
 if(homeUse)homeUse=''
 else if(id===(hu?'Tévé':"TV")||id===(hu?'Távirányító':"Remote"))tvOn=!tvOn
 else if(id===(hu?'Mosdó':"Sink")||id===(hu?'Hűtő':"Fridge"))panel(id,id===(hu?'Mosdó':"Sink")?(hu?'Megmosod a kezed. A víz kellemesen hűvös.':"You wash your hands. The water is pleasantly cool."):(hu?'Egy szelet torta maradt. A dobozra valaki ráírta: „Clarynak”.':"One slice of cake left. Someone wrote “For Clary” on the box."),{[(hu?'Vissza':"Back")]:null})
 else homeUse=id
}
function seatedHero(){
 const bath=homeUse===(hu?'Kád':"Bath"),wc=homeUse==='WC'
 c.save();c.translate(bath?1124:wc?1192:194,bath?604:wc?807:505)
 if(wc){
 c.translate(5,3)
 for(let k of [-1,1]){
 c.save();c.translate(k*5,k*3)
 box(-31,-34,36,16,grad(-34,16,'#534569','#221930'),7,ink)
 box(-32,-28,15,28,grad(-28,28,'#39314a','#241931'),6,ink)
 oval(-29,0,13,6,'#261c30',ink);oval(-32,-3,6,2,'#645679');c.restore()}
 c.save();c.beginPath();c.rect(-48,-124,96,98);c.clip();boy({name:'SeatedHero',x:0,y:0,face:1,step:0},0);c.restore()
 }else if(!bath){
 for(let k of [-1,1]){oval(k*13,-26,13,9,'#433458',ink);box(k*13-8,-26,16,24,grad(-26,24,'#534569','#221930'),7,ink);oval(k*13,-3,10,6,'#261c30',ink);oval(k*13,-6,6,2,'#645679')}
 c.save();c.beginPath();c.rect(-48,-124,96,98);c.clip();boy({name:'SeatedHero',x:0,y:0,face:2,step:0},0);c.restore()
 }else{
 for(let k of [-1,1]){
 c.save();c.translate(k*21,-56);c.rotate(-k*.18)
 limb(1,k,22,15,15,mcSkin,k>0)
 limb(8,0,-5,15,32,mcSkin,k>0)
 c.restore()}
 if(!mcTorso(13,45,-66,-30))oval(0,-46,21,20,'#ffc698',ink)
 box(-19,-32,38,16,grad(-32,16,'#fffefa','#a5d6e5'),5,'#547f96')
 box(-18,-31,36,3,'#77c5cb',2)
  heroHead(2)
 oval(0,-15,66,13,'#87dbe8dd')
 for(let j=0;j<13;j++)oval(-52+j*9,-19+Math.sin(j)*4,7,5,'#ffffffbb')
 }
 c.restore()
}
function houseDetails(t){
 for(const [u,v,w,h] of [[86,190,170,20],[323,190,244,20],[348,500,153,23],[751,196,361,18],[822,358,178,15],[823,568,110,17],[1038,623,176,25],[1116,326,102,17]]){
 box(u+4,v+5,w,h,'#4e283337',6)
 box(u,v,w,h,grad(v,h,v>500?'#dcecea':'#b57349',v>500?'#75a4af':'#6d352b'),5,stone)
 box(u+3,v,w-6,3,'#fff5ceaa')
 for(let i=1;i<3;i++)box(u+i*w/3,v+2,2,h-4,'#51282d55')
 }
 box(110,612,132,27,grad(612,27,'#38867e','#103e49'),10,ink)
 for(let i=0;i<3;i++)box(113,348+i*89,30,83,grad(348+i*89,83,'#a4e7ca','#367f79'),9,mint)
 oval(1213,808,40,9,'#33546744')
 box(1221,746,34,60,grad(746,60,'#f9ffff','#a0bec4'),6,stone)
 box(1219,744,37,11,cream,4,stone);oval(1238,749,4,2,'#7796a2')
 box(1192,784,35,23,grad(784,23,'#96b6bd','#eef7f7'),7,stone)
 oval(1205,788,27,17,'#adc9ce',stone);oval(1205,779,28,17,'#fffef4',stone)
 oval(1205,779,18,10,'#b3d2d3',mint);oval(1204,781,14,6,'#ddf8fb')
 if(tvOn){
 c.save();c.shadowColor='#65dfff';c.shadowBlur=35
 box(358,80,170,75,grad(80,75,'#68dafe','#ffcc92'),3);c.shadowBlur=0
 oval(475,108,14,14,'#fff2bc')
 for(let j=0;j<5;j++){let u=359+j*33;poly('#367498',u,154,u+16,107+Math.sin(j+t)*9,u+34,154)}
 poly('#83deff40',358,156,528,156,592,300,301,300);c.restore()
 }
}

const switches=[6,0,8,1,4,3,5,7],rotors=[[0],[1],[3],[2],[0],[1],[3],[0]],section=[(hu?'Bejárat':"Entrance"),(hu?'Kisvasút':"Toy Train"),(hu?'Plüssmackók':"Teddy Bears"),(hu?'Babák':"Dolls"),(hu?'Központ':"Centre"),(hu?'Nyugat':"West"),(hu?'Kelet':"East"),(hu?'Dél':"South")]
function leverPoint(i){
 const n=switches[i],[a,b]=centers[rotors[i][0]]
 return [px((n%3*4+a)/2),px((Math.floor(n/3)*4+b)/2)]
}
function nearLever(){
 return switches.findIndex((_,i)=>{const [u,v]=leverPoint(i);return Math.hypot(x-u,y-v)<72})
}
const centers=[[2,6],[2,2],[6,2],[6,6]],nodes=[(hu?'Kisvasút':"Toy Train"),(hu?'Babák':"Dolls"),(hu?'Raktár':"Storage"),(hu?'Nyugati folyosó':"West aisle"),(hu?'Központ':"Centre"),(hu?'Keleti folyosó':"East aisle"),(hu?'Bejárat':"Entrance"),(hu?'Déli folyosó':"South aisle"),(hu?'Plüssmackók':"Teddy Bears")]
const unit=145,px=i=>185+unit*i,sq=v=>Math.round((v-185)/unit)
const dial=(a,j)=>a>>(j*2)&3
function turned(a,i){
 for(let j of rotors[i])a=(a&~(3<<j*2))|(((dial(a,j)+1)%4)<<j*2)
 return a
}
const freshFloor=()=>({version:2,a:79,m:0,history:[],node:6})
let floorState=story.floor?.version===2?story.floor:freshFloor(),spinning=0,lastSwitch=-1,storage=false,trail=[],friend
let replay=false
function startReplay(){story.outfit='toy';commit();replay=true;floorState=freshFloor();storage=false;guiding=false;spinning=0;positionAt(6);floorMap()}
function finishReplay(){replay=false;floorState=story.floor||freshFloor();guiding=false}
function persist(){if(!replay){story.floor=floorState;commit()}}
function nodeAt(){
 let i=sq(x),j=sq(y)
 return i%4===0&&j%4===0&&Math.hypot(x-px(i),y-px(j))<74?i/4+3*j/4:-1
}
function walkable(i,j){
 if(i<0||j<0||i>8||j>8)return false
 if(j%4===0)return i%4!==2
 if(i%4===0)return false
 if(i%2&&j%2)return true
 if(!(i%2||j%2))return false
 let g=centers.findIndex(([u,v])=>Math.abs(i-u)+Math.abs(j-v)===1)
 if(g<0)return false
 let [u,v]=centers[g]
 return dial(floorState.a,g)===(j<v?0:i>u?1:j>v?2:3)
}
function safeFloor(a,b){
 return [-17,17].every(h=>[-14,14].every(k=>walkable(sq(a+h),sq(b+k))))
}
function positionAt(n){
 x=px(n%3*4);y=px(Math.floor(n/3)*4);floorState.node=n;face=2;step=0;held=[];trail=[];friend={x:x-63,y:y+14,face:2,step:0}
}
function toy(){
 partnerRoom=-7
 room=-7;W=H=1530;people=[];blocks=[];seats=[];doors=[];resting=null;dialogue=null;talk.hidden=true
 storage=story.stage>=3;positionAt(storage?2:floorState.node)
 document.querySelector('header small').textContent='TOY LAND'
 document.querySelector('footer').textContent=story.stage===4?(hu?'↓ Palmsky City    Space • Clary    Esc • Menü':"↓ Palmsky City    Space • Clary    Esc • Menu"):(hu?'Space • Művelet    H • Útmutató    M • Térkép    U • Visszavonás    Esc • Menü':"Space • Interact    H • Guide    M • Map    U • Undo    Esc • Menu")
 if(story.stage<2||!story.intro&&story.stage===2)introFritz();else if(story.stage===2&&!story.briefed){story.briefed=true;persist();floorMap()}
}
function introFritz(){
 conversation([['Fritz',(hu?'Pszt! Hallottad ezt a kopogást? Három rövid, egy hosszú. Claryval gyerekkorunkban így üzentünk egymásnak.':"Shh! Did you hear that knocking? Three short, one long. Clary and I used that code when we were little.")],['Te',(hu?'Clary? Honnan jön a hang?':"Clary? Where’s that sound coming from?")],['Fritz',(hu?'A raktárból. A nővérem odabent van. Rat King bezárta, és ahányszor közelebb jutok, átrendezi a boltot.':"The storeroom. My sister’s in there. Rat King locked her up, and every time I get close, he rearranges the shop.")],['Te',(hu?'Azok a rézkerekek forgatják a polcokat?':"Do those brass gears turn the shelves?")],['Fritz',(hu?'Minden kar csak a mellette lévő falat fordítja jobbra. Ha mind a nyolc kar lámpája világít, kinyílik a raktár. Néha vissza kell mennünk ugyanahhoz a karhoz.':"Each lever turns the wall next to it clockwise. Light up all eight levers to open the storeroom. We might need to use some of them more than once.")],['Fritz',(hu?'Segítesz kiszabadítani Claryt? Én mögötted maradok, és figyelem, honnan kopog.':"Will you help me get Clary out? I’ll follow you and listen for her signal.")]],()=>{story.briefed=true;story.intro=true;story.stage=2;story.outfit='toy';persist();floorMap()})
}
function moveToy(a,b){
 if(spinning>performance.now())return
 if(storage){
 if(b>px(0)+65){storage=false;if(story.stage>=4){enterCity(0);x=760*cityScale;y=480*cityScale;face=2;return}positionAt(2);return}
 if(Math.abs(a-px(8))<130&&b>px(0)-35){x=a;y=b;step+=.4}
 }else{
 if(nodeAt()===6&&b>px(8)+52){if(replay)finishReplay();enterCity(0);x=760*cityScale;y=480*cityScale;face=2;return}
 if(!safeFloor(a,b))return
 x=a;y=b;step+=.39
 let lever=nearLever(),n=lever<0?nodeAt():switches[lever];if(n>=0&&n!==floorState.node){floorState.node=n;persist()}
 }
 if(!trail.length||Math.hypot(x-trail.at(-1).x,y-trail.at(-1).y)>5)trail.push({x,y,face,step})
 while(trail.length>1&&Math.hypot(x-trail[0].x,y-trail[0].y)>(Math.abs(x-trail[0].x)<45?139:68))friend=trail.shift()
}
function gearSound(){
 if(!window.AudioContext)return
 enableSteps()
 const start=audio.currentTime+.006
 function hit(offset,duration,f0,f1,level,type='sine'){
  const t=start+offset,g=audio.createGain()
  const src=type==='noise'?audio.createBufferSource():audio.createOscillator()
  let out=src
  if(type==='noise'){
   src.buffer=noise;src.loop=true
   out=audio.createBiquadFilter();out.type='bandpass';out.Q.value=.85;src.connect(out)
  }else src.type=type
  out.frequency.setValueAtTime(f0,t);out.frequency.exponentialRampToValueAtTime(f1,t+duration)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.004)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  out.connect(g);g.connect(audio.destination);src.start(t);src.stop(t+duration+.01)
 }
 hit(0,.05,3500,1000,.36,'noise');hit(.008,.08,740,380,.1,'triangle')
 hit(.04,.1,220,85,.22)
 hit(.062,.48,93,53,.13,'triangle')
 for(let j=0;j<9;j++){
  const t=.054+j*.05
  hit(t,.115,490+j*26,180,.19,'noise');hit(t,.05,195,96,.05,'triangle')
 }
 hit(.50,.15,280,60,.26);hit(.51,.11,1230,400,.28,'noise');hit(.515,.21,860,810,.045)
}
let guiding=false,planKey='',guideGoal,guideText='',guidePath=[],pathKey=''
function toggleGuide(){guiding=!guiding;planKey='';pathKey=''}
function guideSteps(){
 const key=[floorState.a,floorState.m].join('/')
 if(key!==planKey){
  const plan=route()
  const op=plan?.find(s=>s.startsWith('↻'))
  const i=op?section.indexOf(op.slice(2)):-1
  guideGoal=i<0?[px(8),px(0)]:leverPoint(i)
  let count=0
  if(i>=0)for(let k=plan.indexOf(op);plan[k]===op;k++)count++
  guideText=!plan?(hu?'U • Visszavonás':"U • Undo"):i<0?(hu?'Raktár':"Storage"):section[i]+' • '+ 'ABCD'[rotors[i][0]]+' ↻ '+count+'×'
  planKey=key;pathKey=''
 }
 const sx=sq(x),sy=sq(y),here=sx+','+sy
 if(here===pathKey)return
 pathKey=here;guidePath=[]
 const queue=[[sx,sy,[]]],seen=new Set()
 for(const [a,b,path] of queue){
  if(seen.has(a+10*b))continue
  seen.add(a+10*b)
  const next=path.concat([[px(a),px(b)]])
  if(px(a)===guideGoal[0]&&px(b)===guideGoal[1]){guidePath=next;return}
  for(const [u,v] of dirs)if(walkable(a+u,b+v))queue.push([a+u,b+v,next])
 }
}
function drawGuide(t){
 guideSteps()
 if(!guidePath.length)return
 c.save();c.beginPath()
 for(const [u,v] of guidePath)c.lineTo(u,v)
 c.lineCap='round';c.lineJoin='round';c.lineWidth=10;c.strokeStyle='#2e163777';c.stroke()
 c.setLineDash([3,18]);c.lineDashOffset=-t*36;c.lineWidth=6;c.strokeStyle='#87fff2';c.stroke()
 c.setLineDash([]);c.beginPath();c.arc(...guideGoal,54+4*Math.sin(t*5),0,Math.PI*2);c.stroke()
 c.restore()
}

function pull(i){
 if(i!==nearLever()||performance.now()<spinning)return
 let s=floorState;s.history.push([s.a,s.m,s.node,x,y]);s.a=turned(s.a,i);s.m|=1<<i
 guiding=false;planKey='';pathKey='';spinning=performance.now()+520;lastSwitch=i;held=[];persist();gearSound()
}
function undoGear(){
 const old=floorState.history.pop()
 if(old){[floorState.a,floorState.m,floorState.node]=old;positionAt(old[2]);x=old[3];y=old[4];friend.x=x-48;friend.y=y;spinning=0;persist()}
}
function route(){
 const edges=[[3,4,7,6],[0,1,4,3],[1,2,5,4],[4,5,8,7]]
 let queue=[[floorState.node,floorState.a,floorState.m,[]]],seen=new Set()
 for(const [n,a,m,path] of queue){
 let code=n+9*(m+256*a);if(seen.has(code))continue;seen.add(code)
 if(n===2&&m===255)return path
 const i=switches.indexOf(n)
 if(i>=0)queue.push([n,turned(a,i),m|1<<i,[...path,'↻ '+section[i]]])
 edges.forEach((g,j)=>{let k=dial(a,j),l=g[k],r=g[(k+1)%4];if(l===n||r===n){let next=l===n?r:l;queue.push([next,a,m,[...path,'→ '+nodes[next]]])}})
 }
}
function floorMap(){
 let html='<div style="display:grid;grid-template-columns:repeat(5,1fr);align-items:center;font-size:13px;gap:4px">'
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
 let n=j/2*3+i/2,g=centers.findIndex(([u,v])=>u===i*2&&v===j*2)
 let name=''
 if(!(i%2||j%2)){let k=switches.indexOf(n);name=(n===floorState.node?'📍':'')+nodes[n]+(k>=0?'<br>'+(floorState.m&1<<k?'🟢 ':'◇ ')+rotors[k].map(v=>'ABCD'[v]).join('+'):'')}
 if(g>=0)name='<strong style="font-size:23px;color:#ffc870">'+'ABCD'[g]+' ↑→↓←'[1+dial(floorState.a,g)]+'</strong>'
 html+='<div style="padding:6px 0">'+name+'</div>'
 }
 panel((hu?'A játékbolt térképe':"Toy store map"),html+(hu?'</div><p>A nyíl a forgó fal átjárható oldalát mutatja. A karokat a jelölt részleg és a hozzá tartozó betű között találod. Egy kar csak a szomszédos falat forgatja 90°-kal jobbra. Gyújtsd ki mind a nyolc lámpát. A zöld karokat is újra használhatod! H • Útjelzés a következő karig.</p>':"</div><p>The arrow marks the open side of the wall. Look for each lever between the department and its matching letter. It turns the adjacent wall 90° clockwise. Light all eight lamps. You can use green levers again! Press H for directions to the next lever.</p>"),{[(hu?'Folytatás':"Continue")]:null,[guiding?(hu?'Útjelzés ki':"Hide guide"):(hu?'Útjelzés be':"Show guide")]:toggleGuide,[(hu?'Tipp':"Hint")]:()=>{let p=route();speak('Fritz',p?p.slice(0,4).join(' · ')||(hu?'Mehetünk a raktárba!':"We can head to the storeroom!"):(hu?'Innen nem érjük el a raktárt. Vond vissza az utolsó forgatást az U gombbal.':"We can’t reach the storeroom from here. Press U to undo the last turn."),{[(hu?'Értem':"Got it")]:null})},[(hu?'Visszavonás':"Undo")]:undoGear,[(hu?'Újrakezdés':"Restart")]:()=>panel((hu?'Vissza a bejárathoz?':"Return to the entrance?"),(hu?'A kapcsolók visszaállnak az eredeti helyzetükbe.':"All switches will return to their starting positions."),{[(hu?'Mégsem':"Cancel")]:floorMap,[(hu?'Igen':"Yes")]:()=>{floorState=freshFloor();positionAt(6);persist()}})})
}
function toyAction(){
 if(!story.intro&&story.stage<3){introFritz();return}
 if(storage){
 if(story.stage===4)speak('Clary',(hu?'Köszönöm, hogy kiszabadítottatok! Visszaállítsam a polcokat? Próbáljátok meg újra, ezúttal tét nélkül.':"Thanks for getting me out! Shall I reset the shelves? You can try it again just for fun."),{[(hu?'Polcpróba újra':"Replay puzzle")]:startReplay,[(hu?'Később':"Later")]:null})
 else conversation([['Clary',(hu?'Vigyázzatok! Rat King a kártyáival irányítja a játékokat!':"Watch out! Rat King uses his cards to control the toys!")],['Rat King',(hu?'Csak akkor nyitom ki a ketrecet, ha legyőztök. Ketten egy térfélen. Lássuk, mennyire értitek egymást!':"Beat me and I’ll open the cage. Two players on one side of the board. Let’s see how well you work together!")],['Fritz',(hu?'Te kezdj. Minden második körünkben átveszem a játékot a saját paklimmal.':"You go first. I’ll take every other turn with my own deck.")]],()=>speak('Rat King',(hu?'Készen állsz a párbajra?':"Ready to duel?"),{[(hu?'Kihívás':"Challenge")]:()=>parent.campaignBattle(window),[(hu?'Még nem':"Not yet")]:null}))
 return}
 let n=nodeAt(),i=nearLever()
 if(i>=0)pull(i)
 else if(n===2){
 if(floorState.m!==255&&(replay||story.stage<3)){panel((hu?'Zárva':"Locked"),(hu?'Még nem világít mind a nyolc lámpa.':"You still need to light all eight lamps."),{[(hu?'Térkép':"Map")]:floorMap,[(hu?'Vissza':"Back")]:null});return}
 if(replay){finishReplay();storage=true;positionAt(2);speak('Clary',(hu?'Mind a nyolc lámpa világít! Szép munka!':"All eight lamps are lit! Great work!"),{[(hu?'Köszönöm':"Thanks")]:null});return}
 storage=true;positionAt(2);story.stage=Math.max(3,story.stage);story.level=6;persist()
 }else floorMap()
}
function merch(u,v,k){
 c.save();c.translate(u,v)
 const color=['#f09268','#c992ff','#58c5b7','#ea5979','#eab752'][k%5]
 if(k%5===0){
 for(let s of [-1,1]){oval(s*10,-10,6,6,color,ink);oval(s*9,13,6,7,color,ink)}
 oval(0,8,10,12,color,ink);oval(0,-4,13,12,color,ink);oval(0,0,6,4,cream);oval(0,-2,3,2,ink)
 for(let s of [-1,1])oval(s*5,-7,2,2,ink)
 }else if(k%5===1){
 box(-15,-4,30,15,color,3,ink);box(-14,-16,15,16,color,2,ink);box(-11,-13,9,7,cream);box(6,-11,6,8,gold)
 for(let h of [-9,9]){oval(h,12,6,6,ink);oval(h,12,3,3,gold)}
 }else if(k%5===2){
 oval(0,-9,12,12,'#7f4135',ink);oval(0,-7,9,8,'#ffca97');poly(color,-5,0,5,0,14,17,-14,17);box(-9,10,18,3,gold)
 for(let s of [-1,1]){oval(s*4,-7,1.7,2,ink);oval(s*12,-10,4,6,gold)}
 }else if(k%5===3){
 box(-10,-2,20,19,color,3,ink);box(-13,-17,26,16,'#a4ceda',3,ink);box(-9,-12,18,6,ink);oval(0,-20,3,3,gold)
 for(let s of [-1,1]){oval(s*5,-9,2,2,cream);box(s*13-2,1,5,12,gold,2)}
 }else{
 poly(color,0,-23,10,-7,10,11,-10,11,-10,-7);oval(0,-3,6,6,'#69ccdf',cream)
 poly(rose,-10,3,-16,16,-7,11,7,11,16,16,10,3)
 }
 c.restore()
}
function shelf(u,v,k){
 box(u-72,v-72,144,144,grad(v-72,144,'#512447','#321934'),5,'#c27b45')
 for(let j=0;j<2;j++){
 for(let i=0;i<4;i++)merch(u-51+i*34,v-36+j*63,Math.abs(k*7+j*3+i*i+k*i+9))
 box(u-71,v-16+j*63,142,13,grad(v-16+j*63,13,'#ecad60','#8d4434'),2,oak)}
}
function wheel(g,t){
 let [i,j]=centers[g],k=dial(floorState.a,g),phase=rotors[lastSwitch]?.includes(g)?Math.max(0,(spinning-performance.now())/520):0
 c.save();c.translate(px(i),px(j));c.rotate((k-phase)*Math.PI/2)
 for(let b=0;b<20;b++){c.rotate(Math.PI/10);box(-10,-92,20,32,'#c49354',3,ink)}
 oval(0,0,80,80,'#8f572e',gold);oval(0,0,65,65,'#352749',gold)
 for(let r=0;r<3;r++){
 c.rotate(Math.PI/2)
 box(-32,-219,64,222,grad(-219,222,'#954529','#462441'),5,gold)
 for(let l=0;l<4;l++){merch(0,-190+l*44,g+l);box(-30,-171+l*44,60,6,'#da9a56',2)}
 }
 c.restore();label('ABCD'[g],px(i),px(j))
}
function toyScene(t){
 box(-2500,-2500,W+5000,H+5000,'#26182e')
 if(storage){
 c.save();c.translate(px(8),px(0)-86);box(-425,-280,850,650,'#8a5054',10,gold);for(let i=-5;i<8;i++)box(-425,i*52,850,3,'#562d45');box(-230,-115,460,380,'#472654',28,gold);for(let i=-2;i<=2;i++){shelf(i*144,-230,i+4);for(let s of [-1,1])shelf(s*335,i*144,i+2)}
 for(let s of [-1,1])shelf(s*228,-73,5)
 if(parent.canChallengePartner(story,'Fritz')){
  puppet(0,-84,-6,t,0,false,false)
  label('Fritz',-84,-155)
  talkBubble({x:-84,y:-35},t,challengeNear()==='Fritz')
 }
 if(story.stage<4)puppet(4,-84,-6,t);puppet(5,92,-14,t)
 if(story.stage!==4){for(let i=0;i<6;i++)box(41+i*20,-143,5,144,'#c0945c',2);box(33,-150,119,10,gold,3);box(33,-6,119,10,gold,3)}
 if(story.stage<4)label('Rat King',-84,-185);label('Clary',92,-185);label(story.stage===4?'↓ Palmsky City':'↓ Toy Land',0,199);c.restore()
 }else{
 for(let j=-1;j<10;j++)for(let i=-1;i<10;i++){
 let u=px(i),v=px(j)
 if(i<0||j<0||i>8||j>8||j%4===0&&i%4===2||i%4===0&&j%4!==0){shelf(u,v,i+j*2);continue}
 box(u-73,v-73,146,146,(i+j)%2?'#945562':'#a96764',0,'#754459')
 for(let k=-2;k<3;k++)box(u-70,v+k*30,140,2,'#43263933')
 }
 centers.forEach((_,g)=>wheel(g,t))
 switches.forEach((n,i)=>{
 let [u,v]=leverPoint(i),lit=floorState.m&1<<i
 oval(u,v,48,31,'#412343',gold);oval(u,v,34,21,lit?'#4edcab':'#c47a3f',cream)
 box(u-4,v-30,8,30,gold);oval(u,v-32,12,12,lit?'#70ffb2':rose,cream)
 label('↻ '+'ABCD'[rotors[i][0]],u,v-118)
 })
 nodes.forEach((name,n)=>{if(n!==2)label(name,px(n%3*4),px(Math.floor(n/3)*4)-125)})
 label((hu?'Raktár ':"Storage ")+(floorState.m===255?'◆':'🔒'),px(8),px(0)-56)
 label('↓ Palmsky City',px(0),px(8)+96);if(guiding)drawGuide(t)
 }
 const showFritz=()=>!story.solo&&allyArt(friend.x,friend.y,friend.face,t,held.length?friend.step:0)
 if(friend.y<y)showFritz()
 boy({x,y,face,step},t)
 if(friend.y>=y)showFritz()
}

Object.assign(portraits,{Fritz:'lt-fritz',Clary:'lt-clary','Rat King':'lt-rat-king'})
document.head.insertAdjacentHTML('beforeend',`<style>
#qm.speaking{position:fixed;inset:auto 0 clamp(12px,10dvh,90px);margin:0 auto;width:min(88vw,640px);box-sizing:border-box;padding:14px 18px;text-align:left;background:#25182df5;border:2px solid #eaba60;max-height:46dvh}
#qm.speaking::backdrop{background:transparent}
#qm.speaking article{display:flex;align-items:center;gap:15px}
#qm.speaking article img,#qm.speaking canvas{position:static;width:clamp(64px,12vw,110px);height:clamp(64px,12vw,110px);object-fit:cover;border:2px solid #eaba60;border-radius:14px;flex:none;background:#573764}
#qm.speaking strong{display:block;color:#ffda8b;font:bold 20px Georgia;margin-bottom:5px}
#qm.speaking p{line-height:1.45;margin:0}
#qm.speaking footer{position:static;transform:none;display:flex;justify-content:flex-end;background:none;border:0;padding:0;width:100%;pointer-events:auto}
#qm.speaking button{padding:5px 12px;font:600 14px system-ui}
</style>`)
function speak(who,line,buttons){
 held=[];step=0
 modal.classList.add('speaking')
 modal.innerHTML='<article><div><strong></strong><p></p></div></article><footer></footer>'
 const article=modal.querySelector('article')
 article.querySelector('strong').textContent=who==='Te'&&!hu?'You':who
 if(!who)article.querySelector('strong').textContent=L('Járókelő','Passerby')
 article.querySelector('p').textContent=line
 if(who==='Te'){const im=new Image();im.src='mc-'+(story.outfit||'academy')+'-avatar.png';im.alt=hu?'Te':'You';article.prepend(im);parent.gameAssets?.watch(im)}else if(portraits[who]){
 const im=new Image();im.src='assets/avatar-headshots/'+portraits[who]+'.webp';im.alt=who;article.prepend(im);parent.gameAssets?.watch(im)
 }else if(who==='Zesty'){
 const av=document.createElement('canvas');av.width=av.height=180;article.prepend(av)
 const ctx=av.getContext('2d')
 if(who==='Zesty')ctx.drawImage(rig,...crops[3][0],0,25,180,130)

 }
 for(const [name,fn] of Object.entries(buttons)){
 const el=document.createElement('button');el.textContent=name;el.onclick=()=>{modal.close();fn?.()};modal.querySelector('footer').append(el)}
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function conversation(script,done){
 let i=0
 function next(){
 const [who,line]=script[i++]
 speak(who,line,{[i<script.length?(hu?'Tovább ◆':"Next ◆"):(hu?'Rendben':"OK")]:i<script.length?next:done})
 }
 next()
}
function pause(){
 let opts={[(hu?'Folytatás':"Continue")]:null,[L('Ruhatár','Wardrobe')]:wardrobe,[(hu?'Partnercsere':"Change partner")]:partnerMenu}
 if(room===-13)opts[L('Vissza a mentési pontra','Return to checkpoint')]=resetSea
 if(room===-7&&!storage)opts[(hu?'Térkép':"Map")]=floorMap
 opts[(hu?'Pakliszerkesztő':"Deck editor")]=()=>parent.location.href='./?menu&editor'
 opts[(hu?'Főmenü':"Main menu")]=()=>parent.location.href='./?menu'
 panel((hu?'Akadémia':"Academy"),teaTask()||tasks[story.stage],opts)
}
document.getElementById("pause-menu").onclick=pause
hud.onclick=()=>{if(!questInteract())pause()}
modal.oncancel=e=>{e.preventDefault();modal.close()}
const nearShop=()=>room===0&&Math.hypot(x-1130,y-1030)<132
const principalNear=()=>room===17&&Math.hypot(x-700,y-356)<205
const collection=parent.peppermintCollection
const prizes=parent.explorationCards().map((card,i)=>{
 const art=new Image();art.src=card.art
 if(i===3)return {card,art,u:662,v:540}
 if(i===2)return {card,art,u:883,v:363}
 return {card,art,u:i?px(8)-112:762,v:i?px(0)+18:1015}
})
function syncPrizes(){
 for(const p of prizes)p.owned=collection.count(p.card.id)>0
}
syncPrizes()
parent.addEventListener('peppermint-collection-change',syncPrizes)
window.addEventListener('pagehide',()=>parent.removeEventListener('peppermint-collection-change',syncPrizes))
function prizeHere(){
 const item=room===-12&&story.island>=4?prizes[3]:room===-10&&story.tea>=4?prizes[2]:room===0?prizes[0]:room===-7&&storage?prizes[1]:null
 return item&&!item.owned?item:null
}
function nearPrize(){
 const p=prizeHere()
 return p&&Math.hypot(x-p.u,y-p.v)<76?p:null
}
function drawPrize(){
 const p=prizeHere();if(!p)return
 const t=performance.now()/420
 c.save();c.translate(p.u,p.v)
 oval(0,0,20,6,'#34163266')
 c.translate(0,-29+Math.sin(t)*3);c.rotate(-.11)
 c.shadowBlur=15;c.shadowColor='#ffe297'
 box(-16,-22,32,44,'#432346',4,'#ffde81')
 c.shadowBlur=0
 if(p.art.naturalWidth)c.drawImage(p.art,-13,-19,26,38)
 for(const [u,v] of [[-19,9],[17,-18]]){let r=5+Math.sin(t+u)*2;poly('#fff1aa',u,v-r,u+2,v-1,u+r,v,u+2,v+1,u,v+r,u-2,v+1,u-r,v,u-2,v-1)}
 c.restore()
}
function takePrize(item){
 const {card}=item
 if(!parent.campaignAccess(window)||!collection.collectExploration(card.id)){
  panel((hu?'Gyűjtemény':"Collection"),(hu?'A fiók betöltése még tart. Próbáld meg újra pár másodperc múlva.':"Your account is still loading. Try again in a few seconds."),{[(hu?'Rendben':"OK")]:null});return
 }
 item.owned=true
 panel((hu?'Új kártya a gyűjteményedben':"New card in your collection"), '<img style="width:118px;border-radius:10px;border:2px solid #deb261" src="'+card.art+'"><h3></h3><p>'+card.element+(hu?' · Summoner · 3 mana · 3 ATK</p>A pályán minden kézben tartott ':" · Summoner · 3 mana · 3 ATK</p>While on the field, gains +1 ATK for each ")+card.title+(hu?' lap után +1 támadást kap.':" card in your hand."),{[(hu?'Folytatás':"Continue")]:null})
 modal.querySelector('p').textContent=card.element+' · '+card.role+' · 3 mana · 3 ATK'
 modal.querySelector('h3').textContent=card.title+' · '+card.name
}

window.campaignRoom=()=>room
function challengeNear(){
 if(beachChase()&&Math.hypot(x-768*cityScale,y-842*cityScale)<115)return 'Chase'
 if(room===-7&&storage&&x<px(8)-18&&parent.canChallengePartner(story,'Fritz'))return 'Fritz'
 if(room===16&&dormResident&&nearby()===dormResident&&parent.canChallengePartner(story,'Dimitri'))return 'Dimitri'
}
function offerDuel(name){
 if(name==='Chase')return speak(name,L('Most a teljes Island Paradise paklimat hoztam. Játszunk?','I brought my full Island Paradise deck. Play a round?'),{[L('Kihívás','Challenge')]:()=>parent.challengePartner(window,name),[L('Később','Later')]:null})
 const fritz=name==='Fritz'
 const line=fritz?L('Clary vigyáz a boltra. Van kedved megmérkőzni a teljes Living Toy paklimmal?','Clary is watching the shop. Want to face my full Living Toy deck?'):L('Most az asztal másik oldalán ülök. Készen állsz a teljes Winter Ball paklimra?','This time I’m on the other side of the table. Ready for my full Winter Ball deck?')
 const old=portraits[name]
 portraits[name]=fritz?'lt-fritz':'academy-dimitri'
 speak(name,line,{[L('Kihívás','Challenge')]:()=>parent.challengePartner(window,name),[L('Később','Later')]:null})
 portraits[name]=old
}
function questInteract(){
 const voice=!atGym(x,y)&&!challengeNear()&&!dialogue&&!homeUse&&localSpeaker()
 if(voice){speak(...voice,{[(hu?'Rendben':"OK")]:null});return true}
 if(!dialogue&&nearPrize()){takePrize(nearPrize());return true}
 if(dialogue)return false
 const challenger=challengeNear();if(challenger){offerDuel(challenger);return true}
 if(nearShop()){speak('Zesty',(hu?'Megnézed az új csomagokat?':"Want to check out the new packs?"),{[L('Kártyabolt','Card Shop')]:()=>parent.location.href='./?menu&shop',[(hu?'Később':"Later")]:null});return true}
 if(room<=-12){seaAction();return true}
 if(atGym(x,y)){enterGym();return true}
 if(room<=-8){const guest=plazaVoice(),door=mallDoor();if(guest)speak(guest.name,guest.line,{[L('Rendben','OK')]:null});else if(door)door[1]();return true}
 if(principalNear()){
 if(story.tea===5){seaBrief();return true}
 if(story.tea===4){story.tea=5;commit();conversation([['Peppermint',L('Köszönöm a teafüvet! Dimitri, megmentettétek a délutáni teát.','Thank you for the tea leaves! Dimitri, you saved afternoon tea.')],['Dimitri',L('Ezúttal esküvői torta nélkül, ha lehet.','No wedding cake this time, please.')]],seaBrief);return true}
 if(story.tea){speak('Peppermint',teaTask(),{OK:null});return true}
 if(!story.stage)conversation([['Peppermint',(hu?'Gyere csak beljebb! Épp a névsort nézem. Az idei csapatunkból még hiányzik pár ember.':"Come on in! I was just checking the roster. We’re a few players short this year.")],['Te',(hu?'Szeretnéd, hogy körbekérdezzek az Akadémián?':"Should I ask around the Academy?")],['Peppermint',(hu?'Most kicsit messzebbre küldenélek. Palmsky Cityben sok tehetséges kártyás él, aki még nem is hallott rólunk.':"I’d like you to go a little farther. Palmsky City is full of talented players who have never even heard of us.")],['Te',(hu?'Kit keressek először?':"Who should I look for first?")],['Peppermint',(hu?'Fritzet. A Toy Land játékboltban szokott segíteni a nővérének. Kérdezd meg, volna-e kedve csatlakozni!':"Fritz. He helps his sister at Toy Land. Ask if he’d like to join us!")],['Peppermint',(hu?'Megnyitom neked a földszinti portált. A túloldalon indulj egyenesen észak felé a játékbolthoz.':"I’ll open the ground-floor portal. Head straight north on the other side to reach the toy shop.")]],()=>{story.stage=1;commit()})
 else conversation([['Peppermint',story.stage===4?(hu?'Örülök, hogy Clary biztonságban van. Fritznek már félretettem egy helyet.':"I’m glad Clary is safe. I’ve already saved Fritz a spot."):(hu?'A földszinti portál nyitva áll. A Toy Landet a túloldalon, az utca északi oldalán találod.':"The ground-floor portal is open. Toy Land is at the north end of the street on the other side.")]])
 return true}
 if(room===-7){toyAction();return true}
 let id=closeFixture();if(id){useHome(id);return true}
 return false
}
window.addEventListener('keydown',e=>{
 if(modal.open){e.stopImmediatePropagation();if(welcoming&&e.code==='Escape'){e.preventDefault();return}if(e.code==='Escape'){e.preventDefault();modal.close()}else if(e.code==='Space'&&!e.repeat){e.preventDefault();(modal.querySelector('button:focus')||modal.querySelector('button'))?.click()}return}

 if(room===-13&&e.code==='Tab'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)switchSea();return}
 if(room===-11&&['KeyU','KeyR','KeyH'].includes(e.code)){e.stopImmediatePropagation();if(!e.repeat)iceControl(e.code);return}
 if(e.repeat&&['Escape','Space','KeyM','KeyU','KeyH'].includes(e.code)){e.stopImmediatePropagation();return}
 if(room===-7&&!storage&&['KeyM','KeyU','KeyH'].includes(e.code)){e.code==='KeyM'?floorMap():e.code==='KeyH'?toggleGuide():undoGear();e.stopImmediatePropagation();return}
 if(e.code==='Escape'||e.code==='Space'&&questInteract()){e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape')pause()}
},true)
let lastAssetScene=''
function questFrame(){
 const assetScene=[room,story.outfit,story.partner,story.dressD,story.solo].join('/')
 if(assetScene!==lastAssetScene){
  lastAssetScene=assetScene
  const images=[heroHeads,limbAtlas,torsoAtlas,npcSheet,rig]
  if(room<=-1&&room>=-4)images.push(cityArt[-room-1])
  if(room===-13||room===-12||story.outfit==='island'||withChase()||beachChase())images.push(...seaSheets)
  if(room===-7||story.outfit==='toy')images.push(toyAtlas,turnAtlas)
  if(room<=-8&&room>=-11||story.outfit==='winter'||wearingD())images.push(winterAtlas,turnAtlas,dormAtlas,dHeads)
  images.forEach(img=>{if(img)parent.gameAssets?.watch(img)})
 }
 let msg=teaTask()||tasks[story.stage],id=closeFixture()
 if(room===-4&&story.tea===1)msg=L('↑ Pláza a park északi oldalán','↑ Plaza on the north side of the park')
 if(room===-8)msg=L('Jobbra a lépcső → 2F','Stairs to the right → 2F')
 if(room<=-8&&room>=-11){const door=mallDoor();if(door)msg='Space • '+door[0];if(room===-11)msg=iceHint||L('Csússz Magnushoz • H tipp • U vissza • R újra','Slide to Magnus • H hint • U undo • R reset')}
 if(plazaVoice())msg='Space • '+plazaVoice().name
 if(room<=-12)msg=seaHint()
 if(atGym(x,y))msg='Space • Gym Shark'
 if(beachChase()){seaActor('Chase',768*cityScale,842*cityScale,2,performance.now()/1000,0);talkBubble({x:768*cityScale,y:842*cityScale},performance.now()/1000,false)}
 if(nearShop())msg=L('Szóköz • Zesty – Kártyabolt','Space • Zesty – Card Shop')
 if(principalNear())msg='Space • Peppermint'
 if(id)msg='Space • '+id
 if(room===-7){
 let n=nodeAt(),i=nearLever()
 msg=storage?'Space • '+(story.stage===4?'Clary':'Rat King'):!story.intro&&story.stage<3?'Space • Fritz':(i>=0?'Space • '+section[i]+' ↻ '+rotors[i].map(j=>'ABCD'[j]).join('+'):n===2?(hu?'Space • Raktár':"Space • Storage"):(hu?'Clary kiszabadítása':"Rescue Clary"))+'  |  '+switches.filter((_,k)=>floorState.m&1<<k).length+(hu?'/8  •  M térkép  •  H segítség':"/8  •  M map  •  H guide")
 if(guiding&&!storage)msg='◆ '+guideText+'  |  '+(Math.hypot(x-guideGoal[0],y-guideGoal[1])<72?'Space • ':'')+(hu?'H • Útjelzés ki':"H • Hide guide")
 }
 if(story.stage===4&&!story.welcomed&&room===-7&&storage)msg=(hu?'◆ Kísérd Fritzet az Akadémiára • ↓ Kijárat':"◆ Escort Fritz to the Academy • ↓ Exit")
 if(story.stage===4&&!story.welcomed&&room!==-7)msg=(hu?'◆ Kísérd Fritzet az Akadémiára • portál délen':"◆ Escort Fritz to the Academy • portal to the south")
 const challenger=challengeNear();if(challenger)msg='Space • '+challenger+L(' – Kihívás',' – Challenge')
 drawPrize();if(nearPrize())msg=(hu?'Space • Kártya felvétele · ':"Space • Pick up card · ")+nearPrize().card.title
 cityVoices(performance.now()/1000)
 const voice=!atGym(x,y)&&!challenger&&!homeUse&&localSpeaker();if(voice)msg='Space • '+(voice[0]||(hu?'Beszélgetés':'Talk'))
 if(hu)msg=msg.replaceAll('Space','Szóköz');if(hud.textContent!==msg)hud.textContent=msg
}
let partnerRoom=null,partnerTrail=[],companion=null,welcoming=false
function welcome(){
 welcoming=true;story.uniform=true;portraits.Fritz='academy-fritz';commit()
 conversation([['Peppermint',(hu?'Fritz! Isten hozott az Akadémián! Clary már megírta, hogy mindketten épségben kijutottatok.':"Fritz! Welcome to the Academy! Clary wrote to say you both made it out safely.")],['Fritz',(hu?'Azt is megírta, hogy négyszer kopogott, mire végre meghallottam? Azt hittem, csak a kisvasút zakatol.':"Did she mention she had to knock four times before I heard her? I thought it was the toy train.")],['Peppermint',(hu?'Azt írta, hogy remek páros vagytok. Hogy érzed magad az új egyenruhában?':"She said you make a great team. How does your new uniform feel?")],['Fritz',(hu?'Kicsit szokatlan. De a paklim pont elfér a zsebében. Mikor kezdődik az első edzés?':"A little strange. But my deck fits perfectly in the pocket. When do we start training?")],['Peppermint',(hu?'Amint készen álltok! Mostantól együtt járhatjátok be az Akadémiát.':"Whenever you’re ready! You can explore the Academy together now.")]],()=>{
 story.welcomed=true;welcoming=false;teaRequest()
 })
}
function partnerFrame(t,hero){
 if(story.stage<4||room===-7)return hero()
 if(story.uniform)portraits.Fritz='academy-fritz'
 if(room===0&&withChase()&&story.island===4&&!story.afterSea&&!modal.open)chaseWelcome()
 if(room>=0&&!welcoming&&!modal.open){if(!story.welcomed)welcome();else if(!story.tea)teaRequest()}
 if(story.solo)return hero()
 if(room===HOME){partnerRoom=HOME;allyArt(408,584,2,t,0);talkBubble({x:408,y:584},t,!!localSpeaker());hero();return}
 if(room!==partnerRoom||!companion||Math.hypot(companion.x-x,companion.y-y)>240){
  partnerRoom=room;partnerTrail=[]
  companion={x:x+(x>W-150?-64:64),y:y+8,face:2,step:0}
 }
 let tail=partnerTrail.at(-1)
 if(!tail||Math.hypot(x-tail.x,y-tail.y)>3)partnerTrail.push({x,y,face,step})
 let advanced=false
 while(partnerTrail.length>1&&(Math.hypot(x-partnerTrail[0].x,y-partnerTrail[0].y)>(Math.abs(x-partnerTrail[0].x)<45?139:75)||partnerTrail.length>52)){
  companion=partnerTrail.shift();advanced=true
 }
 const f=room===HOME&&(homeUse==="WC"||homeUse==="Kád")?{x:756,y:684,face:3,step:0}:companion
 const front=f.y>y
 if(front)hero()
 allyArt(f.x,f.y,f.face,t,advanced?f.step:0)
 if(!front)hero()
}
const fritzSuit=document.getElementById('fritz-suit')
const suitParts=[
 [[80,60,360,338],[550,60,185,334],[940,52,202,359]],
 [[122,451,270,350],[551,456,178,343],[929,455,242,351]],
 [[77,848,368,359],[561,855,177,349],[946,851,175,364]]
]
function academyOutfit(row,swing){
 const side=row===1
 function piece(part,u,v,w,h,ang=0,flip=1){
  if(!fritzSuit.naturalWidth)return
  c.save();c.translate(u,v);c.rotate(ang);c.scale(flip,1)
  c.drawImage(fritzSuit,...suitParts[row][part],-w/2,-5,w,h);c.restore()
 }
 for(let k of [-1,1])piece(2,side?k*4:k*10,-29-(side?0:Math.max(0,k*swing)*6),side?21:18,34,side?k*swing*.56:0,side?1:k)
 c.translate(0,-Math.abs(swing)*2)
 function sleeve(k){piece(1,side?-k*5:k*19,-56,18,35,side?k*swing*.6:-k*(.19+swing*.12),side?1:row===2?k:-k)}
 sleeve(-1)
 if(row===2)sleeve(1)
 piece(0,0,-64,side?33:44,44)
 if(row!==2)sleeve(1)
}


// Tea leaves • Cinnamon Roll
const L=(h,e)=>hu?h:e
const winterAtlas=new Image(),toyAtlas=document.getElementById('bunny-parts')
winterAtlas.src='winter-parts.png'
const wearingD=()=>story.partner==='Dimitri'&&story.tea>=2
const magic=window.winterMagic=()=>story.tea===2||story.tea===3
const rows=[[5,249],[251,510],[513,753],[757,986],[992,1240]]
const dHeads=document.getElementById('d-heads')
function dimitriHead(view,crown){
 if(!dHeads.naturalWidth)return
 const h=crown?66:57
 c.drawImage(dHeads,[100,572,1058][view],crown?508:71,390,crown?424:365,view===1?-33:-32,-56-h,64,h)
}
let dormResident
function syncDorm(enter=false){
 if(room!==16)return
 if(enter)dormResident=people.find(p=>p.name==='Dimitri')
 people=people.filter(p=>p.name!=='Dimitri')
 if((story.solo||!wearingD())&&dormResident)people.push(dormResident)
}
function partnerSkin(){return withChase()?['#ba6045','#f5a570']: wearingD()?['#ba694b','#ffbb81']:['#ac5a3d','#ffc18b']}
function bathHead(d){
 const view=d===0?2:d%2?1:0
 if(withChase()){c.save();c.translate(0,-80);seaHead('Chase',d);c.restore();return}
 if(wearingD()){c.save();if(view===1)c.scale(-1,1);dimitriHead(view,false);c.restore()}
 else if(rig.naturalWidth)c.drawImage(rig,...crops[view][0],-31,-111,62,62)
}
const turnAtlas=new Image(),dormAtlas=new Image()
turnAtlas.src='turn-parts.png';dormAtlas.src='academy-d-parts.png'
function costume(row,u,v,d,t,stride=0,academy=false,holding=false){
 const side=d%2,back=d===0,view=back?2:side?1:0,s=Math.sin(stride),b=1.3*Math.sin(t*2.7)-Math.abs(s)*2
 const toy=row===1,bear=row===3,knight=row===0
 c.save();c.translate(u,v);c.scale(d===3?-1:1,1)
 if(bear)c.scale(1.25,1.25)
 oval(0,0,bear?34:24,7,'#26193455')
 function part(sheet,src,xx,yy,w,h,ang=0,dir=1){
  if(!sheet.naturalWidth)return
  c.save();c.translate(xx,yy);c.rotate(ang);c.scale(dir,1)
  c.drawImage(sheet,...src,-w/2,-4,w,h);c.restore()
 }
 const toyCuts=[[46,16,427,453],[550,16,410,450],[1047,16,415,451],[139,512,317,476],[650,515,248,467],[1111,512,254,481]]
 const dormCuts=[[58,43,305,305],[411,46,305,305],[740,45,313,303],[1183,70,139,282],[130,407,154,255],[458,402,128,266],[831,404,145,263],[1088,430,344,231],[133,735,146,318],[465,735,159,318],[828,735,151,318],[1190,735,130,300]]
 function piece(i,...args){
  if(toy)return part(toyAtlas,toyCuts[i],...args)
  const [y0,y1]=rows[row],xs=bear?[0,263,480,697,945,1095,1254]:row===4?[0,263,477,714,946,1095,1254]:[0,263,499,710,946,1095,1254]
  part(winterAtlas,[xs[i],y0,xs[i+1]-xs[i],y1-y0],...args)
 }
 function turn(i,...args){
  const y0=[8,316,632,941][row],x0=[bear?35:70,389,729,988][i]
  part(turnAtlas,[x0,y0,[bear?312:250,238,137,170][i],299],...args)
 }
 function leg(k){
  const x=k*(side?3:bear?12:9),r=side?k*s*.52:-k*.035
  if(knight&&!side){
   const lift=Math.max(0,k*s)
   const height=39-7*lift
   if(back)turn(2,x,-34,19,height,r)
   else piece(5,x,-33,21,height-1,r,-k)
   return
  }
  if(academy)part(dormAtlas,dormCuts[8+view],x,-33,side?21:17,38,r)
  else if(view&&row<4)turn(side?3:2,x-(side?3:0),-34,side?24:19,39,r)
  else piece(5,x,-33,bear?24:21,38,r,toy?k:-k)
 }
 function arm(k){
  if(row===4){
   if(side&&k<0)return
   piece(4,side?0:11*k,-61,21,39,side?k*s*.46:-k*.23,-k)
   return
  }
  const x=side?k*2:k*(bear?25:knight?16:18),angle=side?k*s*.6:-k*(.12+s*.13)
  if(academy){
   if(holding&&k===-1)return
   c.save();c.translate(side?0:k*18,-56);c.rotate(angle)
   limb(1,0,22,15,15,'#ffbb81',k>0)
   limb(0,0,-5,17,32,'#23509e',k>0)
   c.restore()
  }
  else piece(4,x,-59,bear?24:20,40,angle,side?(toy?-1:1):-k)
 }
 function body(){
  if(row===4){
   // Cut the bodice at the sash, excluding the fixed sleeves and peplum.
   c.save();if(side)c.scale(.77,1)
   c.translate(-22,-71);c.scale(.20,.20)
   c.clip(new Path2D('M75 14 H145 L144 50 Q175 87 154 118 L148 147 L154 165 Q112 180 66 165 L73 147 L65 118 Q43 87 76 50Z'))
   c.drawImage(winterAtlas,714,992,232,248,0,0,232,248)
   c.restore();return
  }
  if(academy){
   if(side){
    c.save();c.beginPath();c.rect(-12,-69,11,42);c.clip();part(dormAtlas,dormCuts[5],0,-65,23,42);c.restore()
    shape('M-2 -66 Q12 -68 12 -52 L12 -29 L-2 -29Z',volume(13,'#302c43','#151322'),ink)
    box(-2,-42,14,6,'#603b35',1,ink)
   }else part(dormAtlas,dormCuts[4+view],0,-65,34,42)
  }
  else if(view&&row<4)turn(side?1:0,side?(toy?5:9):0,-65,side?(toy?42:46):bear?65:toy?43:53,toy?44:60)
  else piece(3,0,-66,bear?64:knight?49:45,46)
 }
 if(!side&&!back&&!academy&&(knight||row===2)){
  shape('M-16 -43 L16 -43 L21 -12 Q0 -7 -21 -12 Z',grad(-43,33,knight?'#6575aa':'#132d63',knight?'#c5cef0':'#315eb2'),gold)
  for(let k of [-1,1]){c.save();c.scale(k,1);shape('M9 -44 Q17 -49 18 -34 L26 -8 L12 -14 Z',knight?'#f8f5ff':'#3055a8',gold);c.restore()}
 }
 if(row!==4){
  leg(-1)
  if(!side||knight)leg(1)
 }
 c.translate(0,b)
 if(row===4){
  c.save()
  if(side)c.scale(.86,1)
  const skirt='M-8 -39 C-19 -34 -31 -32 -36 -14 Q-42 -5 -35 -3 Q-19 3 0 1 Q23 3 36 -4 Q41 -6 36 -14 C31 -32 19 -34 8 -39 Z'
  shape(skirt,grad(-46,49,'#b4b1ce','#fffafa'),'#49334e')
  c.clip(new Path2D(skirt))
  for(let i=-3;i<=3;i++){
   c.save();c.translate(i*8,-7);c.rotate(i*.13)
   shape('M-3 -32 Q-1 -14 -6 0 Q0 4 6 0 Q1 -15 3 -32',grad(-32,35,'#c7c7e0','#fffaf6'))
   c.restore()
  }
  for(let i=-4;i<=4;i++){
   const h=-6-i*i*.21
   oval(i*8,h,4.6,3,'#fcf5ff','#b4a1ba');oval(i*8,h-3,1.5,1.5,gold)
  }
  shape('M-29 -27 Q-13 -13 0 -29 Q13 -13 29 -27 Q13 -9 0 -23 Q-13 -9 -29 -27','#768cca')
  c.restore()
 }
 arm(-1)
 if(back)arm(1)
 body()
 if(side&&!knight&&row!==4){
  c.save();c.beginPath();c.rect(-40,-31,80,40);c.clip();leg(1);c.restore()
 }
 if(!back)arm(1)
 if(row===2)dimitriHead(view,!academy)
 else if(knight){
  // The face sits to the right of the plume in the front view.
  const [offset,width,height]=[[-10,84,81],[7,86,81],[0,69,76]][view]
  piece(view,offset,-52-height,width,height)
 }else if(toy)piece(view,[-4,-2,-2][view],-125,64,72)
 else piece(view,0,-113,62,61)
 c.restore()
}
let plazaGuests=[]
function populatePlaza(){
 plazaGuests=[]
 if(magic()||room===-11)return
 const chat={
  '-8':[L('A könyvesboltban ma dedikálás van. Már reggel a lépcsőig ért a sor.','There’s a book signing today. The queue reached the stairs this morning.'),L('A fahéjas csigát az emeletről hoztam. Még meleg!','I got this cinnamon roll upstairs. It’s still warm!')],
  '-9':[L('A próbafülkében felejtettem a sálamat. Remélem, még meglesz.','I left my scarf in the fitting room. I hope it’s still there.'),L('A kávézóban kérj egy kis mézet a teádhoz.','Ask for a little honey with your tea at the café.')],
  '-10':[L('A pultnál éppen most őrlik a kávét. Érzed?','They’re grinding coffee at the counter. Can you smell it?'),L('A narancshéjas fekete tea a kedvencem. Neked is töltsek?','Black tea with orange peel is my favourite. Would you like a cup?')]
 }[room]
 for(let j=0;j<4;j++)plazaGuests.push({name:room===-10?L('Kávézó vendége','Café guest'):L('Vásárló','Shopper'),n:(j*2-room+2)%9,x:[410,835,955,298][j],y:[347,593,644,711][j],d:j%2?1:-1,phase:j,pace:37+j*4,line:j===0?chat[0]:null})
 for(let [j,u] of [260,1060].entries())plazaGuests.push({name:L('Teázó ember','Man drinking tea'),n:j?5:3,x:u,y:450,d:0,phase:0,seated:true,line:j?null:chat[1]})
}
function plazaVoice(){
 return room>=-11&&room<=-8&&!magic()&&plazaGuests.find(p=>p.line&&Math.hypot(p.x-x,p.y-y)<142)
}
function plazaFloor(){
 const shade=c.createLinearGradient(0,225,0,H)
 shade.addColorStop(0,'#1a0d39a1');shade.addColorStop(.26,'#4221391e');shade.addColorStop(.62,'#fff2b110');shade.addColorStop(1,'#37153545')
 c.fillStyle=shade;c.fillRect(0,225,W,H-225)
 for(const u of [260,1060]){
  const ground=c.createRadialGradient(u,552,5,u,552,163)
  ground.addColorStop(0,'#2c16386b');ground.addColorStop(1,'#2c163800')
  c.fillStyle=ground;c.fillRect(u-164,388,328,328)
 }
}
function seatedGuests(t){
 for(const p of plazaGuests)if(p.seated){
  box(p.x-39,p.y-78,78,68,'#743648',20,gold)
  civilian(p,t)
  const sip=Math.max(0,Math.sin(t*1.3+p.n))**3
  const mugY=p.y-33-19*sip
  oval(p.x+12,mugY,6,6,cream,ink)
  box(p.x-10,mugY-6,21,14,cream,5,ink)
  oval(p.x,mugY-5,10,4,'#965331',cream)
  oval(p.x+14,mugY+2,5,5,p.n===3?'#784335':'#ad6647',ink)
 }
}
function plazaActors(t,dt){
 for(const p of plazaGuests)if(!p.seated&&!modal.open&&!dialogue){
  const inset=p.y<625?390:105;if(p.x<inset||p.x>W-inset)p.d=p.x<inset?1:-1
  if(Math.hypot(p.x-x,p.y-y)>65||p.d*(x-p.x)<0){p.x+=p.d*p.pace*dt;p.phase+=dt*5}
 }
 for(const p of [...plazaGuests.filter(p=>!p.seated),{x,y,hero:true}].sort((a,b)=>a.y-b.y)){
  if(p.hero)boy({x,y,face,step},t);else civilian(p,t)
 }
 for(const p of plazaGuests)if(p.line)talkBubble(p,t,p===plazaVoice())
}
function allyArt(u,v,d,t,stride){
 if(room===19)return drawBoy({name:'BathAlly',skin:partnerSkin(),x:u,y:v,face:d,step:stride},t)
 if(withChase())return seaActor('Chase',u,v,d,t,stride,story.dressC?'academy':'')
 if(wearingD())costume(2,u,v,d,t,stride,story.dressD)
 else puppet([2,1,0,1][d],u,v,t,stride,d===1)
}
function wardrobe(){
 if(room===-13)return panel('Island Paradise',L('A próba után újra átöltözhetsz.','You can change again after the trial.'),{OK:null})
 const opts={}
 for(const [id,title,ok] of [['academy','Academy',true],['toy','Living Toy',story.stage>=2],['winter','Winter Ball',story.tea>=2],['island','Island Paradise',story.island>=2]]){
  if(ok)opts[(id===(story.outfit||'academy')?'✓ ':'')+title]=()=>{story.outfit=id;commit()}
 }
 opts[L('Partner','Partner')]=partnerMenu
 opts[L('Bezárás','Close')]=null
 panel(L('Ruhatár','Wardrobe'),L('Válassz ruhát a főhősnek.','Choose your outfit.'),opts)
}
function partnerMenu(){
 if(room===-13)return panel('Chase',L('A szigeten együtt kell maradnotok.','Stay together on the island.'),{OK:null})
 const opts={},active=story.solo?L('Egyedül','Solo'):withChase()?'Chase':wearingD()?'Dimitri':'Fritz'
 function choice(name,theme){
  for(const outfit of ['Academy',theme]){
   const uniform=outfit==='Academy',isD=name==='Dimitri'
   if(name==='Chase'&&uniform&&story.island<5)continue
   const current=active===name&&uniform===!!(name==='Chase'?story.dressC:isD?story.dressD:story.uniform)
   opts[(current?'✓ ':'')+name+' · '+outfit]=()=>{
    story.solo=false;story.partner=name;if(name==='Chase')story.dressC=uniform;else if(isD)story.dressD=uniform;else story.uniform=uniform
    partnerRoom=null;syncDorm();setPortraits();commit()
   }
  }
 }
 if(story.stage>=2){
  opts[(story.solo?'✓ ':'')+L('Egyedül','Solo')]=()=>{story.solo=true;partnerRoom=null;syncDorm();setPortraits();commit()}
  if(story.tea<4||!story.tea){
   const name=withChase()?'Chase':wearingD()?'Dimitri':'Fritz'
   opts[(story.solo?'':'✓ ')+name]=()=>{story.solo=false;partnerRoom=null;syncDorm();setPortraits();commit()}
  }
 }
 if(story.tea>=4){choice('Fritz','Dollmaster');choice('Dimitri','Winter Ball');if(story.island>=4)choice('Chase','Island Paradise')}
 opts[L('Vissza','Back')]=pause
 panel(L('Partnercsere','Change partner'),story.stage<2?L('Még nincs partnered.','No partner yet.'):L('Jelenlegi partnered: ','Current partner: ')+active,opts)
}
function setPortraits(){
 Object.assign(portraits,{Chase:withChase()&&story.dressC?'ip-academy-chase':'ip-chase',Brody:'ip-brody',Magnus:'wb-magnus',Rebeccah:'wb-rebeccah',Dimitri:!story.solo&&wearingD()&&!story.dressD?'wb-dimitri':'academy-dimitri',Fritz:story.uniform?'academy-fritz':'lt-fritz'})
}
function teaRequest(){
 story.tea=1;commit()
 conversation([['Peppermint',L('Még egy szívességet kérnék. Dimitri teafűért indult a Palmsky Plázába, de azóta sem ért vissza.','One more favour. Dimitri went to Palmsky Plaza for loose-leaf tea and hasn’t come back.')],['Te',L('Merre keressem?','Where should I look?')],['Peppermint',L('A Városi parknál menj be a plázába. Az emeleten van a Cinnamon Roll. Segíts neki hazahozni a teafüvet!','Enter the mall by City Park. Cinnamon Roll is upstairs. Please help him bring the tea back!')]])
}
function teaTask(){
 if(story.tea===5)return seaTask()
 return [null,L('Városi park • Pláza → emelet → Cinnamon Roll','City Park • Plaza → upstairs → Cinnamon Roll'),L('Vezesd át Dimitrit a jégen!','Guide Dimitri across the ice!'),L('Cinnamon Roll • Hívd ki Magnust!','Cinnamon Roll • Challenge Magnus!'),L('Vidd a teafüvet Peppermint irodájába!','Bring the tea to Peppermint’s office!'),L('A tea elkészült • Esc – Ruhatár','Tea is served • Esc – Wardrobe')][story.tea]
}
function cafeEvent(){
 story.tea=2;story.outfit='winter';story.partner='Dimitri';story.dressD=false;partnerRoom=null;setPortraits();commit()
 fade=1
 conversation([['Te',L('A fahéj illata… Hová tűnt a pult? Ezek esküvői harangok?','That cinnamon smell… Where did the counter go? Are those wedding bells?')],['Dimitri',L('Futás! Magnus a lányához akar adni. Én csak egy zacskó teáért jöttem!','Run! Magnus wants me to marry his daughter. I only came for a bag of tea!')],['Magnus',L('Dimitri! A vendégek megérkeztek, a hintó vár. Rebeccah, fogd meg a kezét!','Dimitri! The guests are here and the carriage awaits. Rebeccah, take his hand!')],['Rebeccah',L('Apa, egyikünk sem akarja ezt! Dimitri, a jégen át eljuthattok az oltárhoz. Ott törhetitek meg a varázst.','Father, neither of us wants this! Cross the ice to the altar. You can break the spell there.')],['Fritz',L('Én vigyázok a kijáratra. Dimitri, most te következel!','I’ll guard the exit. Your turn, Dimitri!')],['Dimitri',L('Mutasd az utat! A jégen csak a falnál tudunk megállni.','Lead the way! Only a wall can stop us on the ice.')]])
}
function challenge(){
 speak('Magnus',L('Ha legyőztök, lefújom az esküvőt. Áll az alku?','Beat me and I’ll call off the wedding. Deal?'),{[L('Párbaj Dimitrivel','Duel alongside Dimitri')]:()=>parent.campaignBattle(window,true),[L('Később','Later')]:null})
}
const iceMap=["###############","#....#...#..#.#","#.............#","#.#.#....#....#","#....#....#.###","#..##....#..#.#","#.......##.##.#","#.......#...#.#","#.###..##....##","#..#..........#","####.....#....#","#.....#..#....#","###############"]
const tile=i=>i*80+40
let sliding=null,iceUndo=[],iceHint='',cafeTime=0
function glide(i,j,d){
 const [dx,dy]=dirs[d]
 while(iceMap[j+dy][i+dx]==='.'){i+=dx;j+=dy}
 return [i,j]
}
function iceRoute(){
 const queue=[[Math.floor(x/80),Math.floor(y/80),'']],seen=new Set()
 for(const [i,j,p] of queue){
  if(i===13&&j===1)return p
  if(seen.has(j*15+i))continue
  seen.add(j*15+i)
  for(let d=0;d<4;d++)queue.push([...glide(i,j,d),p+d])
 }
}
function iceControl(code){
 if(sliding)return
 if(code==='KeyH'){
  let path=iceRoute();iceHint=path?'◆ '+'↑←↓→'[path[0]]:L('U • Vissza','U • Undo')
 }else if(code==='KeyU'&&iceUndo.length){[x,y]=iceUndo.pop();iceHint=''}
 else if(code==='KeyR'){x=tile(1);y=tile(11);iceUndo=[];iceHint=''}
}
function iceMove(dt){
 if(!sliding&&held.length){
  face=held.at(-1);held=[]
  const [i,j]=glide(Math.floor(x/80),Math.floor(y/80),face)
  if(tile(i)===x&&tile(j)===y)return
  iceUndo.push([x,y]);sliding=[tile(i),tile(j)];iceHint=''
 }
 if(!sliding)return
 const [u,v]=sliding,dist=Math.hypot(u-x,v-y),r=Math.min(1,dt*530/dist)
 x+=(u-x)*r;y+=(v-y)*r
 if(r===1){
  sliding=null;held=[]
  if(x===tile(13)&&y===tile(1)){story.tea=3;commit();mallEnter(-10);challenge()}
 }
}

function mallEnter(id,down=false){
 room=id;W=id===-11?1200:1320;H=id===-11?1040:880;held=[];step=0;face=0;fade=1;partnerRoom=null
 people=[];blocks=[];seats=[];doors=[];resting=null;dialogue=null;talk.hidden=true
 x=660;y=720
 if(down){x=down===2?660:1110;y=382;face=2}
 if(id===-11){x=tile(1);y=tile(11);sliding=null;iceUndo=[];iceHint=''}
 document.querySelector('header small').textContent=L('PALMSKY PLÁZA','PALMSKY PLAZA')
 document.querySelector('header span').textContent=id===-8?L('Földszint','Ground floor'):id===-9?L('Emelet','Upper floor'):id===-10?'Cinnamon Roll':L('Jégfolyosó','Ice Gallery')
 document.querySelector('footer').textContent=id===-11?L('H • Tipp   U • Vissza   R • Újra   Space • Kijárat a rajtnál','H • Hint   U • Undo   R • Reset   Space • Exit at start'):'Space • '+L('Belépés','Enter')+'    Esc • '+L('Ruhatár','Wardrobe')
 populatePlaza()
 if(id===-10){
  cafeTime=performance.now()
  if(story.tea===1)cafeEvent()
  else if(story.afterBall){
   story.afterBall=false;commit()
   conversation([['Magnus',L('Megígértem. Nincs esküvő. Bocsáss meg, Rebeccah.','A promise is a promise. No wedding. I’m sorry, Rebeccah.')],['Rebeccah',L('Végre! És nézzétek, visszatért a kávézó!','At last! Look, the café is back!')],['Dimitri',L('Itt a teafű. Most már számíthatsz rám is. A pult mellett hagytam neked egy lapot.','Here’s the tea. You can count on me from now on. I left you a card by the counter.')]])
  }
 }
}
function mallDoor(){
 if(room===-11)return !sliding&&x===tile(1)&&y===tile(11)?[L('Vissza','Back'),()=>mallEnter(-10)]:null
 if(y>693&&Math.abs(x-660)<112)return [L('Kijárat','Exit'),()=>{
  if(room===-8){enterCity(3);x=768*cityScale;y=466*cityScale;face=2}
  else if(room===-9)mallEnter(-8,true)
  else mallEnter(-9,2)
 }]
 if(room!==-10&&x>985&&y<430)return [room===-8?'↑':'↓',()=>mallEnter(room===-8?-9:-8,true)]
 if(y<410&&Math.abs(x-660)<132){
  if(room===-9)return ['Cinnamon Roll',()=>mallEnter(-10)]
  if(room===-10&&story.tea===2)return [L('Jéglabirintus','Ice maze'),()=>mallEnter(-11)]
  if(room===-10&&story.tea===3)return ['Magnus',challenge]
 }
}
function mallMove(a,b){
 if(a<62||a>W-62||b<286||b>H-62)return
 if(Math.abs(a-660)<95&&b>798||b<294&&(room===-9&&Math.abs(a-660)<105||room!==-10&&a>1000)){
  const door=mallDoor();if(door){door[1]();return}
 }
 if([260,1060].some(u=>Math.hypot((a-u)/118,(b-511)/99)<1))return
 x=a;y=b;step+=.22
}
function mallScene(t,dt){
 const ice=room===-11,cafe=room===-10,frozen=magic()&&(!cafe||performance.now()-cafeTime>460)
 const dark=frozen?'#1f3454':cafe?'#633739':'#293453',metal='#f5cb78'
 if(ice){
  for(let j=0;j<13;j++)for(let i=0;i<15;i++){
   let u=i*80,v=j*80,wall=iceMap[j][i]==='#'
   box(u,v,80,80,(i+j)%2?'#a1dee9':'#bde8f6',0,'#eaffff')
   if(wall){
    box(u+1,v-18,78,98,'#3777a9',10,'#244974')
    box(u+2,v-30,76,80,grad(v-30,80,'#ebffff','#5daade'),11,'#ebffff')
    emblem('❄',u+40,v+10,'#ffffffaa',32)
   }else{box(u+15,v+14,25,2,'#ffffff88');box(u+31,v+20,17,2,'#ffffff99')}
  }
  label(L('KIJÁRAT','EXIT'),tile(1),tile(11)+32);oval(tile(13),tile(1),36,23,metal,cream);label('Magnus',tile(13),tile(1)-38)
 }else{
  box(0,0,W,H,dark)
  for(let j=0;j<9;j++)for(let i=0;i<16;i++){
   box(i*84,221+j*80,84,80,(i+j)%2?frozen?'#8597af':'#e4c4a4':frozen?'#b9cade':'#f6dfbf',0,'#ffffff55')
  }
  box(510,212,300,670,frozen?'#9a2341':cafe?'#884643':'#465478',3,metal)
  for(let i of [525,795])box(i,214,3,666,metal)
  plazaFloor()
  for(let k=0;k<3;k++){
   const u=220+440*k
   box(u-198,32,396,201,'#190f31',17,metal)
   for(let j=-1;j<=1;j++){
    box(u-176+j*117+116,70,113,151,grad(70,151,frozen?'#354e81':'#b77860','#ffdb95'),9,metal)
    for(let n=0;n<3;n++){
     let z=u+j*117-43+30*n
     box(z,180-n*6,25,40+n*6,['#7a3955','#4f7d87','#73482f'][n],4,ink);box(z+10,181-n*6,4,36+n*6,metal)
    }
   }
   for(let d of [-1,1]){box(u+d*194-13,18,26,232,'#fce5cc',5,metal);box(u+d*194-20,227,40,28,metal,4,ink)}
   const sign=cafe?(frozen?['❄','Winter Ball','❄']:[L('KÁVÉ','COFFEE'),'Cinnamon Roll','TEA']):room===-9?['Maison Rose','Cinnamon Roll','↓  1F']:[L('KÖNYVEK','BOOKS'),L('PALMSKY PLÁZA','PALMSKY PLAZA'),'↑  2F']
   box(u-183,25,366,57,dark,14,metal);emblem(sign[k],u,55,cream,26)
   if(frozen)for(let f=-4;f<=4;f++){oval(u+f*39,89+20*Math.cos(f*.7),24,13,'#22584b');oval(u+f*39,98+20*Math.cos(f*.7),6,7,f%2?metal:'#da4256')}
  }
  if(!cafe){
   for(let i=0;i<9;i++)box(1007,123+21*i,199,22,i%2?'#526078':'#697c90',4,cream)
   for(let u of [996,1204])box(u,110,13,215,metal,5,ink)
   if(room===-9){box(567,89,186,159,'#6c3643',18,metal);for(let u of [580,666])box(u,104,75,133,'#a6d8d6',8,metal);label('Cinnamon Roll',660,266)}
   else {oval(660,470,104,42,dark,metal);oval(660,461,100,37,'#79d7de',cream);for(let i=-2;i<=2;i++)oval(660+i*25,441-23*Math.cos(t*3+i),6,12,cream)}
  }else if(!frozen){
   box(363,181,595,107,'#6f3b2b',9,metal);box(350,170,620,49,'#eba974',14,ink)
   for(let i=0;i<9;i++){let u=409+62*i;oval(u,190,24,14,'#f9e4c2');oval(u,186,18,11,'#aa582c',cream);oval(u,185,10,6,'#cb7430',cream)}
  }else{
   for(let i=0;i<13;i++)oval(660+148*Math.cos(i*Math.PI/12),238-134*Math.sin(i*Math.PI/12),27,28,i%2?'#fbf2da':'#c54661',metal)
   costume(3,530,313,2,t);costume(4,795,319,2,t);label(story.tea===2?'❄  '+L('Jégfolyosó','Ice Gallery'):'Magnus',660,273)
  }
  if(!magic())seatedGuests(t)
  for(const u of [260,1060]){
   oval(u,554,118,55,'#301d3944');box(u-19,480,38,86,dark,6,metal)
   oval(u,492,112,54,dark,metal);oval(u,477,113,55,cafe?'#f7e3dd':'#936249',metal)
   for(const k of [-1,1]){oval(u+k*60,478,23,13,cream,ink);oval(u+k*60,469,15,9,'#633a25',cream)}
   if(frozen){for(let j=0;j<3;j++){oval(u,459-32*j,61-j*14,32,'#235845',metal);oval(u-20+j*17,458-32*j,8,8,'#e34854')}emblem('★',u,350,metal,34)}
  }
  label('↓ '+(room===-8?'Palmsky':room===-9?L('Földszint','Ground floor'):L('Pláza','Plaza')),660,807)
 }
 if(frozen&&!ice){
  for(let u of [383,937]){
   for(let j=0;j<4;j++){
    const v=337+j*76
    box(u-47,v,94,32,'#55302c',6,ink);box(u-44,v+4,88,6,metal)
    oval(u,v-3,16,8,'#285643');oval(u-6,v-7,6,5,'#ce3046');oval(u+5,v-8,6,5,cream)
   }
  }
  for(const u of [486,834]){
   box(u-3,315,6,52,metal,2);oval(u,367,14,4,metal,ink)
   for(let k=-1;k<=1;k++){box(u-20,324,40,3,metal);box(u+k*18-3,294+7*Math.abs(k),6,26,cream);oval(u+k*18,288+7*Math.abs(k),4,7+Math.sin(t*5+k),metal)}
  }
 }
 if(frozen||ice)for(let i=0;i<88;i++)oval((i*179+15*Math.sin(i+t))%W,(i*73+35*t)%H,2,2,'#ffffffbc')
 if(!ice&&!magic())plazaActors(t,dt);else boy({x,y,face,step},t)
}
const seaSheets=['heads','body','parts'].map(file=>{const im=new Image();im.src='sea-'+file+'.png?v=island2';return im})
const seaHeads=[
 [[75,14,302,382],[438,16,374,383],[870,16,318,382]],
 [[56,405,342,424],[419,405,394,424],[844,405,353,424]],
 [[46,843,351,403],[434,843,368,403],[854,843,349,403]]
]
const seaBodies=[
 [[37,12,386,400],[466,12,323,400],[823,12,395,400]],
 [[74,423,324,407],[494,423,242,407],[858,423,329,407]],
 [[48,838,369,389],[483,838,270,389],[834,838,378,389]],
 [[48,21,379,392],[510,21,241,392],[823,21,391,392]]
]
function seaPart(sheet,crop,u,v,w,h){
 if(seaSheets[sheet].naturalWidth)c.drawImage(seaSheets[sheet],...crop,u,v,w,h)
}
function islandHeroHead(view){
 // Use the Academy face and hair beneath the summer cap.
 c.save()
 c.translate(0,83)
 heroHead([2,3,0][view])
 c.restore()
 c.save()
 const cap=[
  'M-29 -40 H29 V-6 Q0 -20 -29 -6Z',
  'M-33 -40 H33 V-7 L16 -13 L-33 -6Z',
  'M-31 -40 H31 V-7 Q0 -4 -31 -7Z'
 ][view]
 c.clip(new Path2D(cap))
 const w=view===1?68:56
 seaPart(0,seaHeads[0][view],-w/2,-34,w,61)
 c.restore()
 if(view===2)return
 const glass=grad(-1,11,'#17243ddd','#445175bf')
 if(view===1)box(-6,-1,22,3,'#201e28',1)
 else box(-5,0,10,3,'#201e28',1)
 for(const j of view===1?[1]:[-1,1]){
  const a=view===1?17:j*10
  box(a-7,-3,14,10,glass,4,'#191725')
  poly('#a7edffad',a-5,-1,a-1,-1,a-4,2,a-6,2)
 }
}
function islandRearLeg(mc,uniform,lift){
 if(uniform){
  box(-6,0,12,31,volume(6,'#42364d','#241c32'),4,'#201827')
  box(-7,27,14,8,'#251d30',3,ink)
  box(-6,32,12,3+lift*3,'#151120',1)
  return
 }
 const w=mc?5.5:6.5
 c.save();c.scale(w/7,1)
 shape('M-7 0 L7 0 Q9 7 6 14 C9 21 5 24 5 30 Q7 35 0 35 Q-7 35 -5 30 C-5 24 -9 21 -6 14 Q-9 7 -7 0Z',volume(8,'#ffb476','#ce693e'),'#652e22')
 shape('M-5 15 Q-2 17 4 14 Q0 19 -5 15','#b35735')
 oval(0,31,5,3,'#ec915a')
 if(mc){
  box(-7,30,14,5+lift*4,'#442736',2)
  box(-7,30,14,2,'#ff79b1',1)
 }else if(lift>.1)oval(0,32,5,2+lift*3,'#dc7949','#8a4329')
 c.restore()
}
function seaFace(row,view){
 if(row===0&&heroHeads.naturalWidth)return islandHeroHead(view)
 const width=view===1?61:row===1?55:51
 seaPart(0,seaHeads[row][view],-width/2,-37,width,63)
}
function seaRaster(row,u,v,d,t,stride,mode){
 const swim=mode==='swim',uniform=mode==='academy',mc=row===0,side=d%2,view=d===0?2:side?1:0,s=Math.sin(stride||0),w=uniform?(side?42:60):side?(mc?45:36):mc?58:row===2?57:50
 c.save();c.translate(u,v);if(d===1)c.scale(-1,1)
 oval(0,0,31,7,'#102b4845')
 const rear=view===2&&!swim,walkingStraight=!side&&!swim
 if(swim){
  c.translate(0,13+Math.sin(t*4)*3);c.rotate(side?.22:0)
  c.save();c.translate(0,-39);c.rotate(.33*Math.sin(t*6));seaPart(2,[842,836,322,386],-19,-5,50,59);c.restore()
 }else for(let j of [-1,1]){
  const phase=j*s,lift=Math.max(0,phase)
  c.save();c.translate(j*(side?3:uniform?9:11),-34)
  if(side)c.rotate(phase*.41)
  else c.scale(1,1-.28*lift+.04*Math.max(0,-phase))
  if(rear)islandRearLeg(mc,uniform,lift)
  else if(uniform){
   box(-6,0,12,32,'#33283e',4,'#211b2e');box(-7,27,side?18:14,8,'#201929',4)
  }else{
   if(!side&&j===1)c.scale(-1,1)
   const cut=mc?(side?[901,427,216,391]:[536,427,163,391]):side?[505,839,217,398]:[160,839,152,398]
   if(mc)seaPart(2,cut,-9,-3,side?22:18,39)
   else{
    // Attach the thigh under the hem and overlap the knee.
    const [sx,sy,sw,sh]=cut
    const l=side?-12:-11,wide=side?27:22
    seaPart(2,[sx,sy,sw,96],l,0,wide,16)
    seaPart(2,[sx,sy+95,sw,sh-95],l,15,wide,21)
   }
  }
  c.restore()
 }
 c.translate(0,1.1*Math.sin(t*3)-Math.abs(s)*1.8)
 const sleeved=mc||uniform
 function arm(j){
  if(view===2&&(mc||row===1)){
   const left=mc?34:uniform?886:458
   c.save();c.translate(j*(mc?18:17),swim?-62:-69)
   if(swim){
    const stroke=Math.sin(t*5)
    c.rotate(j*(Math.PI+.38+.12*stroke))
    c.scale(j,1.08+.09*stroke)
   }else{
    c.rotate(-j*.11)
    c.scale(-j*.9,1+.055*j*s)
   }
   c.imageSmoothingQuality='high'
   seaPart(2,[left,1278,320,970],-10,0,20,39)
   // Local +X is the thumb side. Mirror the whole wrist when reaching up.
   c.translate(mc?.65:uniform?.3:0,37)
   c.lineWidth=.85
   c.strokeStyle='#632e23'
   function handPath(path,color){
    const outline=new Path2D(path)
    c.fillStyle=color;c.fill(outline);c.stroke(outline)
   }
   handPath('M2 2 Q6 2 6 5 L5 7 Q4 8 3 7 Z','#ce7346')
   handPath('M-3.6 0 Q-5.3 2 -5 5 L-4.6 8 Q-4 9 -2.6 9 Q-1.6 10 0 9.5 Q1.6 10 2.5 9.4 Q4.6 9.6 4.7 8 L4.7 4 Q4.5 2 3.4 0',grad(0,10,'#ed9961','#d77643'))
   for(const a of [-2.5,0,2.4]){c.beginPath();c.moveTo(a,7);c.lineTo(a,9);c.stroke()}
   c.restore();return
  }
  c.save();c.translate(side?-4:j*(rear?23:sleeved?20:w*.39),-64)
  if(swim){
   const stroke=Math.sin(t*5)
   if(side){
    c.translate(5,j*4)
    c.rotate(-1.68+j*.24*stroke)
   }else if(view===0){
    c.rotate(j*(.42+.18*stroke))
    c.scale(1.05,.68+.09*stroke)
   }else{
    c.rotate(j*(Math.PI+.38+.12*stroke))
    c.scale(1,1.15+.09*stroke)
   }
  }else if(walkingStraight){
   c.rotate(j*(rear?-.045:.065))
   c.scale(1,1+(rear?.055:.105)*j*s)
  }else c.rotate(j*(.1-s*.52))
  if(side?j<0:rear?j<0:j>0)c.scale(-1,1)
  seaPart(2,[137,428,173,388],-11,-6,23,46)
  if(sleeved){
   const sleeve=uniform?[62,89,116,137]:[49,78,138,140]
   c.save();if(rear)c.scale(-1,1);c.beginPath();c.ellipse(0,4,10,11,0,0,7);c.clip()
   seaPart(uniform?2:1,sleeve,-11,-7,23,23);c.restore()
  }
  c.restore()
 }
 if(rear){arm(-1);arm(1)}
 else if(side)arm(-1)
 const cut=seaBodies[uniform?3:row][view]
 c.save()
 if(sleeved&&!side){
  c.beginPath();c.rect(-18,-80,36,32);c.rect(-36,-48,72,28);c.clip()
 }
 seaPart(uniform?2:1,swim?[cut[0],cut[1],cut[2],300]:cut,-w/2,-79,w,swim?43:56)
 c.restore()
 if(uniform&&side){
  shape('M7 -63 Q18 -62 17 -49 L16 -35 L6 -36 Z',grad(-63,29,'#494058','#211c2b'),'#160e22')
  shape('M8 -61 L10 -61 L8 -39 L16 -37 L16 -35 L6 -37Z','#f4bd4e')
 }
 if(!rear){
  if(!side)arm(-1)
  arm(1)
 }
 if(swim)oval(0,-25,31,5,'#8de8eb66')
 c.translate(0,row===2?-92:-96);seaFace(row,view);c.restore()
}

// Gym Shark and the shipwreck
function withChase(){return !story.solo&&story.partner==='Chase'&&story.island>=2}
function beachChase(){return room===-3&&parent.canChallengePartner(story,'Chase')}
function atGym(a,b){return room===-2&&Math.abs(a/cityScale-220)<82&&b/cityScale<549}
function seaTask(){
 if(room===-13)return story.pearls===3?L('Hívd ki Brodyt a roncsnál!','Challenge Brody at the wreck!'):high?L('Chase • Ússz az arany jellel megjelölt bójához!','Chase • Swim to the buoy marked in gold.'):L('MC • Vedd fel a gyöngyöt apálykor!','MC • Collect the pearl at low tide.')
 if(!story.island)return L('Beszélj Pepperminttel az irodában!','Visit Peppermint in his office.')
 if(story.island<4)return L('Gym Shark • az állomástól balra','Gym Shark • left of the train station')
 if(story.island===4)return L('Kísérd Chase-t az Akadémiára!','Take Chase to the Academy!')
 return L('Chase • A strandon kihívhatod, ha nem kísér.','Chase • Challenge him on the beach when he is off your team.')
}
function seaBrief(){
 if(story.island)return speak('Peppermint',seaTask(),{OK:null})
 story.island=1;commit()
 conversation([['Peppermint',L('Találtam két lehetséges akadémiai jelöltet a Gym Sharkban. Chase és Brody minden edzés után párbajoznak.','I found two potential Academy recruits at Gym Shark. Chase and Brody duel after every workout.')],['Te',L('Merre találom az edzőtermet?','Where is the gym?')],['Peppermint',L('A pályaudvartól balra. Nézd meg, hogyan játszanak együtt!','Left of the station. See how they play together!')]])
}
function chaseWelcome(){
 story.island=5;story.dressC=true;setPortraits();commit()
 conversation([['Peppermint',L('Üdv az Akadémián, Chase! A szabó külön zsebet varrt a napszemüvegednek.','Welcome to the Academy, Chase! The tailor added a pocket for your sunglasses.')],['Chase',L('Akkor már csak egy medence kell az edzésekhez!','Now all I need is a pool for practice!')]])
}
const reefs=['4:1','4:2','4:3','4:5','4:6','4:7','4:8','4:9','8:1','8:2','8:3','8:4','8:5','8:6','8:8','8:9','13:1','13:3','13:4','13:5','13:6','13:7','13:8','13:9','6:3','7:3','9:6','10:6','12:3','15:3','15:4','15:5','2:5','2:6','16:8','17:8']
const sand=['2:8','3:8','3:7','3:6','3:5','3:4','4:4','5:4','5:5','5:6','6:6','6:7','6:8','7:8','7:7','8:7','9:7','10:7','11:7','11:6','11:5','11:4','10:4','10:3','10:2','11:2','12:2','13:2','14:2','14:3','14:4','14:5','14:6','15:6','16:6','16:7','17:7','17:6','17:5']
const buoys=[[5,2],[10,8],[16,2]],pearls=[[6,6],[11,4],[16,7]],coord=i=>i*88+44
let seaPlayers,swimmer=false,high=true,seaNotice='',seaUntil=0
function seaCell(u,v){return [Math.floor(u/88),Math.floor(v/88)]}
function onSpot(p){return p&&Math.hypot(x-coord(p[0]),y-coord(p[1]))<56}
function resetSea(){
 const k=story.pearls||0
 high=k<3;swimmer=false;seaUntil=0;step=0;held=[]
 seaPlayers=[k?pearls[k-1]:[2,8],k?buoys[k-1]:[1,8]].map(([i,j])=>({x:coord(i),y:coord(j),face:2}))
 x=seaPlayers[0].x;y=seaPlayers[0].y
}
function switchSea(){
 seaPlayers[+swimmer]={x,y,face};swimmer=!swimmer
 ;({x,y,face}=seaPlayers[+swimmer]);held=[];step=0;seaUntil=0
}
function seaNote(line){seaNotice=line;seaUntil=performance.now()+2400}
let waveStart=0
function enterGym(locker=false){
 if(!story.island){speak(L('Edző','Trainer'),L('Zártkörű edzés. Nézz vissza később!','Private training. Come back later!'),{OK:null});return}
 const first=story.island===1
 if(first)waveStart=performance.now()
 blocks=[];doors=[];people=[];seats=[];resting=null;dialogue=null;talk.hidden=true
 room=story.island<4?-13:locker?-14:-12;partnerRoom=null;held=[];face=0;step=0;fade=1
 W=room===-13?1672:1320;H=room===-13?968:880;x=660;y=754
 document.querySelector('header small').textContent=room===-13?'ISLAND PARADISE':'GYM SHARK'
 document.querySelector('header span').textContent=room===-13?L('Hajótöröttek','Shipwreck Bay'):locker?L('Öltöző','Locker room'):L('Edzőterem','Gym')
 document.querySelector('footer').textContent=room===-13?L('Tab • Karakterváltás    Szóköz • Használat','Tab • Change character    Space • Interact'):L('↓ Kijárat','↓ Exit')
 if(room===-13){
  Object.assign(story,{island:first?2:story.island,partner:'Chase',solo:false,outfit:'island',pearls:story.pearls||0})
  resetSea();commit();setPortraits()
  if(first)conversation([['Te',L('Az előbb még futópadok voltak itt. Most meg egy hajóroncs?!','Those were treadmills a second ago. Is that a shipwreck?!')],['Chase',L('Brody hibája! Mondtam, hogy ne játssza ki azt a lapot edzés közben. A hullám a sziget másik végébe sodorta.','This is Brody’s fault! I told him not to play that card during training. A wave swept him to the far side of the island.')],['Chase',L('Csak ő tud hazajuttatni. Dagálykor odaúszom a világító bójához. Ha meghúzom, előbukkan a homokpad.','Only he can get us home. At high tide I can swim to the glowing buoy. Pulling it exposes a sandbar.')],['Te',L('Én pedig összeszedem a három gyöngyöt. Tab a váltáshoz, Szóköz a bójánál és a gyöngynél.','I’ll collect the three pearls. Tab switches characters. Press Space at each buoy and pearl.')]])
 }else if(story.afterSea){
  story.afterSea=false;commit();setPortraits()
  conversation([['Brody',L('Újra a teremben! Legközelebb maradok a súlyzóknál.','Back at the gym! Next time I’ll stick to lifting.')],['Chase',L('Bocs, hogy rád fogtam. Együtt jutottunk ki. Megmutatod az Akadémiát?','Sorry I blamed you. We got out together. Will you show me the Academy?')],['Te',L('Persze! Előbb felveszem a lapot a padlóról.','Sure! Let me pick up the card on the floor first.')]])
 }
}
function leaveGym(){enterCity(1);x=255*cityScale;y=555*cityScale;held=[];face=2}
function seaMove(a,b,dt){
 if(room===-13){
  const [i,j]=seaCell(a,b),key=i+':'+j
  if(i<1||j<1||i>17||j>9||reefs.includes(key)||(!swimmer&&(high||!sand.includes(key)))||(swimmer&&!high)){step=0;return}
 }else{
  if(b>803&&Math.abs(a-660)<96){if(room===-14)enterGym();else leaveGym();return}
  if(room===-12&&a>1030&&b<294){enterGym(true);return}
  if(a<70||a>1250||b<270||b>808||room===-12&&((a<510&&b<501)||(a>842&&b>442&&b<645))||room===-14&&(a<580&&b<460||b<410&&(Math.abs(a-835)<45||Math.abs(a-1145)<45)))return
 }
 x=a;y=b;step+=dt*13
}
const gymSpeakers=[
 {room:-12,x:284,y:407,name:L('Futó','Runner'),line:L('Öt kilométert futottam, és közben végig ugyanazt a pálmafát néztem. Most megint csak a falat látom.','I ran five kilometres staring at the same palm tree. Now I’m back to staring at the wall.')},
 {room:-12,x:1047,y:576,name:L('Súlyemelő','Weightlifter'),line:L('Brody most már minden sorozat után megszámolja a súlyokat. Egyet még mindig a tengerben keres.','Brody counts the weights after every set now. He’s still missing one somewhere out at sea.')},
 {room:-14,x:194,y:394,name:L('Öltözködő sportoló','Gym member'),line:L('Kirázod a cipődet, mielőtt felveszed? Az enyémből az előbb kimászott egy apró rák.','Shake out your shoes before you put them on. A tiny crab just crawled out of mine.')},
 {room:-14,x:429,y:385,name:L('Edzésről érkező vendég','Gym regular'),line:L('A tiszta törölközők a padon vannak. A középső zuhany szabad, csak kicsit lassan melegszik fel.','Fresh towels are on the bench. The middle shower is free, but it takes a moment to warm up.')}
]
function gymSpeaker(){
 return gymSpeakers.find(p=>p.room===room&&Math.hypot(p.x-x,p.y-y)<132)
}
function seaHint(){
 const speaker=gymSpeaker()
 if(speaker)return L('Szóköz • ','Space • ')+speaker.name
 if(room===-14)return x>755&&y<475?L('Szóköz • Zuhany','Space • Shower'):L('Közös zuhany →   ↓ Edzőterem','Shared showers →   ↓ Gym')
 if(room===-12)return L('↗ Öltöző és zuhany • ↓ Kijárat','↗ Locker room and showers • ↓ Exit')
 if(performance.now()<seaUntil)return seaNotice
 const k=story.pearls||0
 if(swimmer!==high)return (high?L('Dagály • Tab → Válts Chase-re','High tide • Tab → Switch to Chase'):L('Apály • Tab → Válts MC-re','Low tide • Tab → Switch to MC'))+'  ◆ '+k+'/3'
 if(onSpot(k===3?[17,5]:high?buoys[k]:pearls[k]))return L('Szóköz • ','Space • ')+(k===3?L('Brody kihívása','Challenge Brody'):high?L('Bója aktiválása','Activate buoy'):L('Gyöngy felvétele','Collect pearl'))
 return (swimmer?'Chase':L('Te','You'))+' • '+k+'/3  '+(k===3?L('MC → Brody','MC → Brody'):high?L('Dagály • Chase → bója','High tide • Chase → buoy'):L('Apály • MC → gyöngy','Low tide • MC → pearl'))+'   Tab ⇄   '+L('Szóköz','Space')
}
let showerUntil=0
function seaAction(){
 if(room!==-13){
  if(room===-14&&x>755&&y<475){x=990;y=365;showerUntil=performance.now()+4000}
  else if(y>700&&Math.abs(x-660)<120){if(room===-14)enterGym();else leaveGym()}
  else if(room===-12&&x>990&&y<400)enterGym(true)
  else {
   const speaker=gymSpeaker()
   if(speaker)speak(speaker.name,speaker.line,{OK:null})
  }
  return
 }
 const k=story.pearls
 if(swimmer&&high&&onSpot(buoys[k])){high=false;gearSound();seaNote(L('Apály! Tab → MC','Low tide! Tab → MC'));return}
 if(!swimmer&&!high&&onSpot(pearls[k])){
  story.pearls++;high=story.pearls<3;gearSound();commit();seaNote(high?L('Dagály! Tab → Chase','High tide! Tab → Chase'):L('A roncsnál vár Brody!','Meet Brody by the wreck!'));return
 }
 if(k===3&&!swimmer&&onSpot([17,5])){
  story.island=3;commit()
  speak('Brody',L('A három gyöngy visszahozta a paklimat! Ha legyőztök, megtörik a sziget varázsa.','The three pearls brought back my deck! Beat me and the island spell will break.'),{[L('Párbaj','Duel')]:()=>parent.campaignBattle(window,false,true),[L('Később','Later')]:null});return
 }
 seaNote(swimmer&&!high?L('Csak MC veheti fel a gyöngyöket. Tab','Only MC can take pearls. Tab'):!swimmer&&high?L('Csak Chase úszhat át. Tab','Only Chase can swim across. Tab'):L('Kövesd a térkép arany jelét!','Follow the gold marker on the map!'))
}
const gymLooks=[
 ['#e99462','#352438','#16bfbb','#143556','#eeff71'],
 ['#94482e','#241b29','#ff643c','#36205a','#ffe8cb'],
 ['#ffbd91','#a54241','#884ddd','#241f51','#75eeff'],
 ['#b86840','#342431','#1958bf','#162441','#70e89c'],
 ['#f8ae73','#e0a047','#ef457c','#492855','#ffc259'],
 ['#754237','#231b29','#92d538','#21354c','#fffed6']
]
function seaHead(n,d){
 if(n==='Chase'||n==='MC')return seaFace(n==='MC'?0:1,d===0?2:d%2?1:0)
 const id=Number(n.slice(3))||0,[skin,hair,shirt,,accent]=gymLooks[id],side=d%2
 if(id===2||id===4)oval(side?-20:0,-24,13,13,hair,ink)
 oval(0,0,side?20:23,23,skin,ink)
 if(d!==0){
  for(const k of side?[1]:[-1,1]){
   oval(k*10,1,4,6,ink);oval(k*10+1,-1,1.7,2,'white')
   box(k*10-5,-9,10,3,hair,2)
  }
  oval(side?10:0,12,6,2,'#fff7e2')
 }
 if(!d)box(-22,-19,44,31,hair,11,ink)
 oval(0,-16,23,11,hair,ink)
 if(id%3===0){box(-23,-17,46,7,shirt,3);box(side?-1:-19,-13,side?32:38,5,accent,3)}
 if(id%3===1)for(let k=-2;k<=2;k++)oval(k*8,-21+Math.abs(k)*2,8,9,hair)
 if(id%3===2)box(-22,-15,44,5,accent,2)
 if(id===1||id===3)for(let k of side?[-1]:[-1,1])box(k*(side?9:21)-5,-8,10,18,shirt,5,ink)
}
function seaActor(n,u,v,d,t,stride=0,mode=''){
 const index=['MC','Chase','Brody'].indexOf(n)
 if(index>=0&&mode!=='towel')return seaRaster(index,u,v,d,t,stride,mode)
 const id=Number(n.slice(3))||0,[skin,hair,shirt,shorts,accent]=gymLooks[id]
 const side=d%2,towel=mode==='towel',s=Math.sin(stride),w=side?13:18+id%3
 c.save();c.translate(u,v);if(d===1)c.scale(-1,1)
 oval(0,0,29,7,'#102b4845')
 for(let j of [-1,1]){
  c.save();c.translate(j*(side?3:9),-35)
  if(mode==='run'&&!side)c.scale(1,1-.34*Math.max(0,j*s))
  else c.rotate(j*s*.5)
  box(-7,0,14,32,!towel&&id%2?shorts:skin,6,ink)
  if(!towel){
   box(-7,20,14,7,'white',2);box(-7,21,14,2,accent)
   box(-8,26,side?21:17,9,shirt,4,ink);box(-8,32,side?21:17,3,'#ecffff',2)
  }else box(-7,28,15,7,skin,3)
  c.restore()
 }
 c.translate(0,Math.sin(t*3)-Math.abs(s)*2)
 box(-w,-74,w*2,42,towel?skin:grad(-74,42,shirt,shorts),10,ink)
 if(!towel){
  oval(0,-71,9,5,skin)
  poly(accent,-w,-57,w,-68,w,-62,-w,-51)
  for(let j of [-1,1])box(j*(w-3)-1,-52,3,14,shirt)
  if(!side){c.fillStyle='white';c.font='bold 12px Arial';c.textAlign='center';c.fillText(String(12+id*7),0,-42)}
 }
 box(-w,-39,w*2,towel?24:16,towel?'#f4fcff':shorts,5,ink)
 box(-w,-36,w*2,3,towel?'#85c9db':accent)
 for(let j of side?[1]:[-1,1]){
  c.save();c.translate(side?0:j*w,-66)
  if(mode==='run'&&!side)c.scale(1,.86+.18*j*s)
  else c.rotate(j*(mode==='lift'?.95+.65*Math.sin(t*3):.16-s*.54))
  box(-7,0,14,34,skin,6,ink)
  if(!towel){
   if(id%2===0)box(-9,-5,18,16,shirt,6,ink)
   box(-7,21,14,5,accent,1)
  }
  if(mode==='lift'){box(-17,28,34,6,'#a2b9cb');for(let k of [-1,1])box(k*15-5,19,10,23,accent,3,ink)}
  c.restore()
 }
 c.translate(0,-89);seaHead(n,side?3:d);c.restore()
}


function seaScene(t){
 if(room!==-13)return gymScene(t)
 const wave=waveStart?(performance.now()-waveStart)/2000:1
 if(wave<1){
  c.save();c.translate(x-660,y-654);gymScene(t,true);c.restore()
  c.save();c.beginPath();c.moveTo(0,H)
  for(let i=0;i<=W;i+=8)c.lineTo(i,H+60-(H+130)*wave+26*Math.sin(i/85+t*6))
  c.lineTo(W,H);c.closePath();c.lineWidth=28;c.strokeStyle='#cfffff';c.stroke();c.clip()
 }
 const gradient=c.createLinearGradient(0,0,W,H);gradient.addColorStop(0,'#083d70');gradient.addColorStop(.55,'#0e99ae');gradient.addColorStop(1,'#094978')
 box(0,0,W,H,gradient)
 for(let i=0;i<440;i++)oval((i*179+8*Math.sin(i+t))%W,i*263%H,4+i%14,1.3,'#c5fcff48')
 for(const key of reefs){
  const [i,j]=key.split(':').map(Number),u=coord(i),v=coord(j)
  oval(u,v,50,45,'#78e6d7');oval(u,v,44,40,'#3a5261')
  for(let a=-1;a<=1;a++){oval(u+a*24,v-5+a*9,21,26,'#63757d');oval(u+a*24,v-15+a*9,17,13,'#97aaa5')}
  if((i+j)%3===0)for(let a=-1;a<=1;a++)box(u+a*7,v-14-a*6,7,23,'#ff766a',4)
 }
 const k=story.pearls,target=k===3?[17,5]:high?buoys[k]:pearls[k]
 for(let pass=0;pass<2;pass++)for(let key of sand){
  const [i,j]=key.split(':').map(Number),u=coord(i),v=coord(j)
  const dry=!high||key==='2:8'||pearls.some(([a,b])=>i===a&&j===b)
  if(!pass)oval(u,v,54,53,dry?'#aaf4dc':'#36bccc70')
  else if(dry){box(u-44,v-44,88,88,'#f6d794',9);for(let a=1;a<6;a++)oval(u+Math.sin(a*i)*30,v+Math.cos(a*j)*32,3,2,'#dbac68')}
 }
 for(let [i,j] of [[1,2],[6,1],[9,9],[12,7],[15,9],[17,4]]){
  let u=coord(i),v=coord(j);oval(u,v,42,33,'#f7cd80','#e3ffff')
  poly('#955237',u-7,v,u+6,v,u+17,v-79,u+8,v-79)
  for(let a=0;a<7;a++){c.save();c.translate(u+12,v-73);c.rotate(a*.9+.05*Math.sin(t));poly(a%2?'#218662':'#63bd62',0,0,28,-14,62,7,28,4);c.restore()}
 }
 let u=coord(17),v=coord(5)
 c.save();c.translate(u-38,v-92);c.rotate(-.27)
 for(let a=0;a<5;a++)box(-91+a*6,a*11,179-12*a,11,a%2?'#804936':'#aa6441',4,'#58333a')
 box(-9,-133,10,144,'#694137');poly('#fff3cd',2,-123,79,-19,43,-30,37,-12,1,-17);c.restore()
 seaActor('Brody',u,v-26,2,t)
 buoys.forEach(([i,j],a)=>{
  const u=coord(i),v=coord(j)+4*Math.sin(t*4+a)
  oval(u,v,27,9,'#94faff');box(u-11,v-43,22,44,a===k&&high?'#ff6638':'#456979',10,'#163d5a');box(u-11,v-26,22,9,'white');oval(u,v-45,7,7,a===k&&high?'#fff08c':'#bcbdb5')
 })
 pearls.forEach(([i,j],a)=>{
  if(a!==k||high)return
  let u=coord(i),v=coord(j)
  for(let o=-2;o<=2;o++)oval(u+o*9,v+Math.abs(o)*3,8,16,'#ed818e','#ffc1b5')
  oval(u,v-5,14,14,'#fff2fb','#a893d5');oval(u-5,v-11,5,4,'white')
 })
 // Keep the active objective visible in the world as well as on the map.
 c.save()
 c.translate(coord(target[0]),coord(target[1]))
 const pulse=Math.sin(t*4)
 c.strokeStyle='#ffed87';c.lineWidth=3;c.globalAlpha=.72+.22*pulse
 c.beginPath();c.ellipse(0,0,35+4*pulse,17+2*pulse,0,0,Math.PI*2);c.stroke()
 c.translate(0,(k===3?-172:-83)+5*pulse)
 poly('#6c4223',-16,-4,0,14,16,-4,0,2)
 poly('#ffe675',-14,-6,0,9,14,-6,0,-1)
 c.restore()
 const actors=seaPlayers.map((p,i)=>({...i===+swimmer?{x,y,face}:p,i}))
 for(let p of actors.sort((a,b)=>a.y-b.y)){
  if(p.i===+swimmer)oval(p.x,p.y,31,9,'#fffda13c','#ffed82')
  seaActor(p.i?'Chase':'MC',p.x,p.y,p.face,t,p.i===+swimmer?step:0,p.i&&high?'swim':'')
 }
 c.save();const r=canvas.width/canvas.clientWidth;c.setTransform(r,0,0,r,canvas.clientWidth-158,72)
 box(0,0,149,94,'#09223ae6',12,'#e0c58f')
 for(let key of [...reefs,...sand]){let [i,j]=key.split(':').map(Number);box(i*8-1,j*8+1,7,7,reefs.includes(key)?'#567085':high?'#168d9c':'#e5bf7d',2)}
 oval(target[0]*8+2,target[1]*8+4,5+Math.sin(t*4),5,'#ffda51')
 for(let p of actors)oval(p.x/11-2,p.y/11,4,4,p.i?'#ff559d':'white')
 c.restore()
 if(wave<1)c.restore()
}
let parquet
function gymFloor(){
 if(!parquet){
  parquet=document.createElement('canvas');parquet.width=1320;parquet.height=880
  const g=parquet.getContext('2d')
  g.fillStyle='#be895c';g.fillRect(0,0,1320,880)
  const maple=['#efc791','#f6d5a5','#f2ca99','#f7d9ad','#eec391']
  for(let j=0;j<23;j++)for(let i=0;i<8;i++){
   const u=204*i-(j*73)%204,v=218+j*31
   g.fillStyle=maple[(i*3+j*j+j*i)%5];g.fillRect(u,v,203,30)
   g.fillStyle='#fff4d799';g.fillRect(u,v,203,1)
   for(let k=0;k<6;k++){
    g.fillStyle=k%2?'#b6703320':'#fff7dd55'
    g.fillRect(u+7+(j*17+k*37+i*3)%77,v+4+4*k,44+(i*19+k*31)%71,1)
   }
  }
  const shade=g.createLinearGradient(0,218,0,880)
  shade.addColorStop(0,'#82370652');shade.addColorStop(.24,'#fff5cd30');shade.addColorStop(1,'#b45f1712')
  g.fillStyle=shade;g.fillRect(0,218,1320,662)
 }
 c.drawImage(parquet,0,0)
}
const equipment=['#18c6b7','#ff704a','#9966ed','#3182e4','#f34989','#c0d843']
function gymScene(t,preview=false){
 const locker=room===-14
 if(locker){for(let j=0;j<21;j++)for(let i=0;i<20;i++)box(i*68,j*44,68,44,'#accdd3',0,'#c6e7ea')}
 else gymFloor()
 box(0,0,W,228,'#132b41');box(0,210,W,8,'#37ebd8')
 for(let i=0;i<10;i++)box(i*132+4,34,122,162,'#5993a6',6,'#85dfe5')
 label(locker?L('ÖLTÖZŐ','LOCKER ROOM'):'GYM SHARK',660,119)
 if(!locker){
  for(let i=0;i<3;i++){
   let u=140+i*144
   box(u-62,303,124,191,'#7239174a',16)
   box(u-59,295,118,190,equipment[i],14,'#263653')
   box(u-48,299,96,179,'#243146',10)
   for(let j=0;j<9;j++)box(u-43,308+(j*18+t*135)%162,86,3,'#566878')
   seaActor('Gym'+i,u,407,0,t,t*14+i,'run')
   box(u-50,267,100,34,'#0a1a2a',6,equipment[i]);box(u-31,277,62,9,equipment[i],2)
  }
  for(let i=0;i<3;i++)seaActor('Gym'+(i+3),908+i*139,576,2,t+i,0,'lift')
  for(let j=0;j<2;j++){box(833,592+j*39,421,10,'#97adb7');for(let i=0;i<12;i++)box(842+i*34,570+j*39,24,28,equipment[(Math.floor(i/2)+3*j)%6],6,'#263453')}
  const pace=t*.69
  seaActor('Gym4',275+185*Math.sin(pace),696,Math.cos(pace)>0?3:1,t,t*9,'walk')
  seaActor('Gym1',810+172*Math.cos(pace),359,Math.sin(pace)>0?1:3,t,t*8,'walk')
  box(1040,68,170,170,'#12253a',6,'#57dcd0');label(L('Öltöző ↑','Lockers ↑'),1125,246)
 }else{
  for(let i=0;i<8;i++){let u=31+i*67;box(u,102,64,207,'#365877',4,'#8dc1cd');for(let j=0;j<4;j++)box(u+15,123+8*j,33,4,'#172b41');box(u+49,199,7,25,gold)}
  box(72,404,482,47,'#ae653f',9,'#6a392a')
  seaActor('Gym',194,394,2,t,0,'towel');seaActor('Gym2',429,385,1,t,0,'towel')
  for(let i=0;i<3;i++){
   const u=835+155*i;box(u-69,85,138,326,'#8bbcc6',6,'#e0ffff');box(u,117,6,84,'#425365');oval(u,201,23,8,'#d7eff8')
   if(i!==1)seaActor(i?'Gym2':'Gym',u,362,0,t,0,'towel')
   if(i!==1||performance.now()<showerUntil)for(let j=0;j<29;j++)box(u-24+j*17%51,210+(j*31+t*225)%161,2,13,'#edffffbc')
  }
  label(L('Közös zuhany','Shared showers'),989,90)
 }
 label('↓ '+(locker?'Gym Shark':'Palmsky'),660,831)
 if(preview)return
 const near=gymSpeaker()
 for(const p of gymSpeakers)if(p.room===room)talkBubble(p,t,p===near)
 if(locker&&performance.now()<showerUntil&&x>755&&y<475)partnerFrame(t,()=>seaActor('MC',x,y,0,t,0,'towel'))
 else boy({x,y,face,step},t)
}

setPortraits()
if(story.afterSea||[2,3].includes(story.island)||location.search.includes('island')&&story.island>=1)enterGym()
if(location.search.includes('winter')&&story.tea>=2)mallEnter(-10)

if(sparReturn==='Dimitri'&&story.tea>=4){load(16);x=627;y=622;face=0}
else if(sparReturn==='Fritz'&&story.stage===4){toy();x=px(8)-46}
else if(!location.search.includes('winter')&&(victoryPreview||location.search.includes('toy'))&&story.stage>=2)toy()
