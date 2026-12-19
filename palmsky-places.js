const HOME=-5,MARKET=-6
const frontSteps=[[HOME,265,475],[MARKET,1295,480]]
const farmer=new Image()
farmer.src='assets/palmsky-rick.webp'
const oak='#804231',stone='#885e52',mint='#287e78'
const stalls=[[85,270,0],[490,270,1],[895,270,2],[85,626,3],[895,626,4]]
function placeTravel(a,b,v){
 if(room===-1&&v<0){
  for(const [id,u,h] of frontSteps)if(Math.abs(a/cityScale-u)<55&&b/cityScale<=h){
   doorSound();openPlace(id);return true
  }
 }
 if(room>HOME)return false
 if(v>0&&Math.abs(a-exitX())<85&&b>=H-82){
  const [,u,h]=frontSteps.find(([id])=>id===room)
  doorSound();enterCity(0);x=u*cityScale;y=(h+39)*cityScale;face=2
  return true
 }
 return false
}
function exitX(){return room===HOME?358:650}
function openPlace(id){
 room=id;W=1300;H=930;blocks=[];seats=[];doors=[];people=[];held=[];step=0;face=0;fade=1
 resting=null;dialogue=null;talk.hidden=true;x=exitX();y=H-140
 const home=id===HOME
 document.querySelector('header small').textContent='PALMSKY CITY'
 document.querySelector('header span').textContent=home?(hu?'Otthon':'Home'):(hu?'Szabadtéri zöldségpiac':'Open-air produce market')
 document.querySelector('footer').textContent=hu?'Beszélgetés • Szóköz     ↓  Piac utca':'Talk • Space     ↓  Market Street'
 function block(a,b,w,h){blocks.push({type:'solid',a,b,w,h})}
 function local(name,a,b,n,line){people.push({name,x:a,y:b,n,line,civil:true,d:0,phase:0})}
 if(home){
  for(const b of [[678,38,28,193],[678,385,28,206],[678,742,28,154],[705,448,560,26],
   [86,109,170,73],[322,122,245,65],[110,342,132,287],[348,400,153,102],[545,701,78,79],
   [751,109,467,86],[1116,198,102,128],[822,280,178,78],[785,518,188,77],[1038,520,176,112],[1107,738,80,89]])block(...b)
  local(hu?'Szomszéd':'Neighbour',519,604,4,hu?'Behoztam a postádat. A játékboltból is jött egy képeslap. Furcsa… a bélyegzőn a mai dátum van.':'I brought in your mail. There’s a postcard from the toy shop. Odd… it’s postmarked today.')
 }else{
  for(const [a,b] of stalls)block(a,b-120,320,183)
  for(const a of [104,1090])block(a,746,107,48)
  local('Rick',650,286,0,hu?'Ma hajnalban szedtem a paradicsomot Cactus Creekben. Azt a nagyot félretettem Lyndának. Szerinte pont olyan, mint egy szív.':'I picked these tomatoes at dawn in Cactus Creek. I saved the big one for Lynda. She says it looks just like a heart.')
  local(hu?'Vásárló':'Shopper',826,512,7,hu?'Rick mindig ad egy csokor bazsalikomot a paradicsom mellé. Már az egész táskám pizzaillatú!':'Rick always tucks some basil in with the tomatoes. Now my whole bag smells like pizza!')
 }
}
function drawRick(a,b,t){
 const im=farmer
 if(!im.naturalWidth)return
 c.save();c.translate(a,b);c.imageSmoothingQuality='high'
 for(const k of [-1,1]){
  c.save();c.scale(k,1);c.drawImage(im,767,675,270,546,1,-32,21,36);c.restore()
 }
 c.translate(0,Math.sin(t*2)*1.3)
 c.drawImage(im,666,149,504,450,-27,-69,54,46)
 for(const k of [-1,1]){
  c.save();c.scale(-k,1);c.translate(-24,-56);c.rotate(.06*Math.sin(t*2+k))
  c.drawImage(im,186,678,276,512,-13,-5,22,39);c.restore()
 }
 c.drawImage(im,92,10,496,613,-32,-125,64,73)
 c.restore()
}
function shadow(a,b,w,h){
 box(a-11,b+9,w+8,h+4,'#42365036',8)
 box(a-4,b+5,w+2,h,'#4d365630',6)
}
function plant(a,b,r=1){
 c.save();c.translate(a,b);c.scale(r,r)
 oval(-8,3,34,13,'#4427363a')
 box(-20,-36,40,36,grad(-36,36,'#ee9662','#9d4332'),7,oak)
 box(-24,-40,48,11,'#ffb17a',3,oak)
 for(let i=0;i<9;i++){
  c.save();c.translate(0,-38);c.rotate((i-4)*.36)
  const l=37+18*Math.sin(i*9)
  c.scale(1,l/48)
  shape('M0 0 Q-26 -21 0 -49 Q19 -23 0 0',grad(-48,48,i%2?'#b9d354':'#74bc63','#165741'),'#245a3d')
  poly('#d7eb8566',0,-43,2,-13,-3,-9);c.restore()
 }
 c.restore()
}
function board(a,b,w,h){
 shadow(a,b,w,h);box(a,b,w,h,grad(b,h,'#cd7846','#87402f'),6,oak)
 for(let j=12;j<h;j+=14)box(a+3,b+j,w-6,2,'#73382977')
 box(a,b,w,h*.64,grad(b,h*.64,'#ffd899','#db9258'),5,oak)
 box(a+4,b+3,w-8,3,'#fff1c1',1)
}
function produce(a,b,n){
 const color=['#efab18','#e64331','#77ab3c','#923e89','#ee7629'][n]
 for(let j=0;j<3;j++)for(let k=0;k<4;k++){
  const u=a+k*20+(j%2)*4,v=b+12*j+Math.sin(k*7+j)*2
  oval(u,v+5,10,7,'#46202766')
  oval(u,v,10,n===4?13:9,grad(v-9,19,color,['#bb611d','#9c211d','#355d26','#502850','#cc4226'][n]))
  oval(u-3,v-4,3,2,'#fffab788');poly('#33632d',u,v-6,u-6,v-13,u+2,v-10,u+6,v-13)
 }
}
function stall(a,b,n,t){
 const color=['#efab27','#df3539','#42936a','#4678c7','#ea6841'][n]
 c.save();c.translate(a,b)
 shadow(0,-103,320,171)
 box(8,-130,304,139,grad(-130,139,'#423044','#a76b43'),5,oak)
 for(let k=0;k<12;k++)box(15+k*25,-118,2,123,'#efaa6044')
 for(const u of [13,296])box(u,-152,12,201,'#9b5836',2,oak)
 if(n===1)drawRick(160,16,t)
 else civilian({x:160,y:16,d:0,n:n+2,phase:0},t)
 board(0,-9,320,76)
 for(let j=0;j<3;j++){
  const u=9+102*j
  box(u,-5,98,54,'#613426',4,'#fec176')
  produce(u+17,10,(n+j)%5)
  box(u,40,98,12,'#dc8951',2,oak)
  box(u+29,42,38,15,cream,2)
  c.font='bold 11px Georgia';c.fillStyle=oak;c.textAlign='center';c.fillText('$'+(j+2),u+48,54)
 }
 for(let j=0;j<10;j++){
  let u=j*33-5
  const shade=j%2?'#fff5ce':color
  poly(grad(-197,63,shade,j%2?'#e7d2ab':color),12+j*29.6,-197,12+(j+1)*29.6,-197,u+33,-138,u,-138)
  box(u,-140,33,24,shade,[0,0,12,12])
  box(u,-141,33,5,'#5e263735')
 }
 box(12,-202,296,7,'#ffedc8',3,oak)
 c.restore()
}

function paving(a,b,w,h,size,colors){
 c.save();c.beginPath();c.rect(a,b,w,h);c.clip()
 for(let j=0;j<h/size;j++)for(let k=0;k<w/size;k++){
  const u=a+k*size,v=b+j*size
  box(u,v,size,size,colors[(k+j)%colors.length])
  box(u,v,size,1,'#ffffffaa');box(u,v,1,size,'#765d6a33')
  box(u,v+size-1,size,1,'#75494644')
 }
 c.restore()
}
function marketScene(t){
 paving(0,0,W,H,61,['#f2dfc6','#eed9bf','#ebd3ba','#f8e5ce'])
 for(let i=0;i<380;i++){
  const u=(i*179)%1300,v=i*83%930
  oval(u,v,1+i%4,1,i%2?'#fffbdd99':'#b5886e44')
 }
 for(const [a,b] of stalls){
  poly('#49375829',a-14,b-168,a+320,b-166,a+247,b+109,a-78,b+109)
  poly('#382d5130',a,b-108,a+308,b-108,a+280,b+82,a-30,b+82)
 }
 for(const a of [0,W])for(const b of [345,718]){
  c.save();c.translate(a,b);c.scale(a?-1:1,1)
  for(let i=0;i<29;i++)oval(75+Math.cos(i*8)*68,Math.sin(i*3)*80,32,14,'#4138580b')
  c.restore()
 }
 for(let a of [0,407,811]){
  box(a,0,490,141,grad(0,141,'#e48a59','#f5c99b'),0,stone)
  for(let u=a+41;u<a+392;u+=98){
   box(u,13,83,104,'#563c3a',3,cream)
   box(u+6,19,71,91,grad(19,91,'#417395','#b8e3ec'))
   poly('#ffffff66',u+8,78,u+48,20,u+68,20,u+8,102)
   box(u+39,19,4,91,cream)
  }
 }
 for(let a of [23,462,840,1270])plant(a,180,1.3)
 for(let a of [45,1255])for(let b of [413,734])plant(a,b,1.25)
 for(let j=0;j<2;j++){
  const start=j*650
  c.beginPath();c.moveTo(start,0);c.quadraticCurveTo(start+325,100,start+650,0);c.strokeStyle=ink;c.stroke()
  for(let k=0;k<15;k++){
   let f=(k+.5)/15,u=start+650*f,v=200*f*(1-f)
   poly(['#dd5145','#ffbd32',mint,'#fffada'][k%4],u-17,v,u+16,v,u+3,v+29)
  }
 }
 for(let [a,b,n] of stalls)stall(a,b,n,t)
 for(let [a,b,n] of stalls){
  for(let k=0;k<8;k++){
   const u=a+31+k*36
   oval(u,b-169,3,3,'#fff6d8')
   box(u-1,b-165,2,20,'#ffffff50')
  }
  for(let k of [18,302])oval(a+k,b+59,3,3,'#593129')
  if(n!==1){
   box(a+104,b-178,112,24,'#1d5147',4,'#e1b076')
   c.fillStyle=cream;c.textAlign='center';c.font='bold 14px Georgia'
   c.fillText((hu?['Citrom','','Alma','Szilva','Répa']:['Lemons','','Apples','Plums','Carrots'])[n],a+160,b-161)
  }
 }
 for(let a of [104,1090]){
  board(a,746,107,48);produce(a+19,745,2)
 }
 for(let j=0;j<3;j++)box(68,848+j*9,1164,4,j===1?'#af6551':cream)
}
function homeScene(){
 box(0,0,W,H,'#704234')
 for(let j=0;j<26;j++)for(let k=-1;k<11;k++){
  const a=k*157+j%2*78,b=j*37
  box(a,b,156,36,grad(b,36,j%3?'#edb372':'#e5a56e','#ce8853'))
  box(a+3,b+2,150,2,'#ffdea899')
  for(let z=0;z<3;z++)oval(a+45+z*28,b+10+8*z,31,1,'#9b48281c')
 }
 paving(706,38,558,410,47,['#fff1d2','#e1b990'])
 paving(706,474,558,416,40,['#a9d8d6','#e4f2e7'])
 for(const a of [42,710]){
  box(a,29,548+(a===42?89:0),108,grad(29,108,'#e89b74','#ffe0ac'),0,oak)
  for(let u of [a+90,a+345]){
   box(u,44,138,76,'#6da9c5',2,cream)
   poly('#d5faff99',u,45,u+62,45,u,110)
   box(u+65,45,7,75,cream);box(u,81,138,5,cream)
   box(u-7,118,152,8,cream,2,oak)
   poly(mint,u-9,38,u+24,38,u+9,79,u+22,117,u-9,117)
   poly(mint,u+146,38,u+114,38,u+129,79,u+117,117,u+146,117)
  }
 }
 for(let a of [86,323]){
  board(a,111,a===86?170:244,80)
  for(let k=0;k<3;k++)box(a+11+50*k,166,35,13,'#8e4835',3,gold)
 }
 for(let i=0;i<8;i++)box(95+i*17,110-i%3*6,14,34,[mint,rose,gold][i%3],2,oak)
 for(let a of [136,390,800,1050]){
  for(let j=0;j<2;j++){
   const u=a+j*66
   poly('#fff7af36',u,192,u+60,192,u+3,292,u-57,292)
  }
 }
 box(352,74,182,89,'#292236',6,ink);box(358,80,170,75,grad(80,75,'#41647d','#1b192d'),3)
 poly('#ffffff16',358,80,459,80,392,155,358,155)
 plant(594,177)
 box(126,309,442,353,'#ae4939',36,cream)
 box(143,326,408,319,'#ce6944',24,'#ffcd79')
 for(let a=166;a<558;a+=38)for(let b of [347,625])poly(cream,a,b-8,a+9,b,a,b+8,a-9,b)
 shadow(110,342,132,287)
 box(110,342,132,287,'#195559',28,ink)
 for(let b of [356,445,534]){
  box(139,b,96,81,grad(b,81,'#7cc5ac','#318580'),16,'#164f56')
  box(113,b,35,81,'#499b8e',12,cream)
 }
 for(let b of [368,548])box(145,b,50,48,'#ffc45c',14,cream)
 board(348,400,153,100);box(374,407,53,43,mint,3,cream)
 oval(464,436,18,14,cream,oak);oval(464,433,12,9,'#744331')
 plant(582,766,1.48)
 board(751,110,467,86);board(1116,198,102,128)
 box(773,114,103,49,'#859ca2',10,cream);box(781,120,87,37,'#567788',10)
 box(815,104,10,30,'#eafafa',4,stone)
 for(let a of [967,1017])for(let b of [123,151])oval(a,b,19,12,'#303041','#ffedc5')
 box(1101,74,111,113,grad(74,113,'#fcfff3','#acd2ca'),8,stone);box(1103,120,107,4,stone);box(1112,131,7,30,stone,3)
 board(822,280,178,78);produce(879,285,1)
 for(let a of [846,975]){
  oval(a-5,376,25,11,'#69322b33')
  oval(a,365,22,17,oak,stone)
  oval(a,360,22,16,'#e1a15e',oak)
  oval(a-4,356,13,7,'#ffc980')
 }
 box(1130,208,74,79,'#c67b44',5,oak)
 for(let i=0;i<3;i++){
  oval(1147+i*19,245,8,19,['#e05b35','#629643','#f29439'][i],oak)
  poly('#427134',1147+i*19,233,1138+i*19,216,1154+i*19,221)
 }
 box(785,517,188,77,'#f8ffed',8,stone);oval(878,552,65,27,'#91cece',stone);box(872,515,11,30,cream,4,stone)
 box(1038,518,176,114,cream,30,stone);box(1051,530,150,87,grad(530,87,'#51acbd','#b8ece9'),26,mint)
 for(let j=0;j<12;j++)oval(1072+j*10,554+Math.cos(j*2)*14,6,6,'#ffffff99')
 box(1107,733,80,37,'#fafffa',8,stone);oval(1147,790,34,41,'#fffdf3',stone);oval(1147,790,23,26,'#9acfd9',mint)
 box(825,651,145,82,'#438e99',13,cream)
 for(let k=0;k<6;k++)box(831,658+k*13,132,3,'#82cfc7')
 for(let k=0;k<3;k++){
  box(1044+k*15,527,12,24,[mint,rose,gold][k],4,stone)
  box(1047+k*15,523,6,6,cream,1,stone)
 }
 for(let k=0;k<3;k++)box(901,566-k*8,54,10,k%2?'#f6dfb1':'#4dacae',5,stone)
 box(390,454,65,13,'#392b43',4)
 for(let j=0;j<5;j++)oval(401+j*10,460,2,2,j?cream:rose)
 for(const p of blocks.slice(0,4)){
  shadow(p.a,p.b,p.w,p.h);box(p.a,p.b,p.w,p.h,'#a86246',3,oak);box(p.a,p.b,p.w-4,p.h-7,'#ffedcb',3,stone)
 }
 for(const [a,b,w,h] of [[0,0,1300,39],[0,30,43,900],[1257,30,43,900],[0,889,1300,41]])box(a,b,w,h,'#ffebc5',2,oak)
 label(hu?'Nappali':'Living room',335,253)
 label(hu?'Konyha':'Kitchen',988,225)
 label(hu?'Fürdőszoba':'Bathroom',990,495)
}
function placeScene(t,dt){
 if(room===HOME)homeScene()
 else marketScene(t)
 box(exitX()-81,H-62,162,62,oak,3,gold)
 label(hu?'↓ Piac utca':'↓ Market Street',exitX(),H-37)
 actors(dt,t)
}

