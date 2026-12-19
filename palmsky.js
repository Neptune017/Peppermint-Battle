// Palmsky uses negative room IDs so academy uniforms and bath rules stay separate.
const districtNames=()=>hu?['Piac utca','Állomás tér','Tengerpart','Városi park']:['Market Street','Station Square','Seafront','City Park']
const cityArt=Array.from({length:4},(_,i)=>{
 const img=new Image()
 img.src='assets/palmsky-'+i+'.webp?v=la1'
 return img
})
// Landmarks and collision data are in source pixels; actors use world units.
const cityScale=1.375
const streetY=[608,669,599,550]
const sidewalks=[[479,698],[522,735],[450,662],[404,612]]
const parked=[
 [[0,487,211,569],[1310,484,1536,569],[0,637,266,969],[1208,637,1536,969]],
 [[21,567,206,632],[1334,565,1516,632],[463,531,521,561],[1017,531,1076,561],[0,761,461,833],[1078,761,1536,833],[496,843,565,981],[974,843,1040,981]],
 [[23,506,239,581],[1302,502,1509,581],[500,462,566,493],[1076,462,1150,493],[0,700,245,823],[1322,712,1536,834]],
 [[12,441,165,499],[1358,440,1527,499],[416,412,477,447],[1069,412,1129,447],[119,411,190,441],[1340,411,1410,441],[195,725,307,808],[414,898,506,993],[1000,743,1110,833],[1405,738,1495,824]]
]
const academyGate=[900,1130],cityGate=[768,861]
const citizens=[]
function enterCity(i,from=0){
 room=-1-i;W=1536*cityScale;H=1024*cityScale
 blocks=[];doors=[];seats=[];people=[];resting=null;dialogue=null;talk.hidden=true
 x=(from===0?768:from>0?116:1420)*cityScale
 y=(from===0?704:streetY[i])*cityScale
 face=from===0?0:from>0?3:1
 held=[];step=0;fade=1
 document.querySelector('header small').textContent='PALMSKY CITY  •  '+(i+1)+' / 4'
 document.querySelector('header span').textContent=districtNames()[i]
 document.querySelector('footer').textContent='←  '+districtNames()[(i+3)%4]+'     •     '+districtNames()[(i+1)%4]+'  →'
 citizens.length=0
 for(let j=0;j<7;j++){
  const n=(j+3*i)%9
  const px=[220,352,634,887,980,1145,1308][j]
  const py=sidewalks[i][j%2]+(j%3-1)*6
  citizens.push({n,x:px,y:py,d:j%3?1:-1,phase:j,pace:27+n*3})
 }
 for(const [a,b] of [[[390,792],[1110,873]],[[635,808],[905,920]],[[357,793],[1123,830]],[[894,848],[367,850]]][i])
  citizens.push({n:(citizens.length+i)%9,x:a,y:b,d:0,phase:0,pace:0})
}
function cityWalk(i,wx,wy){
 const a=wx/cityScale,b=wy/cityScale
 const alley=i===0&&a>665&&a<869
 const market=i===0&&a>1291&&a<1327
 if(a<25||a>1511||b<(alley?389:market?342:[463,512,443,398][i])||b>994)return false
 if(parked[i].some(([l,t,r,d])=>a>=l&&a<=r&&b>=t&&b<=d))return false
 if(i===2&&b>931)return false
 if(i===3&&Math.hypot((a-245)/1.35,b-777)<89)return false
 return true
}
function cityTravel(a,b,u){
 if(room===0&&Math.hypot(a-900,b-1130)<44){doorSound();enterCity(0);return true}
 if(room>=0)return false
 const i=-room-1
 a/=cityScale;b/=cityScale
 if(i===0&&Math.hypot(a-768,b-861)<46){
  doorSound();load(0);x=900;y=1022;face=0;return true
 }
 if(cityWalk(i,a*cityScale,b*cityScale)&&b<=sidewalks[i][1]+25&&((a<45&&u<0)||(a>1491&&u>0))){
  doorSound();enterCity((i+u+4)%4,u);return true
 }
 return false
}
function portal([a,b],t,title){
 c.save();c.translate(a,b)
 oval(0,0,77,23,'#37125966')
 for(let j=0;j<3;j++){
  c.beginPath();c.ellipse(0,0,65-j*9,19-j*3,0,0,Math.PI*2)
  c.strokeStyle=['#fff3ba','#8b49fc','#6efcfa'][j];c.lineWidth=4;c.stroke()
 }
 const g=c.createRadialGradient(0,-48,1,0,-48,57)
 g.addColorStop(0,'#fffaff');g.addColorStop(.38,'#70ffff');g.addColorStop(.8,'#6741d8');g.addColorStop(1,'#29104c')
 c.shadowColor='#36faff';c.shadowBlur=15
 oval(0,-51,38,53,g,gold)
 for(let j=0;j<4;j++){
  c.beginPath();c.ellipse(0,-51,10+8*j,15+11*j,0,t*2+j,t*2+j+3.8)
  c.strokeStyle=j%2?'#fff5b9':'#b8ffff';c.lineWidth=2;c.stroke()
 }
 c.shadowBlur=0
 for(let j=0;j<16;j++){
  let h=(j*31+t*36)%107
  oval(54*Math.sin(j*23+t),-h,1.8,2.8,'#fff6bd')
 }
 label(title,108,-75+Math.sin(t*2)*3)
 c.restore()
}
function cityScene(t,dt){
 const i=-1-room,img=cityArt[i],sy=streetY[i]
 c.save();c.scale(cityScale,cityScale)
 if(img.naturalWidth)c.drawImage(img,0,0,1536,1024)
 const signs=[
 [[264,202,'Otthon','Home'],[760,89,'Toy Land • Játékbolt','Toy Land'],[1295,128,'Zöldségpiac','Produce Market']],
 [[220,288,'Gym Shark','Gym Shark'],[767,209,'Vasútállomás','Train Station'],[1350,294,'Könyvtár','Library']],
 [[245,102,'Jet lakása',"Jet’s Apartment"],[244,270,'Művészgaléria','Art Gallery'],[1360,306,'Óriáskerék','Ferris Wheel'],[768,911,'Strand','Beach']],
 [[768,73,'Palmsky Pláza','Palmsky Plaza'],[236,672,'Városi park','City Park']]
 ]
 for(const [a,b,h,e] of signs[i])label(hu?h:e,a,b)
 for(const d of [-1,1]){
  const a=d<0?182:1354
  label(d<0?'← '+districtNames()[(i+3)%4]:districtNames()[(i+1)%4]+' →',a,sy-6)
  for(let j=0;j<2;j++){
   c.save();c.translate(d<0?42:1494,sy-6);c.scale(d,1);c.translate(-j*18+Math.sin(t*3)*4,0)
   shape('M-8 -15 L10 0 -8 15 -16 15 0 0 -16 -15Z',cream,ink);c.restore()
  }
 }
 if(!i)for(const [,a,b] of frontSteps){
  c.save();c.translate(a,b-28+Math.sin(t*3)*4)
  shape('M-16 5 L0 -10 L16 5 L10 10 L0 1 L-10 10Z',cream,ink);c.restore()
 }
 if(!i)portal(cityGate,t,hu?'Akadémia':'Academy')
 for(const q of citizens){
  if(!q.d)continue
  const next=q.x+q.d*dt*q.pace
  if(next<105||next>1431||!cityWalk(i,next*cityScale,q.y*cityScale)||Math.hypot(next-x/cityScale,q.y-y/cityScale)<32&&q.d*(x/cityScale-q.x)>0){q.d*=-1;continue}
  q.x=next;q.phase+=dt*6
 }
 c.restore()
 for(const q of [...citizens.map(p=>({...p,x:p.x*cityScale,y:p.y*cityScale})),{x,y,hero:true}].sort((a,b)=>a.y-b.y)){
  if(q.hero)boy({x,y,face,step},t)
  else civilian(q,t)
 }
}

function civilian({n,x,y,d,phase},t){
 const skin=['#f9be8b','#ad6647','#ffdbb0','#784335'][n%4]
 const hair=['#382336','#ae4527','#f7bd4c','#50262b','#514175'][n%5]
 const shirt=['#ce425d','#14a694','#f69a35','#7352af','#387fbe','#e35392','#698b39','#fdcb43','#22707e'][n]
 const skirt=n%3===1,walk=d?Math.sin(phase):0,scale=.84+n%4*.042
 c.save();c.translate(x,y)
 oval(0,0,29,7,'#4e234044')
 c.scale(d<0?-scale:scale,scale)
 for(const k of [-1,1]){
  c.save();c.translate(d?k*3:k*9,-34);c.rotate(k*walk*.48)
  box(-7,0,14,31,skirt?skin:grad(0,32,'#253552','#47648b'),6,ink)
  oval(d?4:0,30,10,6,'#fff6df',ink);box(-5,29,13,3,shirt,1)
  c.restore()
 }
 c.translate(0,-Math.abs(walk)*2+Math.sin(t*2+n))
 if(skirt)oval(-5,-70,29,36,hair,ink)
 function arm(k){
  c.save();c.translate(d?-k*6:k*20,-54);c.rotate(-k*walk*.62-k*.13)
  box(-6,1,13,26,skin,6,ink);oval(0,26,7,7,skin,ink)
  box(-8,-5,17,17,shirt,6,ink);box(-8,8,17,3,cream,1)
  c.restore()
 }
 arm(-1)
 shape('M-17 -59 Q0 -68 17 -59 L21 -28 Q0 -23 -21 -28Z',grad(-59,40,shirt,'#542d52'),ink)
 if(skirt)shape('M-17 -37 L17 -37 L25 -19 Q0 -10 -25 -19Z',shirt,ink)
 if(n%3===0)for(let j of [-50,-43,-36])box(-18,j,36,3,cream,1)
 if(n%3===2){poly('#75402f',-13,-58,-7,-60,18,-31,14,-28);box(5,-40,21,17,'#b36333',5,ink);oval(16,-34,2,2,gold)}
 arm(1)
 oval(0,-80,27,26,skin,ink)
 shape('M-26 -73 Q-37 -92 -20 -104 Q-3 -116 16 -106 Q29 -103 29 -85 Q15 -86 9 -95 Q3 -85 -16 -86 L-20 -71Z',grad(-109,38,hair,'#301e31'),ink)
 if(skirt)oval(-18,-105,13,12,hair,ink)
 if(n%3===0){shape('M-28 -92 Q-26 -118 6 -111 Q23 -109 26 -91Z',shirt,ink);box(-2,-95,37,6,shirt,3,ink)}
 if(d)oval(-14,-76,6,8,skin,ink)
 for(const a of d?[15]:[-10,10]){
  oval(a,-77,5,6,n===5?'#332b47':'white',ink)
  oval(a+1,-77,3.8,5,'#301827');oval(a+2,-79,1.3,1.3,'white')
 }
 c.save();c.translate(d?15:0,-66);shape('M-5 0 Q0 5 5 -1 Q0 2 -5 0',ink);c.restore()
 c.restore()
}
