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
const tasks=[(hu?'Beszélj Pepperminttel az irodájában • 3. szint':"Talk to Peppermint in her office • Floor 3"),(hu?'Toborozz tagokat • Palmsky City → Toy Land':"Recruit players • Palmsky City → Toy Land"),(hu?'Segíts Fritznek kiszabadítani Claryt':"Help Fritz rescue Clary"),(hu?'Hívd ki Rat Kinget kártyázni':"Challenge Rat King to a card duel"),(hu?'Clary szabad • Fritz csatlakozott!':"Clary is safe • Fritz has joined you!")]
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
 if(who==='Te'){const im=new Image();im.src='mc-'+(story.outfit||'academy')+'-avatar.png';im.alt=hu?'Te':'You';article.prepend(im)}else if(portraits[who]){
 const im=new Image();im.src='assets/avatar-headshots/'+portraits[who]+'.webp';im.alt=who;article.prepend(im)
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
 if(room===-7&&!storage)opts[(hu?'Térkép':"Map")]=floorMap
 opts[(hu?'Pakliszerkesztő':"Deck editor")]=()=>parent.location.href='./?menu&editor'
 opts[(hu?'Főmenü':"Main menu")]=()=>parent.location.href='./?menu'
 panel((hu?'Akadémia':"Academy"),teaTask()||tasks[story.stage],opts)
}
hud.onclick=()=>{if(!questInteract())pause()}
modal.oncancel=e=>{e.preventDefault();modal.close()}
const nearShop=()=>room===0&&Math.hypot(x-1130,y-1030)<132
const principalNear=()=>room===17&&Math.hypot(x-700,y-356)<205
const collection=parent.peppermintCollection
const prizes=parent.explorationCards().map((card,i)=>{
 const art=new Image();art.src=card.art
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
 const item=room===-10&&story.tea>=4?prizes[2]:room===0?prizes[0]:room===-7&&storage?prizes[1]:null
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
 if(room===-7&&storage&&x<px(8)-18&&parent.canChallengePartner(story,'Fritz'))return 'Fritz'
 if(room===16&&dormResident&&nearby()===dormResident&&parent.canChallengePartner(story,'Dimitri'))return 'Dimitri'
}
function offerDuel(name){
 const fritz=name==='Fritz'
 const line=fritz?L('Clary vigyáz a boltra. Van kedved megmérkőzni a teljes Living Toy paklimmal?','Clary is watching the shop. Want to face my full Living Toy deck?'):L('Most az asztal másik oldalán ülök. Készen állsz a teljes Winter Ball paklimra?','This time I’m on the other side of the table. Ready for my full Winter Ball deck?')
 const old=portraits[name]
 portraits[name]=fritz?'lt-fritz':'academy-dimitri'
 speak(name,line,{[L('Kihívás','Challenge')]:()=>parent.challengePartner(window,name),[L('Később','Later')]:null})
 portraits[name]=old
}
function questInteract(){
 const voice=!dialogue&&!homeUse&&localSpeaker()
 if(voice){speak(...voice,{[(hu?'Rendben':"OK")]:null});return true}
 if(!dialogue&&nearPrize()){takePrize(nearPrize());return true}
 if(dialogue)return false
 const challenger=challengeNear();if(challenger){offerDuel(challenger);return true}
 if(nearShop()){speak('Zesty',(hu?'Megnézed az új csomagokat?':"Want to check out the new packs?"),{[L('Kártyabolt','Card Shop')]:()=>parent.location.href='./?menu&shop',[(hu?'Később':"Later")]:null});return true}
 if(room<=-8){const guest=plazaVoice(),door=mallDoor();if(guest)speak(guest.name,guest.line,{[L('Rendben','OK')]:null});else if(door)door[1]();return true}
 if(principalNear()){
 if(story.tea===4){story.tea=5;commit();conversation([['Peppermint',L('Köszönöm a teafüvet! Dimitri, megmentettétek a délutáni teát.','Thank you for the tea leaves! Dimitri, you saved afternoon tea.')],['Dimitri',L('Ezúttal esküvői torta nélkül, ha lehet.','No wedding cake this time, please.')]]);return true}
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

 if(room===-11&&['KeyU','KeyR','KeyH'].includes(e.code)){e.stopImmediatePropagation();if(!e.repeat)iceControl(e.code);return}
 if(e.repeat&&['Escape','Space','KeyM','KeyU','KeyH'].includes(e.code)){e.stopImmediatePropagation();return}
 if(room===-7&&!storage&&['KeyM','KeyU','KeyH'].includes(e.code)){e.code==='KeyM'?floorMap():e.code==='KeyH'?toggleGuide():undoGear();e.stopImmediatePropagation();return}
 if(e.code==='Escape'||e.code==='Space'&&questInteract()){e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape')pause()}
},true)
function questFrame(){
 let msg=teaTask()||tasks[story.stage],id=closeFixture()
 if(room===-4&&story.tea===1)msg=L('↑ Pláza a park északi oldalán','↑ Plaza on the north side of the park')
 if(room===-8)msg=L('Jobbra a lépcső → 2F','Stairs to the right → 2F')
 if(room<=-8){const door=mallDoor();if(door)msg='Space • '+door[0];if(room===-11)msg=iceHint||L('Csússz Magnushoz • H tipp • U vissza • R újra','Slide to Magnus • H hint • U undo • R reset')}
 if(plazaVoice())msg='Space • '+plazaVoice().name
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
 const voice=!homeUse&&localSpeaker();if(voice)msg='Space • '+(voice[0]||(hu?'Beszélgetés':'Talk'))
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
function partnerSkin(){return wearingD()?['#ba694b','#ffbb81']:['#ac5a3d','#ffc18b']}
function bathHead(d){
 const view=d===0?2:d%2?1:0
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
  if(academy)part(dormAtlas,dormCuts[8+view],x,-33,side?21:17,38,r)
  else if(view&&row<4)turn(side?3:2,x-(side?3:0),-34,side?24:19,39,r)
  else piece(5,x,-33,bear?24:21,38,r,toy?k:-k)
 }
 function arm(k){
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
  for(let k of [-1,1]){c.save();c.scale(k,1);shape('M9 -44 Q17 -49 18 -34 L26 -8 L12 -14 Z',knight?'#f8f5ff':'#3055a8',gold);c.restore()}
 }
 leg(-1)
 if(!side)leg(1)
 c.translate(0,b)
 if(row===4){shape('M-16 -48 L-39 -4 Q0 6 39 -4 L16 -48Z','#fdf7ff',ink);oval(0,-6,39,4,'#c7e0fa')}
 arm(-1)
 if(back)arm(1)
 body()
 if(side){
  c.save();c.beginPath();c.rect(-40,-31,80,40);c.clip();leg(1);c.restore()
 }
 if(!back)arm(1)
 if(row===2)dimitriHead(view,!academy)
 else if(knight){
  // The face sits to the right of the plume in the front view.
  const [offset,width,height]=[[-10,84,81],[7,86,81],[0,69,76]][view]
  piece(view,offset,-52-height,width,height)
 }else if(toy)piece(view,side?1:0,-125,64,72)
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
 return room<=-8&&!magic()&&plazaGuests.find(p=>p.line&&Math.hypot(p.x-x,p.y-y)<142)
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
 if(wearingD())costume(2,u,v,d,t,stride,story.dressD)
 else puppet([2,1,0,1][d],u,v,t,stride,d===1)
}
function wardrobe(){
 const opts={}
 for(const [id,title,ok] of [['academy','Academy',true],['toy','Living Toy',story.stage>=2],['winter','Winter Ball',story.tea>=2]]){
  if(ok)opts[(id===(story.outfit||'academy')?'✓ ':'')+title]=()=>{story.outfit=id;commit()}
 }
 opts[L('Partner','Partner')]=partnerMenu
 opts[L('Bezárás','Close')]=null
 panel(L('Ruhatár','Wardrobe'),L('Válassz ruhát a főhősnek.','Choose your outfit.'),opts)
}
function partnerMenu(){
 const opts={},active=story.solo?L('Egyedül','Solo'):wearingD()?'Dimitri':'Fritz'
 function choice(name,theme){
  for(const outfit of ['Academy',theme]){
   const uniform=outfit==='Academy',isD=name==='Dimitri'
   const current=active===name&&uniform===!!(isD?story.dressD:story.uniform)
   opts[(current?'✓ ':'')+name+' · '+outfit]=()=>{
    story.solo=false;story.partner=name;if(isD)story.dressD=uniform;else story.uniform=uniform
    partnerRoom=null;syncDorm();setPortraits();commit()
   }
  }
 }
 if(story.stage>=2){
  opts[(story.solo?'✓ ':'')+L('Egyedül','Solo')]=()=>{story.solo=true;partnerRoom=null;syncDorm();setPortraits();commit()}
  if(story.tea<4||!story.tea){
   const name=wearingD()?'Dimitri':'Fritz'
   opts[(story.solo?'':'✓ ')+name]=()=>{story.solo=false;partnerRoom=null;syncDorm();setPortraits();commit()}
  }
 }
 if(story.tea>=4){choice('Fritz','Dollmaster');choice('Dimitri','Winter Ball')}
 opts[L('Vissza','Back')]=pause
 panel(L('Partnercsere','Change partner'),story.stage<2?L('Még nincs partnered.','No partner yet.'):L('Jelenlegi partnered: ','Current partner: ')+active,opts)
}
function setPortraits(){
 Object.assign(portraits,{Magnus:'wb-magnus',Rebeccah:'wb-rebeccah',Dimitri:!story.solo&&wearingD()&&!story.dressD?'wb-dimitri':'academy-dimitri',Fritz:story.uniform?'academy-fritz':'lt-fritz'})
}
function teaRequest(){
 story.tea=1;commit()
 conversation([['Peppermint',L('Még egy szívességet kérnék. Dimitri teafűért indult a Palmsky Plázába, de azóta sem ért vissza.','One more favour. Dimitri went to Palmsky Plaza for loose-leaf tea and hasn’t come back.')],['Te',L('Merre keressem?','Where should I look?')],['Peppermint',L('A Városi parknál menj be a plázába. Az emeleten van a Cinnamon Roll. Segíts neki hazahozni a teafüvet!','Enter the mall by City Park. Cinnamon Roll is upstairs. Please help him bring the tea back!')]])
}
function teaTask(){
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
setPortraits()
if(location.search.includes('winter')&&story.tea>=2)mallEnter(-10)

if(sparReturn==='Dimitri'&&story.tea>=4){load(16);x=627;y=622;face=0}
else if(sparReturn==='Fritz'&&story.stage===4){toy();x=px(8)-46}
else if(!location.search.includes('winter')&&(victoryPreview||location.search.includes('toy'))&&story.stage>=2)toy()
