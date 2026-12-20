let people=[],dialogue=null
const talk=document.createElement('button')
talk.style.cssText='position:fixed;bottom:clamp(12px,10dvh,90px);max-height:44dvh;overflow:auto;box-sizing:border-box;left:50%;transform:translateX(-50%);width:max-content;max-width:85vw;line-height:1.45;cursor:pointer;white-space:pre-line'
const portraits={Rick:'ww-academy-rick',Peppermint:'peppermint',Dimitri:'academy-dimitri',Aemi:'aemi',Zoya:'zoya',Sabrina:'academy-sabrina',Horatio:'horatio',Dharma:'dharma',Amethyst:'amethyst'}
const portrait=document.createElement('img'),speech=document.createElement('span')
portrait.style.cssText='width:clamp(64px,12vw,110px);aspect-ratio:1;object-fit:cover;border:2px solid #eaba60;border-radius:14px;flex:none'
portrait.alt='';portrait.hidden=true
talk.append(portrait,speech)
talk.style.maxWidth='min(88vw,640px)'
talk.style.alignItems='center';talk.style.gap='16px'
talk.hidden=true
document.body.append(talk)
function interact(){
 if(dialogue){dialogue=null;return}
 if(toggleRest())return
 const shower=showerNear();if(shower){shower.on=!shower.on;return}
 dialogue=nearby()
 if(dialogue){held=[];step=0}
}
talk.onclick=interact
function nearby(){
 let best=null,range=135
 for(const p of people)if(p.line){
  const distance=Math.hypot(p.x-x,p.y-y)
  if(distance<range){best=p;range=distance}
 }
 return best
}
function populate(){
 people=[];dialogue=null;resting=null
 function add(name,x,y,en,mag){people.push({name,x,y,line:hu?mag:en})}
 if(room===1)add('Amethyst',477,392,'Quiet, please. That atlas just fell asleep. If it wakes up, the continents will move again.','Pszt! Épp elaludt az az atlasz. Ha felébred, megint elvándorolnak a kontinensek.')
 if(room===2){
 add('Dharma',520,383,'Hold still. I just calibrated this arm. Let’s see if it can take a pulse without cracking a watch.','Ne mozdulj! Most állítottam be a karomat. Lássuk, tudok-e már pulzust mérni anélkül, hogy összeroppantanám a karórádat.')
 add('Patchy',757,403,'Deep breath! Oh, that rumbling is your stomach. I prescribe lunch.','Nagy levegőt! Ja, csak a gyomrod korog. Felírok neked egy ebédet.')
 }
 if(room===4){
 add('Gummy',264,309,'Taste the soup! Careful, the pepper sneezes back.','Kóstold meg a levest! Vigyázz, a bors visszatüsszent.')
 add('Gummy',990,309,'Two eggs, sunny side up. One for me and one for… also me.','Két tükörtojás. Egy nekem, egy pedig… szintén nekem.')
 add('Gummy',264,590,'The cream is ready when the whisk stands up on its own. Mine just walked away!','Akkor jó a hab, ha megáll benne a habverő. Az enyém már el is sétált!')
 add('Gummy',990,590,'Can you smell the cinnamon? The buns are almost ready.','Érzed a fahéj illatát? Mindjárt kisülnek a csigák.')
 }
 const colors=[ "#efb91a","#2973cf","#8a40cb","#349348","#df3238","#0bbcae","#f35e9f" ]
 let uniforms=[]
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 function student(x,y,seat){
 if(!uniforms.length)uniforms=colors.slice()
 let p={girl:room===18||room===20||(![16,19].includes(room)&&people.length%2===1),trim:uniforms.splice(Math.floor(Math.random()*uniforms.length),1)[0],x,y,seat,face:2,step:0,time:0,style:pick([0,1,2,3]),width:.9+Math.random()*.2,
 skin:pick([['#b36143','#ffca98'],['#773c2d','#c88154'],['#462530','#905337'],['#d98d69','#ffe2c6']]),
 hair:pick(['#3a2733','#a24328','#d9a24e','#402950','#266267','#824577']),
 iris:pick(['#245e92','#35774c','#713825','#804e9a']),phase:Math.random()*6}
 people.push(p);if(seat)seat.busy=true
 }
 if(room>=15)return dormPeople(student,add)
 if(room>=6)return classmates(student,add)
 if(room===5)for(let i of [0,6,8,12,16,22])student(seats[i].x,seats[i].y,seats[i])
 for(let [a,b] of [
 [[410,280],[1230,285],[1650,880],[490,970],[800,180],[340,600]],
 [[716,536],[440,273]],[[680,628]],[[426,655],[805,220]],[],[[546,360],[691,650]]
 ][room])student(a,b)
 // Keep the same student and spot when returning to the room.
 const locals={
  0:[410,280,'New student','Elsőéves','I followed the smell of cinnamon to the kitchen. Now I can’t find my classroom.','A fahéj illatát követve eljutottam a konyháig. Most meg nem találom a tantermemet.'],
  1:[716,536,'Bookworm','Könyvmoly','I put a bookmark in my spellbook. It keeps moving to the chapter on teleportation.','Könyvjelzőt tettem a varázskönyvembe. Mindig átugrik a teleportálásról szóló fejezethez.'],
  2:[185,514,'Recovering student','Lábadozó diák','I tried to conjure a breeze. Turns out a tornado counts. Patchy says I can go home once the room stops spinning.','Egy kis szellőt akartam idézni. Hát, tornádó lett belőle. Patchy szerint akkor mehetek haza, ha már nem forog a szoba.'],
  3:[426,655,'Gardening club member','Kertészszakkörös diák','The roses started singing this morning. I wish they knew a second song.','Reggel óta énekelnek a rózsák. Bárcsak tudnának még egy dalt!'],
  5:[546,360,'Hungry student','Éhes diák','Gummy said the soup was hot. I just saw it melt a spoon.','Gummy szólt, hogy forró a leves. Az előbb olvadt el benne egy kanál.']
 }[room]
 if(locals){
  const [a,b,en,mag,line,szoveg]=locals
  if(room===2)student(a,b)
  const p=people.find(q=>q.x===a&&q.y===b)
  Object.assign(p,{local:true,patient:room===2,name:hu?mag:en,line:hu?szoveg:line,
   girl:room===1||room===3,style:room===2?3:room%4,width:1,face:2,step:0,
   hair:['#773849','#452f62','#944323','#ce8442','#30253b','#252637'][room],
   trim:colors[room],skin:['#b36143','#ffca98'],iris:'#35774c'})
 }
}
function clearPath(a,b){
 return a>=67&&a<=W-67&&b>=75&&b<=H-75&&!blocks.some(p=>p.type==='pool'?Math.hypot(a-p.a-153,b-p.b-153)<165:a>p.a-16&&a<p.a+p.w+16&&b>p.b-10&&b<p.b+p.h+10)
}
function actors(dt,t){
 const near=nearby(),shower=showerNear(),rest=resting?.p||restNear()
 const pool=rest?.type==='pool'
 talk.hidden=!rest&&!shower&&!near&&!dialogue
 let text=rest?'Space · '+(resting?(hu?(pool?'Kiszállás':'Felkelés'):(pool?'Leave pool':'Get up')):(hu?(pool?'Beülés a medencébe':'Lefekvés'):(pool?'Sit in pool':'Lie down'))):shower?'Space · '+(hu?(shower.on?'Zuhany elzárása':'Zuhany indítása'):(shower.on?'Turn shower off':'Turn shower on')):dialogue?dialogue.name+'\n'+dialogue.line+'\n◆':near?near.name+(hu?'  ·  Space – Beszélgetés':'  ·  Space – Talk'):''
 if(speech.textContent!==text){
  speech.textContent=text
  const id=portraits[dialogue?.name]
  portrait.hidden=!id
  if(id)portrait.src='assets/avatar-headshots/'+id+'.webp'
  talk.style.display=id?'flex':''
  talk.style.textAlign=id?'left':'center'
 }
 for(let p of people){
 if(p.name||p.seat||dialogue)continue
 p.time-=dt
 if(p.time<=0){p.face=Math.floor(Math.random()*4);p.wait=Math.random()<.23;p.time=.45+Math.random()*1.8}
 if(p.wait){p.step=0;continue}
 let [u,v]=dirs[p.face],a=p.x+u*dt*85,b=p.y+v*dt*85
 if(!clearPath(a,b)||Math.hypot(x-a,y-b)<55||people.some(q=>q!==p&&Math.hypot(a-q.x,b-q.y)<66)||seats.some(q=>Math.hypot(a-q.x,b-q.y)<38)){
 p.time=0;p.step=0;continue
 }
 p.x=a;p.y=b;p.step+=dt*8
 }
 for(let p of [...people,{x,y,face,step}].sort((a,b)=>a.y-b.y)){
 if(p.civil){
  if(p.name!=='Rick')civilian(p,t)
  continue
 }
 if(p.name==='Peppermint')continue // Drawn behind the office desk
 if(p.local){if(p.patient)patientInBed(p,t);else boy(p,t);continue}
 if(p.name&&room>=15)upstairsCharacter(p,t)
 else if(p.name&&room>=7)teacher(p,t)
 else if(p.name)resident(p,t)
 else if(resting&&!p.skin)drawRest(t)
 else boy(p,t)
 }
 for(const p of people)if(p.line&&p!==dialogue)talkBubble(p,t,p===near)
}
function talkBubble(p,t,near){
 const lift=p.name==='Rick'?162:p.patient?99:p.name==='Peppermint'?169:['Patchy','Gummy'].includes(p.name)?106:145
 c.save()
 c.translate(p.x,Math.max(24,p.y-lift+3*Math.sin(t*2.7+p.x)))
 const fill=near?'#ffe297':'#fffaf5'
 box(-17,-10,34,21,fill,10,ink)
 shape('M-6 10 L-3 16 L4 10',fill,ink)
 box(-5,8,9,3,fill)
 for(let i of [-7,0,7])oval(i,0,2.1,2.1,near?'#9c244d':ink)
 c.restore()
}
function patientInBed(p,t){
 c.save()
 c.translate(p.x,p.y)
 const breath=Math.sin(t*2)
 box(-52,-68,104,52,'#fffaf5',14,'#b9a8c9')
 c.save();c.translate(0,49+breath);c.scale(1,.93)
 torso(13,46,-67,-28)
 if(limbAtlas.naturalWidth)for(let k of [-1,1]){
  limb(8,21*k,-60,14,32,null,k>0)
  limb(1,21*k,-33,15,14,null,k>0)
 }
 // Only the student's head is visible above the loose blanket.
 c.beginPath();c.rect(-50,-127,100,68);c.clip()
 boy({...p,x:0,y:0},t)
 c.restore()
 box(-61,9,122,109,grad(9,109,'#d9f9ff','#71b4ce'),10,ink)
 box(-62,7+breath,124,16,'#f5feff',6,'#80b7cc')
 for(let k of [-1,1])shape('M'+(k*45)+' 26 l'+(-k*9)+' 65 l'+(k*13)+' -28Z','#ffffff55')
 c.restore()
}
const torsoAtlas=new Image()
torsoAtlas.src='assets/academy-torsos.webp'
const torsoIndex={Dimitri:3,Aemi:4,Peppermint:5,Zoya:6,Sabrina:7,Horatio:8,Dharma:9,Amethyst:10,Patchy:11,Gummy:12}
function torso(index,width,top,bottom){
 if(index==null||!torsoAtlas.naturalWidth)return false
 c.drawImage(torsoAtlas,index%4*256+3,Math.floor(index/4)*256+3,250,250,-width/2,top,width,bottom-top)
 return true
}
const npcSheet=new Image()
npcSheet.src='assets/academy-npcs.webp'
// Source left, top, width, height, displayed width and chin/beard baseline
const npcFrames={
 Peppermint:[20,20,343,370,66,-52],Dimitri:[415,22,360,340,62,-57],
 Aemi:[780,15,420,365,78,-54],Zoya:[1205,20,377,355,76,-55],
 Sabrina:[1635,0,295,365,54,-58],Horatio:[15,421,376,367,72,-50],
 Dharma:[406,420,370,370,78,-45],Amethyst:[783,420,410,373,82,-45],
 Patchy:[1202,425,379,330,99,-51],Gummy:[1590,405,380,350,101,-51]
}
function namedHead(name){
 if(!npcFrames[name]||!npcSheet.naturalWidth)return false
 const [x,y,w,h,size,bottom]=npcFrames[name],height=size*h/w
 c.drawImage(npcSheet,x,y,w,h,-size/2,bottom-height,size,height)
 return true
}
function resident(p,t){
 c.save();c.translate(p.x,p.y)
 let patch=p.name==='Patchy',chef=p.name==='Gummy',bull=p.name==='Amethyst',small=patch||chef
 let fur=chef?'#c62273':patch?'#7bae32':bull?'#7745ae':'#296442',skin=chef?'#f692ce':patch?'#d8a774':bull?'#ac80cf':'#afb56b'
 let swing=Math.sin(t*5+p.x+p.y)
 const coat=volume(26,fur,ink)
 const scale=chef?.60:patch?.64:bull?.89:.91
 c.scale(scale,scale)
 oval(0,0,small?29:39,8,'#36123244')
 c.translate(0,Math.sin(t*2+p.x)*1.5)
 for(let k of [-1,1]){
 if(limbAtlas.naturalWidth){
  const color=chef?'#fa78b2':'#9ec342'
  limb(small?9:2,k*14,-31,20,30,small?color:null,k<0)
  limb(small?10:3,k*14,-12,22,14,small?color:null,k<0)
  if(chef)continue
  if(small)limb(14,k*29,-56,23,39,null,k<0)
  else{
   limb(1,k*30,-32,17,17,bull?'#ae70de':'#90b54c',k>0)
   limb(13,k*29,-62,21,40,null,k<0)
  }
  continue
 }
 c.save();c.scale(k,1);shape('M5 -31 Q28 -35 24 -19 Q20 -12 23 -4 L6 -3 Q9 -13 5 -19Z',fur,ink);c.restore();oval(k*14,-4,11,6,small?fur:'#272137',ink)
 if(chef)continue
 c.save();c.scale(k,1);shape('M19 -58 C34 -68 39 -51 37 -45 Q42 -34 32 -23 L19 -28 Q24 -41 19 -58',small?grad(-58,36,fur,ink):grad(-58,36,'#514961','#201c31'),ink);c.restore()
 }
 if(torso(torsoIndex[p.name],small?52:67,-65,small?-12:-14)){
  if(bull)box(-39,-38,24,30,'#904342',3,gold)
  if(!small&&!bull){
   box(-41,-43,24,28,'#865634',5,ink)
   for(let i=0;i<4;i++)box(-40+i*6,-27,5,13,'#6a5a52',2,ink)
  }
 }else if(small){
 oval(0,-37,23,26,coat,ink)
 if(chef)box(-18,-54,36,37,cream,6,ink)
 else {oval(0,-45,15,16,fur,'#322c3d');box(12,-49,5,31,'#362a42');oval(14,-22,7,7,'#b4c6cb',ink)}
 }else{
 shape('M-29 -59 Q-12 -72 26 -61 C39 -54 26 -40 34 -15 Q19 -9 0 -21 Q-19 -9 -34 -15 C-25 -37 -39 -48 -29 -59',grad(-64,52,'#48405c','#19182b'),ink)
 oval(0,-41,bull?20:27,25,grad(-62,45,'white','#dec9b8'),ink)
 for(let k of [-1,1])poly(bull?gold:fur,k*29,-61,k*12,-64,k*18,-39)
 if(bull){poly(fur,-4,-57,5,-57,8,-35,0,-29,-6,-37);box(-39,-38,24,30,'#904342',3,gold);box(-37,-34,19,3,cream)}
 else{box(-24,-27,48,8,'#382c30',3);box(-41,-43,24,28,'#865634',5,ink);for(let i=0;i<4;i++)box(-40+i*6,-27,5,13,'#6a5a52',2,ink)}
 }
 const raster=namedHead(p.name)
 if(!raster){
 for(let k of [-1,1]){
 c.save();c.scale(k,1);shape('M16 -91 Q32 -88 46 -99 Q40 -74 19 -73Z',fur,ink);c.restore()
 poly('#d06a71',k*21,-87,k*39,-92,k*23,-78)
 if(!small){
 c.save();c.scale(k,1);c.beginPath();c.moveTo(15,-90);c.quadraticCurveTo(53,-85,41,-117);c.quadraticCurveTo(41,-99,17,-103);paint('#302334',ink);c.restore()
 }
 }
 shape('M-26 -80 C-33 -119 33 -119 26 -80 Q26 -71 30 -69 L24 -69 Q17 -54 0 -54 Q-17 -54 -24 -69 L-30 -69 Q-26 -71 -26 -80',grad(-101,46,skin,chef?'#ffbbe4':patch?'#f7ca93':bull?'#80599e':'#c3c781'),ink)
 for(let i=-2;i<=2;i++)oval(i*9,-99+Math.abs(i)*2,11,10,fur)
 shape('M-26 -96 Q-21 -108 -5 -112 L-8 -107 Q8 -114 19 -108 L14 -106 Q28 -101 24 -93 Q17 -99 11 -97 Q10 -91 0 -88 Q-3 -96 -11 -95 L-17 -90 Q-15 -98 -26 -96',fur);shape('M-19 -100 Q-12 -107 1 -107 Q-8 -104 -8 -100 L-10 -103Z','#ffffff49')
 for(let k of [-1,1]){
 oval(k*11,-81,8,6,'white',ink)
 if(small||bull){oval(k*10,-81,4.6,5,fur);oval(k*10,-81,2.4,3.8,ink);oval(k*10+1,-83,1.5,1.5,'white')}
 poly(ink,k*3,-84,k*18,-93,k*19,-89)

 }
 if(!small){
 shape('M-22 -71 Q-18 -63 -10 -65 L0 -60 L15 -65 L22 -72 Q23 -57 13 -54 L16 -51 Q8 -51 0 -45 Q-4 -52 -13 -50 L-11 -54 Q-23 -56 -22 -71',fur)
 for(let k of [-1,1])oval(k*9,-68,12,5,fur,ink)
 if(bull)box(21,-81,2,32,gold)
 }
 oval(0,-73,bull?14:8,bull?9:6,patch?'#545326':bull?'#644178':ink)
 if(small){
 shape('M-13 -68 Q-3 -63 13 -68 Q1 -54 -13 -68',ink)
 shape('M-4 -62 Q0 -65 5 -62 Q0 -60 -4 -62','#eb6882')
 for(let k of [-1,1]){
 poly('white',k*9,-66,k*5,-65,k*6,-62)
 c.save();c.scale(k,1)
 shape('M20 -82 Q25 -72 34 -76 Q32 -69 27 -69 L31 -65 Q23 -65 16 -59 Q21 -67 18 -71',grad(-83,22,fur,patch?'#adf152':'#f856ac'))
 shape('M22 -87 Q32 -87 40 -94 Q31 -82 23 -81','#ffaf9955')
 oval(15,-73,3,1.5,'#ff778c88')
 c.restore()
 }
 oval(-2,-76,3,1.4,'#ffffff88')
 }
 if(bull){
 for(let k of [-1,1]){
 oval(k*6,-73,2.4,1.8,ink)
 poly(cream,k*12,-67,k*16,-73,k*16,-66)
 poly('#562679',k*16,-62,k*9,-47,0,-59)
 }
 oval(11,-81,10,10,'#ffeeb51a',gold)
 box(18,-76,2,20,gold)
 }else if(!small){
 for(let k of [-1,1]){
 if(k===-1){
 oval(-11,-81,10.5,10.5,'#b5efff24','#241e25')
 oval(-11,-81,9,9,'#ffffff0d',gold)
 shape('M-19 -84 Q-17 -90 -10 -89 L-16 -84Z','white')
 for(let j=0;j<7;j++)oval(-21-j*.4,-79+j*3,1,1.6,gold)
 }
 poly('#489457',0,-70,k*12,-71,k*21,-76,k*16,-66,k*4,-65)
 }
 poly('#774736',3,-66,21,-59,18,-54,1,-63)
 oval(20,-57,3,4,'#a87842',ink)
 }
 if(!small){
 for(let k of [-1,1]){
 c.save();c.scale(k,1)
 shape('M27 -96 Q40 -95 42 -110 Q41 -97 35 -93Z','#a08a8055')
 for(let j=0;j<3;j++)poly('#bb9171aa',26+j*4,-99-j,28+j*4,-92-j,29+j*4,-93-j)
 shape('M2 -58 Q11 -58 18 -63 L10 -55 L12 -56 Q6 -50 2 -52',bull?'#a16ad4':'#4a935e')
 c.restore()
 }
 }
 }
 if(!small){
 if(bull){
 if(!raster)shape('M-13 -92 C-5 -100 6 -99 14 -95 Q7 -100 6 -104 Q4 -98 -7 -99Z','#c589f5')
 box(-36,-32,18,21,'#762d47',2,gold)
 poly(gold,-27,-29,-23,-22,-27,-16,-31,-22)
 if(!torsoAtlas.naturalWidth)for(let j=0;j<3;j++)oval(5,-41+j*7,1.7,1.7,gold)
 }else{
 box(-38,-40,18,10,grad(-40,10,'#ca9454','#674535'),3,ink)
 for(let j of [-35,-24])oval(j,-35,1.8,1.8,gold)
 if(!torsoAtlas.naturalWidth){
 for(let j of [-12,0,12])poly(cream,j-6,-19,j,-25,j+6,-19,j,-11)
 box(-5,-28,11,8,'#75614b',2,gold)
 }
 }
 }
 if(patch){
 if(!raster){
 poly('#93d739',-28,-87,-38,-106,-24,-101,-19,-120,-6,-111,6,-115,18,-100,-10,-98,-19,-77)
 poly('#92d535',-10,-57,0,-48,8,-57)
 box(-18,-102,42,10,'#23563b',5,ink);oval(13,-95,20,5,'#397b35',ink)
 shape('M-15 -104 Q-8 -115 15 -106 L23 -98 Q7 -105 -15 -97','#388650',ink)
 box(-5,-106,4,10,cream);box(-8,-103,10,4,cream)
 }
 shape('M-19 -62 Q-27 -43 -11 -37 Q6 -32 10 -53 Q6 -31 -12 -34 Q-29 -40 -19 -62','#d3c8b7','#383448')
 oval(15,-24,8,8,'#939dad',ink);oval(15,-24,5,5,cream)
 if(!limbAtlas.naturalWidth)oval(-29,-32,8,9,skin,ink)
 }
 if(chef){
 if(!raster){
 c.save();c.translate(-8,-105);c.rotate(-.27)
 shape('M-15 2 L-17 -12 C-35 -13 -25 -34 -13 -29 C-8 -42 10 -40 13 -29 C27 -33 32 -14 17 -12 L15 2Z',grad(-38,40,'#ffffff','#d2bfd1'),ink)
 for(let i of [-9,0,9])poly('#b5a6bf',i,-7,i-3,-22,i+2,-9)
 box(-16,-8,32,11,cream,3,ink);c.restore()
 for(let j of [0,1])oval(-34+j*4,-88+j*5,2,3,gold,ink)
 }
 shape('M-25 -26 Q-18 -38 -9 -34 Q-4 -43 4 -35 Q18 -38 24 -26Z','white')
 oval(0,-23,27,15,'#63607a',ink);oval(0,-29,27,10,cream,ink);shape('M-21 -20 Q-14 -14 6 -15 Q-11 -9 -21 -20','#c6d5f3');oval(4,-29,15,4,'#f1cb94')
 c.save();c.translate(0,-29);c.rotate(-.8+.4*swing);box(-3,-35,6,35,'#9b5836',2,ink);if(limbAtlas.naturalWidth)limb(1,0,-35,15,15,'#ff87bd');else oval(0,-28,7,7,skin,ink);c.restore()
 if(limbAtlas.naturalWidth)limb(1,24,-35,15,15,'#ff87bd',true)
 else oval(24,-28,7,7,skin,ink)
 }
 c.restore()
}
function medical(t){
 box(0,0,250,120,'#82abb9',9,ink)
 box(4,4,242,86,'#e1f3f5',6)
 box(10,9,119,76,'#47516a',8,ink)
 box(17,16,104,59,'#142d37',4)
 c.beginPath()
 for(let i=0;i<100;i++){
 let k=(i+Math.floor(t*45))%48
 c.lineTo(19+i,48+(k===20?-24:k===22?11:k===17?-6:Math.sin(k*.6)))
 }
 c.strokeStyle='#59ffbd';c.stroke()
 box(144,26,47,45,'white',5,rose);box(161,33,12,31,rose);box(151,43,32,11,rose)
 for(let i of [206,230]){box(i-9,35,18,37,'#79bbce',5,ink);box(i-9,25,18,12,cream,2,ink);box(i-8,46,16,14,'white')}
 for(let a of [6,128]){box(a,94,116,21,cream,4,ink);box(a+40,101,36,6,'#7390a0',2)}
}
function meal(i,j){
 oval(i-5,j,12,9,'#98412f');oval(i-6,j-2,9,6,'#d58041')
 for(let k of [-5,0,5])oval(i+k-5,j,1,5,'#803224')
 for(let k of [-1,1])oval(i+9,j+k*5,5,5,'#6da53a')
 oval(i+5,j+6,4,4,'#dc352e')
}
function doorSound(){
 if(!audio)return
 for(let [delay,hz] of [[0,380],[.08,635],[.14,855]]){
 let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.type='triangle';o.frequency.value=hz
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.043,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+.26)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.28)
 }
}
const contours=new Map()
function shape(d,color,line){
 let path=contours.get(d)
 if(!path){path=new Path2D(d);contours.set(d,path)}
 c.fillStyle=color;c.fill(path)
 if(line){c.lineJoin='round';c.lineWidth=1.6;c.strokeStyle=line;c.stroke(path)}
}
function bite(t,phase,trim,skin){
 let lift=(1+Math.sin(t*2.7+phase))*.5
 let hx=15-7*lift,hy=-28-31*lift
 c.save()
 if(limbAtlas.naturalWidth){
  limb(0,25,-60,18,33,trim,true,0,.78)
  c.translate(25,-32);c.rotate(Math.atan2(hy+32,hx-25)-Math.PI/2)
  limb(0,0,-5,15,6+Math.hypot(hx-25,hy+32),trim,true,.54)
 }else{
 shape('M18 -59 C30 -62 35 -50 31 -42 Q34 -31 26 -26 L16 -31 Q23 -43 15 -50Z',grad(-59,35,'white','#b6acc9'),ink)
 shape('M19 -51 Q25 -47 32 -50 L32 -44 Q26 -41 19 -45Z',trim)
 c.translate(25,-32);c.rotate(Math.atan2(hy+32,hx-25))
 let reach=Math.hypot(hx-25,hy+32)
 c.scale(reach/23,1)
 shape('M-5 -3 Q-3 -11 10 -8 L21 -6 L21 6 Q-9 12 -5 -3',grad(-8,16,'white','#c3bad0'),ink)
 box(16,-7,6,14,cream,2,ink)
 }
 c.restore()
 c.save();c.translate(hx,hy);c.rotate(-.56)
 box(-1.5,-11,3,18,'#dfe0f0',1,ink)
 oval(0,-13,4,5,'#c9dded',ink)
 if(Math.cos(t*2.7+phase)>0)oval(0,-14,4,3,'#da732c')
 if(limbAtlas.naturalWidth)limb(1,0,-7,15,15,skin[1],true)
 else{
 shape('M-6 2 Q-9 -5 -3 -5 L3 -5 Q9 -3 5 4 Q0 9 -6 2',skin[1],ink)
 oval(-3,-3,3,2,skin[0])
 }
 c.restore()
}
