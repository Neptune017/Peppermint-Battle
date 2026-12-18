// Hungarian strings for the Museum collection. Keep the English card identities for rules.
(()=>{
  Object.assign(updateHu,{
    'Museum of Memories':'Emlékek Múzeuma','Museum':'Múzeum',
    'NEWEST FEATURED BOOSTER':'LEGÚJABB KIEMELT CSOMAG','VIEW MUSEUM':'IRÁNY A MÚZEUM',
    'Join Lynda and Esmeralda in the Museum of Memories. Bring lost cards back from Pandemonium.':'Csatlakozz Lyndához és Esmeraldához az Emlékek Múzeumában! Szerezd vissza elveszett lapjaidat a Pandemoniumból.',
    'Museum of Memories booster featuring Lynda and Esmeralda':'Az Emlékek Múzeuma kártyacsomag Lyndával és Esmeraldával',
    'Museum booster':'Múzeumi kártyacsomag','View crops':'Kivágások megtekintése',
    'hand':'Kézben','battle':'Harctéren','hand mobile':'Kézben mobilon','battle mobile':'Harctéren mobilon',
    'Finish':'Befejezés','Recover':'Visszavétel','Poses':'Pózok','Cards':'Lapok','VFX':'Látványhatások',
    'Attack':'Támadás','Effect':'Hatás','Close news':'Hírek bezárása',
    'History · Fairy Hunt':'Előzmények · Tündérvadászat','History · Hero City & Tournament':'Előzmények · Hősök városa és bajnokság',
    'Előzmények · Fairy Hunt':'Előzmények · Tündérvadászat','Előzmények · Hero City & Tournament':'Előzmények · Hősök városa és bajnokság',
    'Esmeralda Body':'Esmeralda testkártyája','Löwen Body':'Löwen testkártyája','Esmeralda Loss':'Esmeralda veresége','Löwen Loss':'Löwen veresége',
    'Museum of Memories booster locked; beat this deck in Standard':'A múzeumi csomag zárolva van. Győzd le a paklit normál módban!',
    'Museum of Memories booster':'Az Emlékek Múzeuma kártyacsomag'
  });
  const names=['Esmeralda','Lynda','Esmeralda','Esti mese','Villámháború','Kihalás','Pihenő','Villámcica','Barlangi tigris','Géppuskás medve','Éjlovag','Napbika','Polaroid emlék','Muskétás tigris','Pókmajom','Esmeralda','Brian','Löwen','Lynda','Védd meg!','Rick','Wade','Kővé dermesztés','Szobor','Emlékek Múzeuma'];
  const titles={'Zodiac Guardian':'Zodiákus őrző',Academy:'Akadémiai',Museum:'Múzeumi',Zodiac:'Zodiákus','Pocket World':'Zsebvilág'};
  const abilities=[
    'Minden Elme elemű lapod után, amely a Pandemoniumban van, +1 támadást kap.',
    'Minden Nap elemű lapod után, amely a Pandemoniumban van, +1 támadást kap.',
    'Vegyél vissza egy Lynda- vagy Rick-lapot a Pandemoniumodból a kezedbe.',
    'Vegyél vissza legfeljebb két múzeumi lapot a Pandemoniumodból a kezedbe.',
    'Idézz meg legfeljebb két múzeumi lövész lényt a Pandemoniumodból manaköltség nélkül. Azonnal támadhatnak.',
    'Pusztítsd el mindkét fél összes lényét a harctéren. A harcosok visszakerülnek a tulajdonosuk kezébe.',
    'Tegyél egy múzeumi lapot a Pandemoniumodból a paklid aljára, majd húzz két lapot.',
    'Küldd a paklid legfelső lapját a Pandemoniumodba.',
    'Ha a Pandemoniumodból idézed meg, +2 támadást kap.',
    'Tegyél egy múzeumi lényt a Pandemoniumodból a paklid aljára, majd húzz egy lapot.',
    'Küldj egy múzeumi lényt a kezedből a Pandemoniumodba, hogy az Éjlovag +1 támadást kapjon.',
    'Ha egy szomszédos múzeumi öltözet megsemmisülne a harcban, helyette ez a lap semmisül meg.',
    'Vegyél vissza egy akciólapot a Pandemoniumodból a kezedbe.',
    'Ha Esmeralda a harctéren van, húzz egy Avatárdrágakövet a paklidból.',
    'Ha Lynda a harctéren van, húzz egy Avatárdrágakövet a paklidból.',
    'Minden alkalommal +1 támadást kap, amikor egy lap a Pandemoniumodból visszakerül a kezedbe, a paklidba vagy a harcteredre.',
    'Körönként egyszer egy múzeumi lényt a Pandemoniumodból a paklid aljára tehetsz. Ekkor Brian +1 támadást kap.',
    'Valahányszor egy saját múzeumi lényed megsemmisül a harcban, Löwen +1 támadást kap.',
    'Idézz meg egy Esmeralda-lapot a Pandemoniumodból. Ha ott nincs ilyen lap, húzz egy Esmeralda-lapot a paklidból.',
    'Ha egy saját Lynda- vagy Esmeralda-lapod megsemmisülne, pusztítsd el helyette egy másik múzeumi lapodat.',
    'Körönként egyszer +2 támadást kap, amikor egy saját múzeumi öltözeted a Pandemoniumodból visszakerül a kezedbe vagy a harcteredre.',
    'Körönként egyszer elküldhetsz egy múzeumi lapot a paklidból a Pandemoniumodba. Így Wade +1 támadást kap.',
    'Válassz egy ellenséges lapot a harctéren. A következő körében nem támadhat és nem mozoghat.',
    'Idézz meg egy múzeumi lényt a Pandemoniumodból. A lény +1 támadást kap, és nem mozoghat.',
    'Körönként egyszer visszavehetsz egy múzeumi lényt a Pandemoniumodból a kezedbe.'
  ];
  for(const c of museumCards){
    const i=Number(c.id.slice(3)),name=names[i],full=[c.title,c.name].filter(Boolean).join(' ');
    const hu=[titles[c.title],name].filter(Boolean).join(' ');
    updateHu[c.ability]=abilities[i];
    updateHu[Strip.label(c.ability,true)]=i===5?abilities[i].replace('harcosok','öltözetek'):abilities[i];
    updateHu[c.name]=name;
    updateHu[full]=hu;
    updateHu[c.name+' profile picture']=name+' profilképe';
    updateHu[full+' card art']=hu+' kártyaképe';
    updateHu['Replay '+full+' strike']=hu+' – támadás újrajátszása';
    updateHu['Replay '+full+' skill']=hu+' – hatás újrajátszása';
    const en=displayedCardType(c),type={Fighter:'Harcos',Transformation:'Átváltozás',Creature:'Lény',Action:'Akció',Field:'Mező'}[en];
    updateHu[en+' · '+c.cost+' Mana'+(c.attack?' · '+c.attack+' ATK':'')]=type+' · '+c.cost+' mana'+(c.attack?' · '+c.attack+' támadás':'');
  }
})();
