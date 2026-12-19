const limbAtlas=new Image()
limbAtlas.src='assets/academy-limbs.png?v=2'
const limbFrames=[
 [82,36,149,273],[386,100,169,162],[706,31,149,283],[1011,93,173,196],
 [68,361,175,229],[400,372,139,208],[663,405,237,147],[1014,393,168,175],
 [91,649,128,275],[401,639,137,285],[696,690,161,180],[988,702,218,162],
 [84,957,146,283],[391,956,154,284],[701,955,159,283],[1016,954,156,278]
]
// Reuse shaded skin and uniform variants across characters and frames.
const limbCache=new Map()
function limbPart(i,tint){
 const key=i+':'+tint
 if(limbCache.has(key))return limbCache.get(key)
 const [x,y,w,h]=limbFrames[i],part=document.createElement('canvas')
 part.width=w;part.height=h
 const g=part.getContext('2d')
 g.drawImage(limbAtlas,x,y,w,h,0,0,w,h)
 if(tint){
  const pixels=g.getImageData(0,0,w,h),d=pixels.data
  const rgb=tint.slice(1).match(/../g).map(s=>parseInt(s,16))
  for(let j=0;j<d.length;j+=4){
   if(!d[j+3]||d[j]<85)continue
   if(i===0&&(d[j]-d[j+1]<64||j/4/w>h*.59))continue
   const light=d[j]/(i===0?201:255)
   const shine=Math.max(0,(d[j+1]-(i===0?54:190))/75)
   for(let q=0;q<3;q++)d[j+q]=rgb[q]*light+(255-rgb[q])*shine
  }
  g.putImageData(pixels,0,0)
 }
 // Downsample once so thin contours survive small on-screen sizes.
 const sprite=document.createElement('canvas')
 sprite.width=Math.round(w*.4);sprite.height=Math.round(h*.4)
 const ctx=sprite.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(part,0,0,sprite.width,sprite.height)
 limbCache.set(key,sprite)
 return sprite
}
function limb(i,x,y,w,h,tint,flip=false,start=0,end=1){
 if(!limbAtlas.complete||!limbAtlas.naturalWidth)return
 if(!tint||tint===rose){
  const [a,b,sw,sh]=limbFrames[i]
  c.save();c.translate(x,y)
  if(flip)c.scale(-1,1)
  c.drawImage(limbAtlas,a,b+sh*start,sw,sh*(end-start),-w/2,0,w,h)
  c.restore()
  return
 }
 const part=limbPart(i,tint)
 c.save();c.translate(x,y)
 if(flip)c.scale(-1,1)
 c.drawImage(part,0,start*part.height,part.width,(end-start)*part.height,-w/2,0,w,h)
 c.restore()
}
function walkingLeg(k,side,dir,f,step,seat,tone){
 c.save()
 if(room>=19){
  c.translate(side?k*2:k*10,-29)
  const swing=side?-k*f*.41:0
  c.rotate(swing);limb(9,0,-2,14,29,tone,k<0)
  c.translate(0,24+(side?0:k*f*3));c.rotate(-swing)
  if(dir===0)limb(9,0,-8,15,13,tone,k<0,.74)
  else limb(side?11:10,side?3:0,-7,side?20:16,12,tone,!side&&k<0)
 }else if(side&&!seat){
  const bend=step?Math.max(0,k*Math.cos(step)):0
  const thigh=-k*f*.46-.27*bend,shin=.61*bend
  c.translate(k*2,-30);c.rotate(thigh)
  limb(4,0,-3,19,21)
  c.translate(0,13);c.rotate(shin)
  limb(5,0,-1,16,16)
  c.translate(0,12);c.rotate(-thigh-shin+.24*bend)
  limb(6,3,-6,23,12)
 }else{
  const u=seat?(side?8+k*3:k*13):k*10,v=seat?(dir===0?-12:0):k*f*5
  limb(2,u,-33,19,31+v,null,k<0)
  if(seat)limb(4,u,-23,18,16)
  limb(side?6:dir===0?7:3,u+side*4,-12+v,side?23:19,13)
 }
 c.restore()
}
function uniformArm(k,side,seat,f,trim,tone){
 c.save()
 c.translate(side?-k*5:k*21,-56)
 const bath=room>=19
 if(side){
  // The entire profile faces right locally. boy() mirrors it for left travel.
  const swing=k*f, bend=seat?.32:.12+.32*Math.max(0,-swing)
  c.rotate((seat?-.72:swing*.65)+bend*.45)
  const id=bath?8:0,w=bath?15:18,color=bath?tone:trim
  const inset=k===1&&!bath?3:0
  limb(id,0,-5+inset,w,19-inset,color,true,inset/32,19/32)
  c.translate(0,12)
  c.rotate(-bend)
  limb(1,1,10,15,15,tone)
  limb(id,0,-2,w,17,color,true,15/32)
  c.restore()
  return
 }
 c.rotate(seat?k*.08:k*(-.13+f*.08))
 limb(1,k,22,15,15,tone,k>0)
 limb(bath?8:0,0,-5,bath?15:18,32,bath?tone:trim,k>0)
 c.restore()
}
