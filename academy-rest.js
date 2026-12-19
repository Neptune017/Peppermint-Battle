let resting=null
function restNear(){
 for(const p of blocks){
 if(p.type==='pool'&&Math.hypot(x-p.a-153,y-p.b-153)<218)return p
 if(p.type==='bunk'&&Math.hypot(Math.max(0,p.a-x,x-p.a-p.w),Math.max(0,p.b-y,y-p.b-p.h))<67)return p
 }
}
function toggleRest(){
 if(resting){
  ;({x,y,face}=resting.returnTo)
  resting=null;held=[];return true
 }
 const p=restNear()
 if(!p)return false
 resting={p,returnTo:{x,y,face}}
 held=[];step=0;face=2
 if(p.type==='pool'){x=p.a+153;y=p.b+173}
 else{x=p.a+125;y=p.b+(y<p.b+95?48:139)}
 return true
}
function drawRest(t){
 c.save();c.translate(x,y)
 if(resting.p.type==='pool'){
 c.save();c.beginPath();c.rect(-60,-140,120,125);c.clip()
 boy({x:0,y:28+2*Math.sin(t*2),face:2,step:0},t)
 c.restore()
 oval(0,-14,49,10,'#4fc4dfad','#c3faff')
 for(let j=0;j<3;j++){
 let f=(t*.45+j/3)%1
 oval(0,-14,45+50*f,9+14*f,'#ffffff00','rgba(255,255,255,'+(1-f)*.8+')')
 }
 }else{
 c.save();c.translate(6,0);c.rotate(-Math.PI/2)
 boy({x:0,y:0,face:2,step:0},t)
 for(let k of [-10,10]){oval(k,-76,7.5,5.5,'#ffb77f');oval(k,-75,5,1.2,ink)}
 c.restore()
 c.translate(0,Math.sin(t*2))
 shape('M-45 -29 Q-8 -40 33 -31 L80 -30 L80 30 Q14 39 -45 29Z',grad(-33,66,'#fff',room===16?'#537bc4':'#de5596'))
 box(-45,-31,12,62,cream,4)
 emblem('Z',-105,-39+Math.sin(t*2)*4,ink,18)
 emblem('z',-88,-56+Math.cos(t*2)*4,ink,14)
 }
 c.restore()
}
function useStairs(a,b,v){
 if(!v)return false
 for(let p of blocks){
 if(p.type!=='stairs'||Math.abs(a-p.a-80)>80)continue
 const down=room===15||room===6&&(p.a===55||p.a===W-215)
 if(down?!(v>0&&y<=p.b-10&&b>=p.b-14):!(v<0&&y>=p.b+p.h+10&&b<=p.b+p.h+14))continue
 const right=p.a>W/2
 const dest=room===6?(down?0:15):6
 const inset=dest===6&&down?335:135
 doorSound();load(dest)
 x=right?W-inset:inset;y=down?850:304;face=down?2:0
 return true
 }
 return false
}
function showerDetail(){
 const metal=grad(-32,50,'#fdfbf4','#78849c')
 box(64,-34,22,12,metal,5,ink)
 box(70,-24,10,37,metal,4,ink)
 box(72,-23,3,34,'white',1)
 shape('M39 21 Q48 -1 75 1 Q104 -1 111 21Z',metal,ink)
 oval(75,24,38,16,metal,ink);oval(75,26,34,12,'#586b83',cream)
 for(let j of [-1,0,1])for(let i=-3;i<=3;i++)oval(75+i*(j?7:9),26+j*6,2,1.5,'#13253b','#b6d6ef')
 for(let i of [46,104]){oval(i,55,7,6,'#ffffff52');box(i-2,47,4,8,'white',2)}
}
function linen(accent){
 box(0,0,220,88,grad(0,88,'#d2925d','#85402e'),8,ink)
 for(let j of [9,31,53,75])box(4,j,212,3,'#743d33',1)
 for(let i of [43,110,177])for(let j of [47,30,13]){
 box(i-30,j,60,24,grad(j,24,'#fffdf9','#bfc1d8'),8,ink)
 box(i-29,j+14,58,8,cream,4)
 for(let k of [-20,17])box(i+k,j+1,4,20,accent,2)
 for(let k=-13;k<=13;k+=5)box(i+k,j+16,2,6,'#d9bfa9')
 }
 for(let i of [45,110,175]){
 oval(i,-4,30,13,'#fff9ea',ink)
 oval(i,-4,23,9,'#d3d5df',accent)
 oval(i,-4,15,5,cream,'#b3a5b8')
 oval(i,-4,7,2,accent)
 }
}
function panelWall(){
 box(0,0,250,230,grad(0,230,'#fbe1ce','#b67179'),15,ink)
 for(let i=8;i<240;i+=47)box(i,24,43,177,'#f0b3a9',5,'#d38a82')
 for(let j of [0,203]){
 box(-6,j,262,26,grad(j,26,cream,'#b46564'),6,ink)
 box(-4,j+6,258,5,gold,2)
 }
 for(let i of [26,224]){
 box(i-7,65,14,66,'#7c3d41',5,gold)
 let glow=c.createRadialGradient(i,86,3,i,86,62)
 glow.addColorStop(0,'#fff49a');glow.addColorStop(1,'#ffc34700')
 oval(i,86,62,62,glow)
 oval(i,86,14,22,'#fffde6',gold)
 box(i-16,105,32,7,gold,3,ink)
 }
 shape('M60 25 H190 V147 L125 192 L60 147Z',grad(25,167,'#cc3970','#8c124d'),gold)
 box(47,20,156,9,gold,4,ink)
 emblem('♛',125,89,cream,59)
 for(let j of [105,125,145])poly(gold,j-5,136,j,127,j+5,136,j,145)
}
