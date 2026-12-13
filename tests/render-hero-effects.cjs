// Run from the site root with @napi-rs/canvas and sharp installed.
const {createCanvas,Path2D}=require('@napi-rs/canvas'),sharp=require('sharp'),fs=require('fs')
const cards=Function(fs.readFileSync('hero-cards.js','utf8')+';return cityCards')()
const out='assets/effects/hero-city/'
fs.mkdirSync(out,{recursive:true})
const palette=['#ff5428','#ffac19','#45caff','#b46fff','#25dfad','#ff4f91','#e5bc66']
const art={
 glove:'M-24 32L-25 16Q-51-7-28-28Q-12-43 16-30Q37-27 30 3Q44-8 39 10L22 23L21 34Z M-24 17L22 22',
 bull:'M-22-12Q-44-11-40-40Q-31-23-15-23L15-23Q35-22 41-40Q43-11 21-12L15 25L0 34L-15 25Z M-14-6L-5 0M14-6L5 0M-8 18L8 18',
 bolt:'M8-40L-28 7H-5L-15 40L30-10H7L22-40Z',
 boot:'M-21-38L11-38L8 2L38 17L36 30L-25 29Z M-25 19L37 22M-16-26L8-21M-16-15L8-10',
 fin:'M-37 18Q-9 5-18-36Q17-21 27 16L42 11Q29 33 0 24Q-27 14-37 18Z',
 heart:'M0 32C-65-5-21-48 0-19C25-48 62-4 0 32Z',
 leaf:'M-25 25Q-48-25 31-34Q40 29-25 25L22-24M-4 5L-10-12M6-6L19-5',
 shield:'M0-38L33-25L27 12L0 39L-27 12L-33-25Z M0-30V29',
 gem:'M-36-11L-22-29H22L36-11L0 34Z M-36-11H36M-13-11L0 34L13-11L0-28Z',
 card:'M-22-33H22V33H-22Z M-14-23H14V9H-14Z M-14 17H14M-14 23H6',
 cuff:'M-18 17L-8-15L8-15L18 17Z M0-4V9',
 arrow:'M0-38L-30-6H-12V28H12V-6H30Z',
 crown:'M-33 20L-40-26L-16-6L0-35L16-6L40-26L33 20Z M-32 10H32',
 mask:'M-38-19L0-11L38-19L31 15L13 22L0 12L-13 22L-31 15Z M-27-4L-8 3L-20 8Z M27-4L8 3L20 8Z',
 shirt:'M-14-29Q0-8 14-29L40-10L29 4L20-1V32H-20V-1L-29 4L-40-10Z',
 drop:'M0-40C-12-14-43 8-20 26Q0 42 20 26C43 8 12-14 0-40Z',
 rocket:'M-12 8Q-19-22 0-40Q19-22 12 8L24 25L9 20L0 39L-9 20L-24 25Z',
 whistle:'M-36-13L27-19L39-7L10 2Q5 32-24 19Q-42 12-36-13Z',
 dog:'M-25-24L-40-13L-33 12L-22 2L-15 23L0 30L15 23L22 2L33 12L40-13L25-24Z M-14-7L-8-5M14-7L8-5M-6 7H6L0 13Z',
 paw:'M-30 20Q0-32 30 20Q38 38 0 30Q-38 38-30 20Z',
 needle:'M-3-24Q0-43 4-24L0 36Z',
 patch:'M-29-24H29V24H-29Z M-20-13H20V13H-20Z',
 eye:'M-42 0Q0-43 42 0Q0 43-42 0Z'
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
function icon(name,a=0,b=0,z=1,angle=0,col=color){at(a,b,z,angle,()=>{
 const path=new Path2D(art[name]);c.fillStyle=col;c.fill(path);c.lineWidth=7;c.strokeStyle='#251836';c.stroke(path);line(art[name],'#fff4d7',3)
 if(name==='rocket')circle(0,-12,6,'#efffff',3,true)
 if(name==='paw')for(let j=-1;j<3;j++)circle(j*16-8,-21+Math.abs(j-.5)*8,7,col,1,true)
})}
function orbit(name,n,z,rad,angle){for(let j=0;j<n;j++){let a=angle+j*tau/n;icon(name,Math.cos(a)*rad,Math.sin(a)*rad,z,a+1.57)}}
function ball(type,a,b,z,angle){at(a,b,z,angle,()=>{
 if(type==='dog')c.scale(1.36,.74)
 circle(0,0,29,type==='fox'?'#ffebc1':type==='dog'?'#bb572e':'#ff9228',1,true);circle(0,0,29,'white',3)
 if(type==='fox'){for(let j=0;j<5;j++){c.rotate(tau/5);line('M0 0L0 21L-10 26M0 21L10 26','#29213c',4)}circle(0,0,10,'#29213c',1,true)}
 else if(type==='dog')line('M-16 0H16M-8-6V6M0-6V6M8-6V6')
 else line('M-29 0H29M0-29V29M-18-22Q0 0-18 22M18-22Q0 0 18 22','#421c27',3)
})}
const glow=c.createRadialGradient(0,0,1,0,0,80)
glow.addColorStop(0,'#fff6bd');glow.addColorStop(.4,color+'ac');glow.addColorStop(1,color+'00');c.fillStyle=glow;c.fillRect(-84,-84,168,168)
for(let j=0;j<9;j++)at(0,0,1,j*tau/9+idx*.7+t*.45,()=>line('M'+r+' 0l'+(5+11*s)+' 2',j%2?color:'#fff',1.8))
if(strike)switch(key){
 case 'academy-jet':for(let i=2;i>=0;i--)icon('glove',-x-i*22,8*i,1-i*.15,1.35,i?'#ff9912':'#cf2130');break
 case 'academy-alex':line('M-90 42L60-30','#ffa835',10);icon('bolt',45-x,-20+x/2,1,.65);break
 case 'jet':icon('boot',-x,12*Math.sin(t*tau),1.25,-.68,'#ffb716');line('M-85 20Q-15 37 46-18');break
 case 'alex':icon('bull',-x,0,1.2,.35,'#c31439');line('M-80-30H-30M-86 10H-26M-69 36H-33');break
 case 'brody':icon('fin',0,35-70*hit,1.3,-.4);for(let i=-1;i<=1;i++)line('M-75 '+(15+i*9)+'Q-30 '+(-45*s+i*8)+' 75 '+(14+i*9),'#bcffff',4);break
 case 'chase':at(0,0,1,t*5,()=>{line('M-68 20Q-6-94 72 0','#ff42ac',11);icon('boot',32,0,.92,-.9,'#20d7c8')});break
 case 'coyote':for(let i=-1;i<=1;i++)line('M'+(-62+i*19)+' -55q'+(15*p)+' '+(79*p)+' '+(83*p)+' '+(100*p),'#b6ff23',6);break
 case 'manuel':for(let i=0;i<4;i++)at(0,0,1,i*1.57+t*8,()=>line('M0-20Q75-30 46 35','#bbff65',5));icon('glove',0,x,1.1);break
 case 'zodiac-jet':orbit('glove',3,.63,69-50*u,5*t);icon('bolt',0,0,s);break
 case 'zodiac-alex':orbit('bolt',6,.44,52,4*t);icon('bull',0,0,1.45*p,0,'#f99e16');break
 case 'shark':for(let i=-3;i<=3;i++)for(let d of [-1,1])at(i*17,d*(55-42*hit+i*i),d,0,()=>line('M-7 0L0 19L7 0','#eaffff',5));break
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
 case 'alex':icon('card',-x,0,1.3);circle(-x,0,16);icon('cuff',-x,0,.6);break
 case 'brody':for(let d of [-1,1])icon('fin',d*(72-52*p),0,d*.7);icon('arrow',0,35-78*t,.9);break
 case 'chase':icon('card',25-70*t,38-90*hit,.96,-t);icon('heart',26,15,.9*s,0,'#ff3886');break
 case 'coyote':icon('shield',0,0,1.28*p,0,'#83de31');icon('arrow',0,-30+70*t,.72,Math.PI,'#ee3245');break
 case 'manuel':icon('card',0,x,1.32,-.1);icon('fin',0,x,.68,0,'#348fc2');break
 case 'field':for(let i=0;i<3;i++)line('M-56 -33V38L56 38V-33M-56 '+(i*19-17)+'H56',i===1?'#48beff':'#fa4049',5);icon('crown',0,-38*p,.85);break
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
 case 'weight':line('M-55 40H55M0 40V-24M-55-20H55');for(let d of [-1,1])circle(43*d,8+d*18*Math.sin(t*9),14,'#ffd765',6);break
 case 'wardrobe':icon('shirt',0,0,1.3,-.2);line('M-20-42L0-6L-10 2L'+(40*p)+' '+(50*p),'#301535',6);break
 case 'oil':icon('drop',0,-70+90*p,1.1,0,'#ffc429');at(0,31,1,0,()=>{c.scale(1,.32);circle(0,0,60*u,'#ffe182',6)});break
 case 'champion':orbit('gem',7,.28,66*s,t*3);icon('crown',0,25-44*p,1.28,0,'#ffbc13');break
 case 'arrest':for(let d of [-1,1]){circle(d*(20+40*(1-p)),0,22,'#bbdeff',8);icon('cuff',d*(20+40*(1-p)),21,.56)}break
 case 'wrestling':for(let d of [-1,1])icon('glove',d*(19+55*(1-p)),0,.88,-d*1.57,d===1?'#ff4134':'#48afff');break
 case 'quarrel':icon('bull',-35,40-80*t,.81);icon('bolt',35,80*t-40,.87);line('M0-65V65');break
 case 'tailoring':icon('shirt',0,0,1.24);line('M-60 12Q-5 65 34 -20','#ffe27d');icon('needle',50*t-20,8*Math.sin(t*22),1.1,.69);break
 case 'domination':icon('crown',0,-40,.88);icon('card',0,60-55*p,.91);icon('arrow',0,40*t,.65,Math.PI);break
 case 'jealousy':icon('eye',0,0,1.25);circle(20*Math.sin(t*7),0,13,'#23332d',3,true);icon('bolt',22,28,.58);break
 case 'solarium':orbit('bolt',9,.32,48+11*s,t*2);circle(0,0,25*s,'#ffcf39',4,true);break
 case 'tentacles':for(let j=0;j<5;j++)at(0,0,1,j*tau/5+t,()=>{line('M0 65Q68 5 5 '+(42-71*p)+'Q-27-18 0 0','#9536ce',12);circle(26,21,4)});break
 case 'patchingoutfit':icon('patch',0,0,1.15,.18);for(let j=0;j<12*p;j++)line('M'+(j*5-30)+' -9l4 15','#fff',2);break
 default:throw Error(key)
}
c.restore()
}
return sharp(canvas.toBuffer('image/png')).webp({quality:91}).toFile(out+card.id+'-'+kind+'.webp')
}
;(async()=>{for(const [idx,c] of cards.entries()){await render(c,'skill',idx);if(c.type!=='Action')await render(c,'strike',idx)}})()
