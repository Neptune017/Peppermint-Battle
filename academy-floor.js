const courses=[
 ['Glacial','#dceeff','#b5cdee','#456bc1','❄'],
 ['Terra','#e9d8ae','#d6bf93','#537b31','♣'],
 ['Solar','#ffedb2','#f6d58a','#d87c17','☀'],
 ['Mind','#ffe0f0','#ffb8d7','#d33889','♡'],
 ['Ignis','#ffd09b','#e79168','#c74422','♨'],
 ['Aer','#e7fcff','#c6ebe9','#288b92','≋'],
 ['Aqua','#9cdff2','#66bde1','#125da5','◈'],
 ['Dark','#2b1d2b','#180f19','#e21c40','☾']
]
function upstairs(old,door,prop){
 if(room===6){
 W=1800;H=1200
 for(let i=0;i<4;i++){door(7+i,360+i*360,70,-1);door(11+i,360+i*360,H-70,1)}
 prop('atrium',550,380,700,380)
 for(let a of [55,255,W-415,W-215])prop('stairs',a,410,160,360)
 for(let a of [235,540,900,1260,1565])for(let b of [240,910])prop('pillar',a-25,b,50,62)
 let exit=doors.find(o=>o.i===old)
 x=exit?.a||W-135;y=exit?exit.b-exit.d*110:298;face=exit?.d===1?0:2
 }else{
 W=1320;H=1120
 let top=room>=11
 door(6,top?1010:660,top?70:H-70,top?-1:1)
 x=doors[0].a;y=top?180:H-180;face=top?2:0
 prop('board',450,90,420,135)
 for(let a of [115,1095])for(let b of [165,855])prop('relic',a,b,110,105)
 for(let a of [276,474,846,1044])for(let b of [425,620,815]){
 prop('desk',a-72,b,144,74);seats.push({x:a,y:b+111,d:1})
 }
 }
}
function classDecor({type,a,b,w,h},t){
 c.save();c.translate(a,b)
 if(type==='atrium'){
 box(0,0,w,h,grad(0,h,'#885773','#eac3d7'),54,ink)
 for(let i of [6,27]){c.strokeStyle=gold;c.lineWidth=7;c.beginPath();c.roundRect(i,i,w-2*i,h-2*i,50-i);c.stroke()}
 for(let i=60;i<w-40;i+=40)for(let j of [16,h-16])box(i,j-13,9,26,cream,3,gold)
 for(let i of [17,w-17])for(let j=55;j<h-35;j+=32)box(i-14,j,28,8,cream,3,gold)
 for(let i of [45,w-45])for(let j of [35,h-35])oval(i,j,20,16,cream,gold)
 for(let i of [160,w-160]){
 box(i-13,34,26,22,gold,2)
 poly(rose,i-65,44,i+65,44,i+65,186,i,235,i-65,186)
 box(i-74,39,148,9,gold,4,ink)
 emblem('♛',i,131,cream,70)
 }
 }else{
 const [name,,,color,symbol]=courses[room-7]||[null,null,null,room===16?"#487ccc":"#d35c95"],dark=room===14
 box(0,9,w,h,'#28102e32',14)
 if(type==='desk'){
 box(0,0,w,h,grad(0,h,dark?'#411d2a':'#cc8857','#522434'),8,ink)
 box(2,1,w-4,h-16,grad(0,h,dark?'#562332':'#f0bb83',dark?'#241921':'#c78354'),6,gold)
 box(6,60,w-12,9,color,3)
 for(let i of [34,70]){
 box(i,11,36,39,cream,4,ink)
 for(let j=19;j<45;j+=6)box(i+5,j,22,1,'#a27d65')
 }
 box(114,20,14,20,color,5,ink)
 shape('M120 26 Q115 -2 137 -9 Q138 9 120 26',cream,ink)
 }else if(type==='board'){
 box(0,0,w,h,'#753c37',12,gold);box(10,9,w-20,h-19,dark?'#160a15':'#21353c',5,color)
 emblem(name,w/2,50,dark?'#ff5362':cream,38)
 for(let i of [67,w-67]){
 oval(i,64,38,38,'#ffffff0d',color);emblem(symbol,i,64,cream,42)
 }
 for(let i=0;i<3;i++)box(137,82+i*10,146-i*19,2,'#efe5cf98')
 box(318,119,38,5,cream,2)
 }else{
 c.translate(55,51)
 oval(0,30,54,30,ink,gold);oval(0,21,51,27,color,gold)
 oval(0,17,44,22,'#251935',cream)
 let light=c.createRadialGradient(0,-29,1,0,-29,88);light.addColorStop(0,color);light.addColorStop(1,color+'00');oval(0,-29,88,88,light)
 if(room===8){
 for(let i=-2;i<=2;i++){c.save();c.rotate(i*.41);shape('M0 18 Q-40 -24 0 -82 Q38 -25 0 18',grad(-80,90,'#bdde54','#246044'),ink);box(-1,-58,2,70,'#e1ed87');c.restore()}
 }else if(room===7){
 for(let i of [-1,1,0]){c.save();c.rotate(i*.53);poly('#66bafa',-16,12,-19,-48,0,-86,18,-48,13,12);poly('white',0,-86,-19,-48,0,-39);poly('#c7fdff',0,-86,18,-48,0,9);c.restore()}
 }else if(room===11){
 c.scale(1,1+.07*Math.sin(t*7))
 shape('M-28 9 C-54 -34 -13 -35 -21 -65 L-3 -45 Q14 -67 3 -91 C51 -57 45 12 13 19Z',grad(-90,108,'#ff4328','#ffbf24'))
 shape('M-14 10 Q-25 -9 6 -46 Q36 15 0 19Z','#fff690')
 }else if(room===13)fountain(0,14,47,t)
 else if(room===14){
 for(let i of [-1,0,1]){let j=-33+Math.abs(i)*19;box(i*23-7,j,14,48-j-36,'#aa1238',3,gold);oval(i*23,j-9,5,11+Math.sin(t*7+i)*3,'#ffce6b')}
 emblem('☾',0,-78,'#ff4451',43)
 }else{
 c.translate(0,-34+Math.sin(t*2)*6)
 oval(0,0,41,41,color,gold)
 emblem(symbol,0,0,cream,52)
 c.rotate(t*.7);c.beginPath();c.ellipse(0,0,57,20,0,0,Math.PI*2);c.strokeStyle=cream;c.lineWidth=3;c.stroke()
 oval(57,0,6,6,gold)
 }
 }
 }
 c.restore()
}
function emblem(str,x,y,color,size){
 c.save();c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px Georgia, "Segoe UI Symbol"';c.fillText(str,x,y);c.restore()
}
function classmates(student,add){
 if(room===6){
 for(let point of [[335,172],[760,301],[1290,167],[481,661],[1315,720],[685,930],[1110,977]])student(...point)
 return
 }
 for(let i of [0,2,3,4,6,7,8,10])student(seats[i].x,seats[i].y,seats[i])
 if(room===8)add('Horatio',660,365,'A seed can split a stone. What do you think it needs most? Time, and a little water.','Egy mag a követ is képes megrepeszteni. Tudod, mi kell hozzá? Idő és egy kis víz.')
 if(room===12)add('Sabrina',660,365,'Keep the feather in the air. If you blow the books off the desks again, you’re picking them up.','Tartsd a levegőben a tollpihét! Ha megint lefújod a könyveket a padokról, te szeded össze őket.')
 if(room===14)add('Zoya',660,365,'Watch your shadow. If it moves before you do, tell me immediately.','Figyeld az árnyékodat! Ha előbb mozdul, mint te, azonnal szólj.')
}
function teacher(p,t){
 const raster=!!npcSheet.naturalWidth
 const z=p.name==='Zoya',h=p.name==='Horatio',accent=z?'#cf163d':h?'#87a342':'#54d3d0',hair=z?'#261526':h?'#625442':'#efc465',skin=z?'#ffe0e4':h?'#dca475':'#ffceae'
 c.save();c.translate(p.x,p.y);const scale=z?.89:h?.95:.91;c.scale(scale,scale);oval(0,0,34,8,'#26112d50');c.translate(0,Math.sin(t*2)*1.5)
 shape('M-24 -69 Q-33 -42 -62 -7 Q-35 2 -12 -13 L15 -12 Q35 1 50 -11 Q29 -34 22 -66Z',grad(-65,65,accent,ink),ink)
 if(z)shape('M-26 -97 Q-18 -127 16 -106 Q29 -98 28 -82 C26 -56 57 -62 43 -28 Q24 -51 9 -46 L-45 -35 Q-29 -55 -26 -97',grad(-90,64,hair,'#991431'),ink)
 if(!raster&&!z&&!h)shape('M-16 -96 C-55 -130 -69 -83 -46 -54 Q-51 -81 -20 -84Z',grad(-106,57,cream,'#b07530'),ink)
 for(let k of [-1,1]){
 c.save();c.scale(k,1)
 if(limbAtlas.naturalWidth){
  limb(z?9:2,11,-36,16,36,z?skin:null)
  limb(3,13,-12,21,14)
  limb(1,36,-46,17,16,skin,true)
  c.save();c.translate(26,-64);c.rotate(-.32)
  limb(13,0,-6,23,30);c.restore()
 }else{
 box(4,-36,15,34,z?skin:'#241f31',6,ink);oval(13,-4,12,6,'#251d29',ink)
 shape('M15 -65 Q32 -76 34 -49 L42 -43 L32 -34 Q16 -40 15 -65', '#282538',ink)
 oval(37,-39,8,7,skin,ink)
 shape('M10 -61 Q19 -81 33 -69 L37 -57 Q20 -55 10 -61',grad(-74,20,'#fff','#646072'),ink)
 for(let i=19;i<36;i+=4)box(i,-58,2,7,'#c7c3ca')
 }
 if(!raster&&(z||h)){
 c.translate(0,h?7:0)
 shape('M12 -98 C28 -105 37 -112 26 -129 Q53 -100 20 -87Z',grad(-124,35,'#17101c',z?'#951633':'#876337'),ink)
 poly(skin,18,-87,39,-92,22,-76)
 }
 c.restore()
 }
 if(!torso(torsoIndex[p.name],z?55:50,-69,z?-19:-23)){
 shape('M-21 -63 Q0 -75 21 -63 Q15 -40 26 -24 L-24 -24 Q-14 -43 -21 -63Z',volume(22,z?'#49293f':h?'#dca475':'#fffaf1',z?'#1a1120':h?'#754133':'#aaa1be'),ink)
 if(z)shape('M-18 -43 L17 -43 L30 -19 L-28 -19Z','#251926',gold)
 box(-19,-36,38,5,'#402639',2);oval(11,-33,4,4,gold)
 if(h)shape('M-26 -38 Q0 -37 18 -65 L22 -54 Q7 -30 -21 -26Z',cream,ink)
 else poly(accent,-6,-64,6,-64,3,-58,6,-46,0,-41,-6,-46,-3,-58)
 }
 if(!namedHead(p.name)){
 shape('M-24 -91 C-22 -118 22 -118 24 -91 Q25 -63 0 -60 Q-25 -63 -24 -91',skin,ink)
 for(let k of [-1,1]){
 oval(k*10,-81,7,4,'white',ink);oval(k*10,-81,3.8,4,z?'#ed1341':h?'#513929':'#25629a');oval(k*10-1,-82,1,1,'white')
 poly(hair,k*3,-84,k*18,-92,k*18,-88)
 if(!h)oval(k*23,-73,2,4,gold)
 }
 poly('#972543',-6,-69,6,-69,0,-66)
 if(z){
 shape('M-26 -74 C-39 -123 35 -129 26 -73 L18 -91 L5 -87 L1 -97 L-3 -86 L-18 -91Z',hair)
 oval(0,-92,3,4,'#fc204a',gold)
 }else if(h){
 shape('M-25 -84 Q-27 -111 -6 -107 L1 -116 Q5 -107 22 -110 L25 -85 Q10 -100 -4 -97Z',hair)
 shape('M-22 -76 Q-15 -62 0 -65 Q16 -62 22 -76 Q20 -58 0 -50 Q-20 -58 -22 -76',grad(-75,25,hair,'#e1cfbe'))
 for(let k of [-1,1]){oval(k*7,-71,9,3,hair);for(let i=0;i<4;i++)oval(k*(23-i*2),-90-i*5,4,5,accent)}
 }else shape('M-22 -79 C-35 -116 -4 -115 2 -100 C20 -134 47 -103 30 -83 Q30 -111 7 -97 Q-16 -98 -22 -79',grad(-117,37,cream,hair),ink)
 }
 if(z||h){
 box(39,-89,5,92,h?'#80512f':'#301829',3,ink)
 if(h){shape('M39 -78 C2 -113 69 -126 53 -94 Q45 -83 37 -99 Q51 -89 47 -105 C36 -110 22 -101 44 -82Z','#80512f',ink);for(let i=0;i<4;i++)oval(36+i%2*10,-79+i*12,6,3,accent)}
 else{oval(42,-102,18,18,'#7b0736',accent);emblem('⛧',42,-102,'#ffd3cc',28)}
 }else for(let k of [-1,1]){c.save();c.scale(k,1);poly('#afffff',33,-43,49,-57,45,-49,55,-55,40,-37,43,-46);c.restore()}
 c.restore()
}
