// Run from the site root with @napi-rs/canvas and sharp installed.
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas'),sharp=require('sharp'),fs=require('fs')
const cards=Function(fs.readFileSync('hero-cards.js','utf8')+';return cityCards')()
const out='assets/effects/hero-city/'
fs.mkdirSync(out,{recursive:true})
const palette=['#ff5428','#ffac19','#45caff','#b46fff','#25dfad','#ff4f91','#e5bc66']
const textures={}
async function loadTextures(){
  const sheets=['glove bull bolt boot fin heart leaf shield gem card cuff arrow crown mask shirt drop','rocket whistle dog paw needle patch eye rugby basketball soccer tentacle sun ring fire water smoke','scale jaws claw plume droplets arc dust glass sparks']
  for(const [i,names] of sheets.entries()){
    const raw=fs.readFileSync('tests/hero-textures/sheet'+(i+1)+'.webp')
    const {width,height}=await sharp(raw).metadata()
    const cols=i===2?3:4,w=Math.floor(width/cols),h=Math.floor(height/cols)
    for(const [j,name] of names.split(' ').entries()){
      const png=await sharp(await sharp(raw).extract({left:j%cols*w+2,top:Math.floor(j/cols)*h+2,width:w-4,height:h-4}).png().toBuffer()).trim({threshold:15,background:'#00000000'}).png().toBuffer()
      textures[name]=await loadImage(png)
    }
  }
}
const tau=2*Math.PI
function render(card,kind,idx){
const canvas=createCanvas(960,768),c=canvas.getContext('2d')
const strike=kind==='strike',key=card.id.replace(/^(hc|ip|ts|wb)-/,'')
const color=({Ignis:'#ff5022',Aqua:'#22cbff',Mind:'#fa4dad',Aer:'#95ed32',Solar:'#ffd024',Terra:'#ff9133'})[card.element]||palette[idx%7]
for(let f=0;f<20;f++){
const t=f/19,u=Math.min(1,t*1.65),p=1-(1-u)**3,s=Math.sin(Math.PI*t),hit=Math.sin(Math.PI*u),x=110*(1-p),r=24+55*u
c.save();c.translate(96+192*(f%5),96+192*Math.floor(f/5));c.beginPath();c.rect(-96,-96,192,192);c.clip()
c.globalAlpha=Math.min(1,(1-t)*4,(t+.05)*7)
c.lineJoin=c.lineCap='round';c.shadowColor=color;c.shadowBlur=6
function line(d,col='#fff7dd',w=3){c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d))}
function circle(a,b,radius,col='#fff',w=3,fill=false){c.beginPath();c.arc(a,b,radius,0,tau);c.lineWidth=w;c.strokeStyle=c.fillStyle=col;fill?c.fill():c.stroke()}
function at(a,b,scale,rot,fn){c.save();c.translate(a,b);c.rotate(rot);c.scale(scale,scale);fn();c.restore()}
function icon(name,a=0,b=0,z=1,angle=0){
 if(!z)return
 const sprite=textures[name],len=106/Math.max(sprite.width,sprite.height)
 const w=sprite.width*len,h=sprite.height*len
 at(a,b,z,angle,()=>{
   c.shadowBlur=5;c.shadowColor='#080a15ac';c.shadowOffsetY=3
   c.drawImage(sprite,-w/2,-h/2,w,h)
 })
}
function faded(alpha,fn){c.save();c.globalAlpha*=Math.max(0,Math.min(1,alpha));fn();c.restore()}
function orbit(name,n,z,rad,angle){for(let j=0;j<n;j++){let a=angle+j*tau/n;icon(name,Math.cos(a)*rad,Math.sin(a)*rad,z,a+1.57)}}
function ball(type,a,b,z,angle){icon(({dog:'rugby',fox:'soccer',giraffe:'basketball'})[type],a,b,z*.85,angle)}
const water=['brody','shark','chase','tentacles'].includes(key)
const fire=['jet','academy-jet','zodiac-jet','zodiac-alex','alex','monkey','bull','fox','rocket'].includes(key)
const light=water?'#50d5ff':fire?'#ff8c35':color
const glow=c.createRadialGradient(0,0,1,0,0,84)
glow.addColorStop(0,'#fffae8');glow.addColorStop(.21,light+'bb');glow.addColorStop(1,light+'00')
c.fillStyle=glow;faded(s*.9,()=>c.fillRect(-86,-86,172,172))
const phase=idx*.71+(strike?2:0)
faded(.78*s,()=>icon(water?'droplets':fire?'plume':'dust',0,0,.7+u,t*1.1+phase))
faded(.46*s,()=>icon('smoke',0,15-54*t,.6+t,t+phase))
if(strike)faded(.72*s,()=>icon(water?'water':'sparks',0,0,1.3+.5*t,-t+phase))
if(strike)switch(key){
 case 'academy-jet':for(let i=2;i>=0;i--)icon('glove',-x-i*22,8*i,1-i*.15,1.35,i?'#ff9912':'#cf2130');break
 case 'academy-alex':icon('arc',0,0,1.52,-.65);icon('bolt',45-x,-20+x/2,1,.65);break
 case 'jet':icon('boot',-x,12*Math.sin(t*tau),1.25,-.68,'#ffb716');line('M-85 20Q-15 37 46-18');break
 case 'alex':icon('bull',-x,0,1.2,.35,'#c31439');line('M-80-30H-30M-86 10H-26M-69 36H-33');break
 case 'brody':icon('fin',0,35-70*hit,1.3,-.4);for(let i=-1;i<=1;i++)line('M-75 '+(15+i*9)+'Q-30 '+(-45*s+i*8)+' 75 '+(14+i*9),'#bcffff',4);break
 case 'chase':at(0,0,1,t*5,()=>{line('M-68 20Q-6-94 72 0','#ff42ac',11);icon('boot',32,0,.92,-.9,'#20d7c8')});break
 case 'coyote':icon('claw',40-75*t,45-96*t,1.45,-.4);break
 case 'manuel':for(let i=0;i<4;i++)at(0,0,1,i*1.57+t*8,()=>line('M0-20Q75-30 46 35','#bbff65',5));icon('glove',0,x,1.1);break
 case 'zodiac-jet':orbit('glove',3,.63,69-50*u,5*t);icon('bolt',0,0,s);break
 case 'zodiac-alex':orbit('fire',5,.56,55,4*t);icon('bull',0,0,1.45*p,0,'#f99e16');break
 case 'shark':icon('jaws',0,15-22*hit,.4+1.15*p,.12*Math.sin(10*t));break
 case 'raccoon':icon('mask',0,0,p,Math.sin(t*7)*.4,'#352648');line('M-62 38L'+(92*p)+' '+(-60*p),'#ffdf65',6);break
 case 'dog':ball(key,-x,0,1.45,t*7);break
 case 'giraffe':ball(key,20-x,44-92*hit,1.18,t*6);line('M-38 30H52M-27 35L-10 62H28L40 35');break
 case 'fox':for(let i=0;i<6;i++)icon('bolt',-35-i*10,Math.sin(i+t*20)*16,.35,1,'#ff7912');ball(key,24-x,0,1.2,t*9);break
 case 'bull':icon('bull',0,x-14,1.1+hit*.3,0,'#ef323f');circle(0,22,r*.65,'#ffec63');break
 case 'monkey':icon('rocket',30-x, x-30,1.25,.78,'#f6a729');circle(-22,26,r*.48,'#ffcb61',5);break
 default:throw Error(key)
}
else switch(key){
 case 'academy-jet':icon('card',0,60-70*p,1,-.28);icon('glove',20,-15,.52,t);break
 case 'academy-alex':icon('card',x,0,1.4,.15);icon('bolt',x,0,.65);break
 case 'jet':for(let i=0;i<3;i++)icon('arrow',0,68-110*t+i*24,.62,0,i===0?'#fff':'#ff9b13');break
 case 'alex':icon('card',-x,0,1.18);icon('cuff',-x,0,.7,t);break
 case 'brody':for(let d of [-1,1])icon('fin',d*(72-52*p),0,d*.7);icon('arrow',0,35-78*t,.9);break
 case 'chase':icon('card',25-70*t,38-90*hit,.96,-t);icon('heart',26,15,.9*s,0,'#ff3886');break
 case 'coyote':icon('shield',0,0,1.28*p,0,'#83de31');icon('arrow',0,-30+70*t,.72,Math.PI,'#ee3245');break
 case 'manuel':icon('card',0,x,1.32,-.1);icon('fin',0,x,.68,0,'#348fc2');break
 case 'field':icon('ring',0,12,1.45*p,-.1+.1*p);icon('crown',0,-44*p,.64);break
 case 'zodiac-jet':orbit('bolt',5,.43,70-50*p,t*7);icon('arrow',0,25-45*u,1.1);break
 case 'zodiac-alex':orbit('glove',4,.53,67-43*p,t*5);icon('crown',0,0,s);break
 case 'shark':icon('mask',0,0,p*1.36,0,'#a339dd');icon('fin',0,30-50*p,.68);break
 case 'raccoon':icon('card',65-130*t,18-40*s,.88,t);icon('paw',45-130*t,25-40*s,.62,0,'#675885');break
 case 'dog':icon('card',0,50-118*t,1,t*3);ball(key,0,45-38*hit,.74,t*6);break
 case 'giraffe':icon('card',0,35-82*t,1.2);ball(key,22,32-24*hit,.66,t*4);break
 case 'fox':ball(key,0,32,.8,t*4);icon('arrow',0,10-65*t,.98);break
 case 'bull':icon('bull',0,-20,.93,0,'#f32f44');icon('gem',0,60-48*p,s,0,'#60dfff');break
 case 'monkey':icon('rocket',-16,40-110*t,.85,.27);icon('gem',17,12,s,0,'#49e7ff');break
 case 'rocket':for(let i=0;i<3;i++)icon('rocket',i*25-20,76-158*t+20*i,.86,.27);break
 case 'pin':icon('card',0,24,1,1.57);icon('boot',0,-70+67*p,1.1,0,'#c33042');break
 case 'weight':icon('scale',0,0,1.3*p,Math.sin(t*13)*(1-t)*.45);break
 case 'wardrobe':icon('shirt',0,0,1.25,-.2);icon('glass',0,0,1.6*u,t);break
 case 'oil':icon('drop',0,-70+90*p,1.1,0,'#ffc429');at(0,31,1,0,()=>{c.scale(1,.32);circle(0,0,60*u,'#ffe182',6)});break
 case 'champion':orbit('gem',7,.28,66*s,t*3);icon('crown',0,25-44*p,1.28,0,'#ffbc13');break
 case 'arrest':for(let d of [-1,1]){circle(d*(20+40*(1-p)),0,22,'#bbdeff',8);icon('cuff',d*(20+40*(1-p)),21,.56)}break
 case 'wrestling':for(let d of [-1,1])icon('glove',d*(19+55*(1-p)),0,.88,-d*1.57,d===1?'#ff4134':'#48afff');break
 case 'quarrel':icon('bull',-35,40-80*t,.81);icon('bolt',35,80*t-40,.87);line('M0-65V65');break
 case 'tailoring':icon('shirt',0,0,1.24);line('M-60 12Q-5 65 34 -20','#ffe27d');icon('needle',50*t-20,8*Math.sin(t*22),1.1,.69);break
 case 'domination':icon('crown',0,-40,.88);icon('card',0,60-55*p,.91);icon('arrow',0,40*t,.65,Math.PI);break
 case 'jealousy':icon('eye',-12+22*t,0,1.08,-.2+t*.4);icon('arc',0,20,1.2,t*3);break
 case 'solarium':faded(s,()=>icon('sparks',0,0,1.7,t*2));icon('sun',0,0,1.25*p,.36*t);break
 case 'tentacles':for(let j=0;j<4;j++)at(0,0,1,j*tau/4+t,()=>icon('tentacle',0,65-31*p,.82,-.6+t));break
 case 'patchingoutfit':icon('patch',0,0,1.15,.18);for(let j=0;j<12*p;j++)line('M'+(j*5-30)+' -9l4 15','#fff',2);break
 default:throw Error(key)
}
// Ballistic embers and water spray drift independently of the object.
c.save();c.globalCompositeOperation='lighter';c.shadowColor=light;c.shadowBlur=3
for(let j=0;j<54;j++){
 const age=t-((j*37)%57)/142
 if(age<=0)continue
 const angle=phase+j*2.39996, speed=36+(j*31)%110
 const vx=Math.cos(angle)*speed,vy=Math.sin(angle)*speed-34
 const px=vx*age,py=vy*age+60*age*age
 faded(Math.sin(Math.min(1,age*1.15)*Math.PI),()=>{
   const trail=water?.014:.063
   c.beginPath();c.moveTo(px,py);c.lineTo(px-vx*trail,py-(vy+120*age)*trail)
   c.strokeStyle=j%3?light:'#fff7db';c.lineWidth=.6+j%4*.42;c.stroke()
 })
}
c.restore();c.restore()
}
return sharp(canvas.toBuffer('image/png')).webp({quality:91}).toFile(out+card.id+'-'+kind+'.webp')
}
;(async()=>{await loadTextures();for(const [idx,c] of cards.entries()){await render(c,'skill',idx);if(c.type!=='Action')await render(c,'strike',idx)}})()

