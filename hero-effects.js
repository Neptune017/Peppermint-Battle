const cityEffectFile=(card,kind)=>'assets/effects/'+(card.id.startsWith('mm-')?'museum/':card.id.startsWith('fh-')?'fairy-hunt/':'hero-city/')+card.id+'-'+kind+'.webp?v='+(card.id==='mm-21'?'wade35':'mm34');
if(window.peppermintCombatFrameSheetManifest){
  const recipes={...window.peppermintCombatRecipes};
  for(const c of [...museumCards,...cityCards,...(typeof fairyCards==='undefined'?[]:fairyCards)]){
    recipes[c.id]={strike:c.type==='Action'?'-':'crescent+kick',skill:'gem+orbit',voice:'pulse',color:'#ffbe39'};
    for(const kind of c.type==='Action'?['skill']:['skill','strike']){
      
      window.peppermintCombatFrameSheetManifest.assets[c.id+':'+kind]={
        enabled:true,file:cityEffectFile(c,kind),columns:5,rows:4,frames:20,
        fps:24,mode:'impact',width:248,height:248,pulse:false,blend:'source-over'
      };
    }
  }
  window.peppermintCombatRecipes=Object.freeze(recipes);
  window.peppermintCombatFrameSheets?.reload();
}
