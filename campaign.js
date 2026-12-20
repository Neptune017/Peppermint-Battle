(()=>{
 // Register whole sentences before the language observer translates individual words.
 if(typeof updateHu!=='undefined'){
  for(const [title,hu] of Object.entries({'Academy':'Akadémia','Living Toy':'Élő Játék','Winter Ball':'Téli Bál','Island Paradise':'Szigeti Paradicsom'})){
   updateHu['While on the field, gains 1 attack point for each '+title+' card in your hand.']='Amíg a pályán van, minden kézben tartott „'+hu+'” lapod után +1 támadást kap.'
  }
  Object.assign(updateHu,{
   'After a Battle Card attacks, poison it.':'A támadó harci kártya a támadás után mérgezést kap.',
   'Each turn, give 1 attack to an adjacent Brawler. Choose one if there are several.':'Minden körben adj +1 támadást egy szomszédos Ökölharcosnak. Ha több is van, válassz közülük.',
   "Swim, Don't Sink · choose an Aqua ally":'Ússz, ne süllyedj el! · Válassz egy víz elemű szövetségest!',
   'Choose an Aqua Island Paradise fighter to ignore the Island Paradise field effect.':'Válassz egy víz elemű Szigeti Paradicsom harcost, akire nem hat a mező.'
  })
 }
 const button=document.getElementById('menu-campaign'),args=new URLSearchParams(location.search)
 args.delete('victory')
 let requested=args.has('campaign'),frame,owner
 const host=document.createElement('dialog')
 host.id='exploration-screen';document.body.appendChild(host)
 host.oncancel=e=>e.preventDefault()
 function close(){
  frame?.remove();frame=null;owner=null;host.close()
 }
 function start(){
  const user=window.peppermintCurrentUser
  if(!requested||!user?.id||frame)return
  const account=document.getElementById('account-dialog')
  if(account.open){account.addEventListener('close',start,{once:true});account.close();return}
  requested=false;owner=user.id
  document.querySelectorAll('dialog[open]').forEach(d=>d.close())
  frame=document.createElement('iframe')
  frame.title='Exploration Campaign'
  frame.src='academy.html?play&v=steps1'+(args.has('island')?'&island':'')+(args.has('spar')?'&spar='+encodeURIComponent(args.get('spar')):'')+(args.has('winter')?'&winter':'')+(args.has('toy')?'&toy':'')+(args.has('victory')?'&victory':'')
  frame.onload=()=>{if(frame){document.getElementById('main-menu-dialog').close();frame.contentWindow.focus()}}
  window.gameAssets?.track(new Promise(resolve=>{
   frame.addEventListener('load',resolve,{once:true})
   host.addEventListener('close',resolve,{once:true})
  }))
  host.appendChild(frame);host.showModal()
 }
 window.campaignAccess=child=>!!frame&&child===frame.contentWindow&&owner===window.peppermintCurrentUser?.id
 window.canChallengePartner=(progress,name)=>{
  if(progress.stage!==4||[2,3].includes(progress.island))return false
  const chase=!progress.solo&&progress.partner==='Chase'
  if(name==='Chase')return progress.island>=4&&!chase
  const withDimitri=!progress.solo&&progress.partner==='Dimitri'&&progress.tea>=2
  return name==='Fritz'?(progress.solo||chase||withDimitri):name==='Dimitri'&&progress.tea>=4&&!withDimitri
 }
 window.challengePartner=(child,name)=>{
  if(!window.campaignAccess(child))return
  const key=(args.has('victory')?'academy.preview.victory.':'academy.quest.1.')+owner
  if(!window.canChallengePartner(JSON.parse(localStorage.getItem(key)||'{}'),name))return
  child.pauseChallenge(true)
  host.close()
  window.resumeChallenge=()=>{
   if(!window.campaignAccess(child))return
   window.resumeChallenge=null
   document.querySelectorAll('dialog[open]').forEach(d=>d.close())
   host.showModal()
   child.pauseChallenge(false)
   child.focus()
  }
  enterRatBattle(key,name==='Dimitri',name)
 }
 window.campaignBattle=(child,winter=false,sea=false)=>{
  if(!window.campaignAccess(child))return
  const key=(args.has('victory')?'academy.preview.victory.':'academy.quest.1.')+owner
  const progress=JSON.parse(localStorage.getItem(key)||'{}');if(sea?progress.island!==3:winter?progress.tea!==3:progress.level!==6)return
  close();enterRatBattle(key,winter,'',sea)
 }
 button.onclick=()=>{requested=true;if(window.requirePeppermintSignIn())start()}
 window.addEventListener('peppermint-auth-state',()=>{
  if(frame&&owner!==window.peppermintCurrentUser?.id){close();location.replace('./?menu');return}
  if(requested&&window.peppermintCurrentUser)setTimeout(start,0)
 })
 if(requested)setTimeout(()=>{if(requested)button.click()},650)
})()

;(()=>{
// Original instrumental themes. Tempo, bass roots, minor flags, melody offsets, timbre.
const themes={
 'mm-24':[68,[45,40,41,38],'1101',[16,12,11,9,7,11,16,19,17,12,9,5,14,9,5,4],'sine'],
 'fh-2':[96,[47,43,50,45],'1000',[11,18,14,21,19,14,11,7,18,21,26,21,16,13,9,16],'sine'],
 'hc-field':[142,[36,43,45,41],'0010',[12,12,19,24,23,19,14,19,21,16,12,16,17,21,24,19],'triangle'],
 'academy-grounds':[92,[50,43,47,45],'0010',[14,18,21,26,23,19,14,11,18,14,11,14,13,16,21,13],'sine'],
 'ip-field':[112,[41,46,48,41],'0000',[9,12,17,21,22,17,14,10,16,19,16,12,9,5,12,9],'sine'],
 'toy-store':[118,[45,38,41,40],'1100',[9,12,16,12,14,9,5,9,12,17,16,12,11,8,4,8],'sine'],
 'christmas-mall':[116,[43,48,45,50],'0010',[11,14,19,14,16,12,7,12,9,12,16,21,18,14,9,14],'sine'],
 'cactus-creek':[101,[40,45,43,47],'1100',[4,11,16,14,12,9,4,9,7,11,14,19,18,15,11,6],'triangle'],
 'valhalla-bar':[132,[38,41,36,43],'1001',[2,9,14,17,12,17,21,17,16,12,7,12,10,7,2,7],'triangle'],
 'ts-field':[79,[37,38,33,32],'1000',[1,8,13,12,14,9,6,2,4,9,12,9,8,3,0,3],'triangle'],
 'grass-plain':[88,[48,41,43,48],'0000',[12,16,19,21,17,12,9,5,7,11,14,19,16,12,7,4],'sine'],
 menu:[84,[48,43,45,41],'0010',[4,7,12,14,16,14,12,7,9,12,7,4,5,9,7,2],'sine'],
 cards:[91,[41,45,48,43],'0100',[12,9,4,0,7,4,2,4,9,7,12,16,14,7,2,7],'triangle'],
 academy:[78,[50,47,43,45],'0100',[6,9,14,18,16,14,9,11,7,11,14,9,4,6,9,13],'sine'],
 city:[108,[41,43,40,45],'0011',[9,12,16,14,11,7,9,11,7,4,7,14,12,9,7,4],'triangle'],
 home:[66,[48,40,41,43],'0100',[7,4,0,4,7,11,14,7,5,9,12,16,14,11,7,2],'sine'],
 toy:[102,[45,41,38,40],'1010',[12,16,21,19,17,12,9,5,14,17,21,17,16,11,8,11],'sine'],
 duel:[126,[38,34,41,36],'1000',[14,9,14,17,10,14,17,22,21,17,12,9,12,16,19,16],'triangle']
}
const key='peppermint.music.v1',btn=document.createElement('button')
let enabled=true,ctx,bus,track='',next=0,tick=0
try{enabled=localStorage.getItem(key)!=='off'}catch{}
btn.id='music-toggle';btn.type='button'
const css=document.createElement('style')
css.textContent='img.mc-full{object-fit:contain!important;object-position:center bottom!important} #music-toggle{position:fixed!important;inset:auto auto max(12px,env(safe-area-inset-bottom)) 12px!important;width:40px!important;height:40px!important;min-width:0!important;padding:0!important;display:grid!important;place-items:center;border:1px solid #edc17a!important;border-radius:50%!important;background:#301c39ed!important;color:#ffe1a0!important;font:bold 22px Georgia!important;box-shadow:0 2px 8px #170e3060;cursor:pointer;z-index:2147483647!important;transform:none!important}#music-toggle[aria-pressed=false]{color:#cebbc8!important}#music-toggle[aria-pressed=false]:after{content:"";position:absolute;background:currentColor;width:24px;height:2px;transform:rotate(-48deg);box-shadow:0 1px #301c39}'
document.head.append(css)
function label(){
 const hu=localStorage.getItem('peppermint-battle-language')==='hu'
 btn.textContent='♫';btn.title=!hu?(enabled?'Mute music':'Enable music'):enabled?'Háttérzene kikapcsolása':'Háttérzene bekapcsolása'
 btn.setAttribute('aria-label',hu?'Háttérzene':'Background music');btn.setAttribute('aria-pressed',String(enabled))
}
function area(host){
 if(host.id==='exploration-screen'){
  const r=host.querySelector('iframe')?.contentWindow.campaignRoom?.()??0
  return r===-13?'ip-field':r<=-8?(r===-11||host.querySelector('iframe').contentWindow.winterMagic?.()?'christmas-mall':r===-10?'home':'cards'):r===-7?'toy':r===-5?'home':r<0?'city':'academy'
 }
 if(/collection|deck|library|booster|review|shop/.test(host.id))return 'cards'
 if(/versus|result/.test(host.id))return 'duel'
 if(document.querySelector('#main-menu-dialog[open]')||typeof match==='undefined'||!match.player)return 'menu'
 const field=document.body.dataset.fieldTheme
 return match.fieldCard?(Object.hasOwn(themes,field)?field:'grass-plain'):'duel'
}
function note(midi,time,duration,volume,type){
 const o=ctx.createOscillator(),v=ctx.createGain()
 o.type=type;o.frequency.value=440*2**((midi-69)/12)
 v.gain.setValueAtTime(0,time);v.gain.linearRampToValueAtTime(volume,time+.018)
 v.gain.exponentialRampToValueAtTime(.0001,time+duration)
 o.connect(v).connect(bus);o.start(time);o.stop(time+duration+.01)
}
function barStep(){
 const [tempo,roots,minor,melody,tone]=themes[track],d=30/tempo
 const bar=Math.floor(tick/8),i=bar%4,j=tick%8,r=roots[i],third=minor[i]==='1'?3:4
 const battle=['duel','hc-field','valhalla-bar'].includes(track),bell=['toy','toy-store','christmas-mall','fh-2'].includes(track),swing=['city','ip-field','cactus-creek'].includes(track)&&j%2?d*.21:0
 const time=next+swing
 if(track==='valhalla-bar'&&j%2===0)note(r-5,time,d*2,.056,'triangle')
 if(track==='ip-field'&&j%2)note(r+24,time,d*.8,.032,'sine')
 if(track==='cactus-creek'&&(j===2||j===6))note(r+7,time,d,.055,'triangle')
 if(track==='ts-field'&&j===5)note(r+13,time,d*5,.026,'sine')
 if(track==='academy-grounds'&&!j)note(r+third,time,d*8,.042,'sine')
 if(track==='mm-24'&&j===6)note(r+19,time,d*5,.026,'sine')
 if(!j||j===4||battle&&j%2===0)note(r+(j===4?-5:-12),time,d*4,.105,'sine')
 const arp=[0,7,12+third,7,12,19,12+third,7]
 if(j%2||battle||bell)note(r+arp[(j+(bar>=8?2:0))%8],time,d*3,.04,tone)
 if([0,3,4,6].includes(j)&&!(bar%4===3&&j===6)){
  const k=[0,3,4,6].indexOf(j),pitch=48+melody[i*4+(bar%8>=4?3-k:k)]+(bell?12:0)
  note(pitch,time,d*(j===3?1.5:4),.065,tone)
  if(bell)note(pitch+19,time,d,.016,'sine')
  if(bar>=8)note(pitch-12,time+d*.75,d*3,.021,'sine')
 }
 next+=d;tick=(tick+1)%128
}
function update(){
 const host=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body
 if(btn.parentNode!==host)host.append(btn)
 const name=area(host);btn.dataset.theme=name
 if(!ctx)return
 const target=enabled&&!document.hidden&&ctx.state==='running'?name:''
 const now=ctx.currentTime
 if(track!==target){
  if(bus){
   const old=bus;old.gain.cancelScheduledValues(now);old.gain.setTargetAtTime(0,now,target?.12:.015)
   setTimeout(()=>old.disconnect(),800);bus=null
  }
  track=target
  if(track){
   bus=ctx.createGain();bus.connect(ctx.destination)
   bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(.54,now+.65)
   next=now+.04;tick=0
  }
 }
 if(!track)return
 if(next<now)next=now+.01
 while(next<now+.22)barStep()
}
function start(){
 if(!enabled)return
 if(!ctx){ctx=new AudioContext();ctx.onstatechange=update}
 if(ctx.state==='suspended')ctx.resume()
 update()
}
btn.onclick=e=>{
 e.stopPropagation();enabled=!enabled;window.duelScenes.mute(!enabled)
 try{localStorage.setItem(key,enabled?'on':'off')}catch{}
 label();if(enabled)start();else update()
 document.querySelector('#exploration-screen[open] iframe')?.contentWindow.focus()
}
for(const event of ['click','keydown','pointerup'])window.addEventListener(event,e=>{if(e.target!==btn&&ctx?.state!=='running')start()},true)
document.addEventListener('visibilitychange',update)
new MutationObserver(update).observe(document.body,{attributes:true,attributeFilter:['data-field-theme']})
label();update();setInterval(update,100)
})()
