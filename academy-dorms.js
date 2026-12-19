const upperTiles=[
 ['', '#ffeaf1','#f7b7d2'],['','#eceafa','#c4d2ec'],['','#f8e6d5','#e7c4c0'],
 ['','#fff1ed','#ffcddd'],['','#e2f2fa','#bad4e8'],['','#fff0e8','#efcdd9']
]
function thirdFloor(old,door,prop){
 W=room===15?1800:1400;H=room===15?1200:1060
 if(room===15){
  door(16,445,70,-1);door(17,900,70,-1);door(18,1355,70,-1)
  door(19,445,H-70,1);door(20,1355,H-70,1)
  for(let a of [55,W-215])prop('stairs',a,410,160,360)
  for(let a of [300,600,1200,1500])for(let b of [345,735])prop('pillar',a-25,b,50,62)
  for(let a of [325,1225])prop('banner',a,447,250,230)
  prop('flowers',785,946,230,78)
  let exit=doors.find(d=>d.i===old)
  x=exit?.a||135;y=exit?exit.b-110*exit.d:300;face=exit?.d===1?0:2
  return
 }
 const bath=room>=19
 door(15,700,bath?70:H-70,bath?-1:1)
 x=700;y=bath?195:H-185;face=bath?2:0
 if(bath){
  for(let a of [140,370,880,1110])prop('shower',a,115,150,78)
  for(let [a,b] of [[320,515],[1080,515],[700,762]])prop('pool',a-153,b-153,306,306)
  for(let a of [130,1050])prop('towels',a,850,220,88)
 }else if(room===17){
  for(let a of [110,1030]){
   for(let b of [120,385])prop('books',a,b,260,116)
   prop('flowers',a,727,260,80)
  }
  prop('office',512,344,376,118)
  for(let a of [462,888])prop('pillar',a,226,50,62)
 }else{
  for(let a of [120,1000]){
   for(let b of [140,473])prop('bunk',a,b,280,195)
   prop('desk',a+70,797,144,74);seats.push({x:a+142,y:908,d:1})
  }
  for(let a of [470,780])prop('cabinet',a,116,150,120)
 }
}
function dormPeople(student,add){
 if(room===15){for(let pt of [[325,280],[1110,247],[900,665],[380,911],[1570,900]])student(...pt)}
 if(room===16)add('Dimitri',627,532,'Careful with the umbrella. The last person who opened it indoors froze the curtains.','Óvatosan az esernyővel! Aki legutóbb idebent kinyitotta, jéggé fagyasztotta a függönyt.')
 if(room===17)add('Peppermint',700,356,'A sweet for the road? The pink ones taste like your happiest memory.','Kérsz egy cukorkát útravalónak? A rózsaszínnek olyan íze van, mint a legszebb emlékednek.')
 if(room===18)add('Aemi',756,520,'Looking for the archery range? So am I. Apparently the pillows are off limits.','Az íjászpályát keresed? Én is. Állítólag a párnákra tilos célozni.')
 if(room===16||room===18){
  student(510,798);student(905,370)
  const s=seats[0];student(s.x,s.y,s)
 }
 if(room>=19)for(let pt of [[265,290],[935,293],[935,801],[492,730]])student(...pt)
}
function showerNear(){
 return blocks.find(p=>p.type==='shower'&&Math.abs(x-p.a-75)<96&&y>=p.b&&y<p.b+211)
}
function water(t){
 for(let p of blocks)if(p.on&&p.type==='shower'){
 c.save();c.translate(p.a+75,p.b+31)
 oval(0,125,61,17,'#5bbadd55')
 for(let i=0;i<36;i++){
 let v=(i*.382+t*1.9)%1,u=(i%9-4)*(4+v*7)
 box(u,v*116,2,12,'#dcfcffdb',1)
 if(v>.72)oval(u,122+Math.sin(i)*8,v*6,2,'#eeffffcc')
 }
 c.restore()
 }
}
function carpet(){
 if(room<15||room>18)return
 let a=W/2,b=H/2,r=room===15?222:184
 box(a-r,b-115,2*r,230,room===16?'#4673be':room===17?'#853878':'#c33474',37,gold)
 box(a-r+9,b-106,2*r-18,212,'#ffffff0d',31,cream)
 for(let i=0;i<9;i++){
 c.save();c.translate(a,b);c.rotate(i*2*Math.PI/9)
 shape('M0 0 Q12 -68 65 -52 Q25 -42 0 0',cream);c.restore()
 }
}
function dormArt({type,a,b,w,h},t){
 const accent=room===16||room===19?'#537bc4':'#de5596'
 c.save();c.translate(a,b)
 if(type==='pool'){
 c.translate(153,153)
 oval(0,6,155,155,'#61495a',ink)
 for(let i=0;i<24;i++){
 c.rotate(Math.PI/12);box(-21,-155,42,38,i%2?cream:'#e1c9be',9,'#a98184')
 }
 oval(0,0,131,131,grad(-130,260,'#217db2','#6ee6ed'),cream)
 for(let i=0;i<7;i++){
 let q=(i*.133+t*.27)%1
 oval(81*Math.cos(i*4),72*Math.sin(i*4),5+34*q,4+20*q,'#ffffff08','rgba(255,255,255,'+(1-q)*.65+')')
 oval(92*Math.cos(i*7)+9*Math.sin(t+i),65*Math.sin(i*7)-97*q,14+q*18,23+q*24,'rgba(255,255,255,'+(1-q)*.22+')')
 }
 }else if(type==='shower'){
 box(0,-24,w,h+29,accent,12,gold)
 for(let i=0;i<4;i++)box(i*36+4,-18,34,94,'#ffffff77',4)
 box(69,-25,12,84,'#e1ebff',5,ink)
 box(45,52,60,8,gold,4,ink)
 for(let i of [46,104])oval(i,56,10,10,i===46?'#4eaaf3':'#ec6273',cream)
 showerDetail()
 oval(75,151,23,10,'#747689',cream)
 for(let i=-2;i<=2;i++)box(73+i*6,146,3,10,ink)
 }else if(type==='towels'){
 linen(accent)
 }else if(type==='banner'){
 panelWall()
 }else if(type==='bunk'){
 box(0,0,w,h,'#9b5838',9,ink)
 for(let v of [3,94]){
 box(8,v,264,83,cream,8,gold);box(15,v+9,60,63,'white',12,'#cfbebe')
 box(80,v+2,190,79,grad(v,84,'white',accent),8)
 box(92,v+4,10,74,accent,3)
 box(0,v+79,w,10,'#894431',2,gold)
 }
 for(let i of [5,211,255,275])box(i-4,-6,9,205,'#744331',4,gold)
 for(let j=25;j<193;j+=29)box(211,j,44,7,cream,2,ink)
 }else if(type==='office'){
 const principal=people.find(p=>p.name==='Peppermint')
 if(principal)upstairsCharacter({...principal,x:w/2,y:14},t)
 box(0,0,w,h,grad(0,h,'#c58148','#552236'),12,ink)
 for(let i of [10,133,256])box(i,72,110,38,'#864236',6,gold)
 box(-7,0,w+14,70,'#bd794f',10,gold);box(115,0,146,70,'#723859',3,gold)
 box(147,7,76,51,cream,3,ink)
 if(principal)for(let k of [-1,1]){
  const hand=w/2+k*26
  oval(hand,6,10,5,'#4e24434d')
  box(hand-8,-6,16,7,cream,2,ink)
  if(limbAtlas.naturalWidth)limb(1,hand,-5,18,14,null,k>0)
 else oval(hand,2,8,6,grad(-4,12,'#ffd7a6','#ec915b'),ink)
 }
 for(let j=17;j<54;j+=7)box(156,j,56,2,'#ac8a6e')
 oval(53,34,28,21,cream,gold)
 for(let i=0;i<9;i++)oval(53+18*Math.cos(4*i),34+13*Math.sin(i),7,7,rose,cream)
 box(308,15,30,38,'#663477',4,gold)
 shape('M320 27 Q312 -25 357 -44 Q352 -4 320 27',cream,ink)
 }
 c.restore()
}
function upstairsCharacter(p,t){
 c.save();c.translate(p.x,p.y)
 let principal=room===17,girl=room===18
 if(principal){
 box(-66,-151,132,137,'#b52f68',39,gold)
 box(-55,-139,110,121,'#e473a6',31,cream)
 for(let i of [-32,0,32])oval(i,-118,5,5,gold)
 }
 if(!principal){
 if(girl&&!npcSheet.naturalWidth)shape('M-22 -101 Q-57 -89 -39 -64 Q-66 -40 -31 -29 L38 -32 Q61 -56 37 -66 Q50 -90 23 -99Z',grad(-99,66,'#562579','#a942cb'),ink)
 else if(!girl)shape('M-16 -57 Q-28 -27 -50 -9 L-14 -18 L16 -18 L40 -8 L15 -55Z','#252b46',ink)
 boy({...p,face:2,step:0,x:0,y:0,trim:girl?'#f9762b':'#23509e',hair:girl?'#fff5ea':'#20202f',skin:girl?['#773b51','#b66f64']:['#cd805a','#ffdab6'],iris:'#549dd9'},t)
 if(girl){
 if(!npcSheet.naturalWidth){
 for(let k of [-1,1]){
 c.save();c.scale(k,1)
 shape('M19 -93 C42 -89 36 -111 31 -114 C59 -91 27 -70 18 -83Z',grad(-114,36,'#81403a','#291322'),ink)
 shape('M18 -88 Q16 -70 28 -72 Q17 -67 24 -61 Q8 -65 18 -88','#fff9ec')
 c.restore()
 }
 shape('M-25 -92 Q-10 -119 18 -105 Q28 -101 22 -86 Q20 -99 8 -93 Q3 -85 -9 -86 Q-2 -90 -3 -96 Q-10 -89 -25 -92','#fff6e6')
 }
 shape('M-17 -34 L18 -34 L26 -17 Q0 -11 -26 -17Z','#2e243b',ink)
 }
 // Bent sleeve, cuff and closed hand around the grip.
 if(limbAtlas.naturalWidth){
  const stripe=girl?'#f9762b':'#23509e'
  limb(0,-23,-60,17,25,stripe,false,.06,.96)
  c.save();c.translate(-23,-42);c.rotate(Math.PI/2)
  limb(0,0,-5,16,24,stripe,false,.56);c.restore()
 }else{
 shape('M-17 -61 Q-28 -65 -30 -48 L-39 -49 L-40 -35 Q-18 -26 -17 -45Z',grad(-60,28,'white','#aaa4bf'),ink)
 poly(girl?'#f9762b':'#23509e',-30,-53,-18,-50,-19,-45,-31,-48)
 box(-39,-49,7,15,cream,2,ink)
 }
 c.save();c.translate(-43,-42)
 if(girl){
 shape('M5 -46 L11 0 L5 40 L9 0Z','#f1cb85')
 shape('M5 -46 C-17 -32 0 -18 -4 0 C0 17 -17 25 5 40 Q-6 28 3 12 L3 -12 Q-6 -32 5 -46Z',grad(-46,86,'#e1a255','#75304a'),ink)
 box(-4,-10,8,20,'#633139',2,gold)
 }else{
 c.rotate(-.16)
 poly(grad(-60,45,'#97eeff','#2750b7'),0,-60,-13,-13,0,-18,13,-13)
 poly('#e7ffff',0,-60,-5,-16,1,-18)
 box(-3,-18,6,41,cream,2,ink)
 box(-5,-19,10,5,gold,2,ink)
 shape('M0 21 L0 26 C0 37 15 35 13 25 L9 25 Q8 32 5 26 L5 21Z','#80cfff',ink)
 }
 const palm=girl?'#bc7464':'#ffd2aa'
 if(limbAtlas.naturalWidth)limb(1,0,-8,17,17,palm)
 else{
 box(-7,-6,15,14,grad(-6,14,palm,girl?'#894652':'#e69b68'),5,ink)
 for(let j of [-2,2])box(-6,j,6,1,'#763b456e')
 oval(4,-4,4.5,3.3,palm,ink)
 }
 c.restore()
 }else{
 c.scale(.94,.94)
 c.save();c.translate(0,-62);c.scale(.79,.88);c.translate(0,62)
 if(torso(torsoIndex[p.name],67,-70,5)){
  for(let k of [-1,1])if(limbAtlas.naturalWidth)limb(12,k*35,-65,24,66,null,k>0)
  else box(k*35-11,-60,22,65,grad(-60,65,'#59367b','#291c3d'),10,ink)
 }else{
 shape('M-52 -9 Q-47 -78 -18 -68 L18 -68 Q47 -78 52 -9Z',volume(50,'#51405f','#161426'),ink)
 poly(volume(24,'#ffcf53','#b65522'),-25,-64,25,-64,19,-8,-19,-8)
 poly('#732688',-9,-63,9,-63,4,-51,9,-33,0,-25,-9,-33,-4,-51)
 }
 for(let k of [-1,1]){
 oval(k*35,-60,18,10,'#b5b3cd',ink)
 for(let i=0;i<5;i++)box(k*35-12+i*5,-58,4,13,'#e0dbed')

 }
 c.restore()
 if(!namedHead(p.name)){
 oval(0,-87,27,29,'#ffc091',ink)
 shape('M-26 -80 Q-40 -98 -27 -111 Q-17 -109 -8 -122 Q31 -128 29 -94 Q14 -111 -3 -98 L-16 -97Z',grad(-122,40,'#80e2da','#064159'),ink)
 for(let k of [-1,1]){
 oval(11*k,-87,6,4,'white',ink);oval(11*k,-87,3,4,'#0e5e76')
 c.save();c.scale(k,1);shape('M0 -76 Q8 -81 15 -76 Q24 -72 26 -82 Q29 -66 0 -71Z','#086172',ink);c.restore()
 }
 poly('#085261',-8,-65,8,-65,0,-52)
 }
 box(67,-75,6,80,gold,2,ink);oval(70,-85,24,24,'#dfa7e499',gold)
 for(let i=0;i<8;i++)oval(70+15*Math.cos(i*4),-78+9*Math.sin(i),6,6,rose,cream)
 }
 c.restore()
}
