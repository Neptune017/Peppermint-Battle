(() => {
  const panel = document.getElementById('body-decks');
  for (const side of ['player','opponent']) {
    document.getElementById(side+'-bodies').addEventListener('click', () => {
      if (match.strip && Strip.enabled()) showZoneCards(side,'body');
    });
  }
  window.renderBodyDecks = () => {
    panel.hidden = !match.strip || !Strip.enabled();
    if (panel.hidden) return;
    document.getElementById('player-bodies').textContent = 'Your Bodies · '+match.player.bodyDeck.length;
    document.getElementById('opponent-bodies').textContent = 'Rival Bodies · '+match.opponent.bodyDeck.length;
  };
  let previous;
  function refresh() {
    const user = window.peppermintCurrentUser;
    const key = JSON.stringify([user?.id,Strip.enabled(),user?.cardGender]);
    if (key === previous) return;
    document.querySelectorAll('[data-battle-mode^="strip"]').forEach(button => button.hidden = !Strip.enabled());
    if (previous && (match.strip || pendingBattle?.strip)) {
      panel.hidden = true;
      location.reload();
      return;
    }
    if(previous && document.getElementById('card-library-dialog').open) renderCardLibrary();
    previous = key;
    document.getElementById('booster-results').replaceChildren();
    window.peppermintCollection?.renderBoosterDisplay();
    window.peppermintCollection?.renderDeckEditor();
  }
  window.addEventListener('peppermint-auth-state',refresh);
  refresh();
})();
