export function afficherDecision(conteneur, scenario, onChoix) {
  conteneur.innerHTML =
    '<article class="scenario">' +
      (scenario.vecu ? '' : '<p class="etiquette">Scénario factice — sert uniquement à tester la mécanique, aucun rapport avec l\'élevage réel.</p>') +
      '<h2>' + echapper(scenario.titre) + '</h2>' +
      '<p class="contexte">' + echapper(scenario.contexte) + '</p>' +
      '<div class="choix" role="group"></div>' +
    '</article>';

  const zoneChoix = conteneur.querySelector('.choix');
  scenario.choix.forEach(function (choix) {
    const bouton = document.createElement('button');
    bouton.className = 'choix-bouton';
    bouton.textContent = choix.texte;
    bouton.addEventListener('click', function () { onChoix(choix.id); });
    zoneChoix.appendChild(bouton);
  });
}

function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte == null ? '' : texte;
  return div.innerHTML;
}
