(()=>{
 const scenes={
  'city-night':['01_city_night_rain',.34],
  'academy-grounds':['02_academy_grounds',.46],
  'cactus-creek':['03_cactus_creek',.32],
  'toy-store':['04_toy_store',0],
  'christmas-mall':['05_christmas_mall',.68],
  'valhalla-bar':['06_valhalla_bar',.28],
  'hc-field':['07_hero_city',.13],
  'fh-2':['08_fairy_hunt',.4],
  'mm-24':['09_museum_of_memories',.35],
  'cup-arena':['11_tournament_arena',0]
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const sheet=document.head.appendChild(document.createElement('style')).sheet
 sheet.insertRule('body[data-duel-scene]::before{background:linear-gradient(180deg,#0c102333,#11172c55 55%,#090f23ad),var(--duel-poster) center/cover no-repeat!important;filter:none!important}')
 sheet.insertRule('body[data-duel-scene].duel-motion::before{background:linear-gradient(180deg,#0c102333,#11172c55 55%,#090f23ad)!important}')
 let current='',video,sound,enabled=true,pulse=false
 try{enabled=localStorage.getItem('peppermint.music.v1')!=='off'}catch{}
 function clear(){
  for(const media of [video,sound]){
   if(!media)continue
   media.pause();media.removeAttribute('src');media.load();media.remove()
  }
  video=sound=null;current='';pulse=false
  delete document.body.dataset.duelScene
  document.body.style.removeProperty('--duel-poster')
  document.body.classList.remove('duel-motion')
 }
 function update(){
  if(!current)return
  const visible=!document.hidden
  if(sound){
   if(!visible||!enabled)sound.pause()
   else if(sound.paused)sound.play().catch(()=>{})
  }
  if(!visible||reduced.matches||(!video.loop&&!pulse)){
   video.pause()
   document.body.classList.remove('duel-motion')
  }else if(video.paused)video.play().catch(()=>{})
 }
 function sync(theme){
  const next=Object.hasOwn(scenes,theme)?theme:''
  if(next===current)return
  clear()
  if(!next)return
  current=next
  const [name,volume]=scenes[next],base='motion/'+name
  document.body.dataset.duelScene=next
  document.body.style.setProperty('--duel-poster','url("'+base+'.jpg")')
  const v=video=document.createElement('video')
  v.id='duel-motion';v.className='field-background-video'
  v.setAttribute('aria-hidden','true')
  v.style.cssText='display:block;filter:none'
  v.muted=true;v.playsInline=true;v.loop=next!=='cup-arena'
  v.preload=reduced.matches?'none':'auto'
  v.poster=base+'.jpg';v.src=base+'.webm'
  v.onplaying=()=>{if(v===video&&!v.paused&&(v.loop||pulse))document.body.classList.add('duel-motion')}
  v.onended=v.onerror=()=>{
   if(video!==v)return
   pulse=false;document.body.classList.remove('duel-motion')
  }
  document.body.prepend(v)
  if(volume){
   sound=new Audio();sound.id='duel-ambience';sound.loop=true
   sound.preload='none';sound.volume=volume;sound.src=base+'.ogg'
   document.body.append(sound)
  }
  update()
 }
 window.duelScenes={sync,clear,
  mute(muted){enabled=!muted;update()},
  shatter(){
   if(current!=='cup-arena'||document.hidden||reduced.matches)return
   pulse=true;video.currentTime=0;update()
  }}
 document.addEventListener('visibilitychange',update)
 reduced.addEventListener('change',update)
 window.addEventListener('pointerup',()=>{if(sound?.paused&&enabled)update()})
})()
