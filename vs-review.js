// Local roster comparison, only loaded from the offline preview.
(()=>{
const dialog=document.querySelector('#versus-dialog');
document.querySelectorAll('dialog[open]').forEach(d=>d.close());
const id=c=>characterArtAliases[c.id]||c.id;
const cards=new Map(allCardCatalog().filter(c=>versusStanceFrames.has(id(c))).map(c=>[id(c),c]));
for(const key of versusStanceFrames.keys())if(!cards.has(key))cards.set(key,{id:key,name:key.replaceAll('-',' ')});
const roster=[...cards.values()].sort((a,b)=>a.name.localeCompare(b.name)||avatarLabel(a).localeCompare(avatarLabel(b)));
const style=document.createElement('style');
style.textContent='#versus-dialog .versus-identity{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px;align-items:center;padding-top:12px}#versus-dialog :is(button,select){border:1px solid #aa956e;border-radius:8px;color:#ffe4ad;background:#171d34;cursor:pointer;font:600 14px system-ui;padding:9px}#versus-dialog select{width:100%;color:white}#versus-dialog button:hover{background:#374168}#versus-dialog .versus-actions{align-items:center;flex-wrap:wrap;gap:7px}#versus-dialog .versus-actions span{font:13px system-ui;color:#ded6f7}#versus-dialog.grid-on .versus-portrait:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(to top,#ffffff50 0 1px,transparent 1px 5%)}@media(max-width:700px){#versus-dialog .versus-identity{margin:0 3px;grid-template-columns:1fr 1fr}#versus-dialog select{grid-row:1;grid-column:span 2}#versus-dialog :is(button,select){padding:6px;font-size:12px}}';
document.head.append(style);
const sides=['player','rival'],pickers=[],seed=location.hash.slice(1).split(',');
const actions=dialog.querySelector('.versus-actions');
actions.innerHTML='<button id="swap">Swap</button><button id="random-pair">Random pair</button><button id="guides" aria-pressed="false">Grid off</button><button id="reset-vs">Reset</button><span></span>';
function refresh(){
 pickers.forEach((s,j)=>setVersusCharacterImage('versus-'+sides[j]+'-art',cards.get(s.value)));
 actions.querySelector('span').textContent=roster.length+' poses · '+pickers.map(s=>s.selectedIndex+1).join(' vs ');
 history.replaceState(null,'','#'+pickers.map(s=>s.value).join(','));
}
function step(j,n){const s=pickers[j];s.selectedIndex=(s.selectedIndex+n+roster.length)%roster.length;refresh()}
sides.forEach((side,j)=>{
 const row=dialog.querySelector('.versus-identity.versus-'+side);
 row.innerHTML='<button aria-label="Previous '+side+'">◀</button><select aria-label="'+side+' character"></select><button aria-label="Next '+side+'">▶</button>';
 const s=row.querySelector('select');pickers.push(s);
 roster.forEach(c=>s.add(new Option(c.name+(c.title?' · '+c.title:''),id(c))));
 s.value=cards.has(seed[j])?seed[j]:j?'hc-jet':'hc-coyote';
 s.onchange=refresh;
 row.firstChild.onclick=()=>step(j,-1);row.lastChild.onclick=()=>step(j,1);
});
document.querySelector('#swap').onclick=()=>{const [a,b]=pickers;[a.value,b.value]=[b.value,a.value];refresh()};
document.querySelector('#random-pair').onclick=()=>{pickers[0].selectedIndex=Math.floor(Math.random()*roster.length);pickers[1].selectedIndex=(pickers[0].selectedIndex+1+Math.floor(Math.random()*(roster.length-1)))%roster.length;refresh()};
document.querySelector('#guides').onclick=e=>{const on=dialog.classList.toggle('grid-on');e.target.textContent=on?'Grid on':'Grid off';e.target.setAttribute('aria-pressed',String(on))};
document.querySelector('#reset-vs').onclick=()=>{pickers[0].value='hc-coyote';pickers[1].value='hc-jet';refresh()};
dialog.addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT')return;
 const k=e.key.toLowerCase();
 if(['a','d','arrowleft','arrowright'].includes(k)){e.preventDefault();step(k.length===1?0:1,k==='a'||k==='arrowleft'?-1:1)}
});
dialog.addEventListener('cancel',e=>{e.preventDefault();e.stopImmediatePropagation()},true);
refresh();dialog.showModal();document.querySelector('#swap').focus();
})();
