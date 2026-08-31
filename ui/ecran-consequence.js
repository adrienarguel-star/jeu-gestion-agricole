const NOMS_JAUGES = { tresorerie: 'Trésorerie', capital: 'Capital', temps: 'Temps' };

export function afficherConsequence(conteneur, resultat, dernierTour, onContinuer) {
  const scenario = resultat.scenario;
  const choix = resultat.choix;
  const alea = resultat.alea;

  conteneur.innerHTML =
    '<article class="consequence">' +
      '<h2>Conséquence</h2>' +
      '<p>' + echapper(choix.consequence) + '</p>' +
      (alea
        ? '<div class="alea-bloc"><strong>Aléa — ' + echapper(alea.titre) + '</strong><p></p></div>'
        : '<p class="dim">Rien de particulier ce tour-ci.</p>') +
      '<ul class="deltas"></ul>' +
      (scenario.mot_de_l_agri ? '<blockquote class="mot-agri"><p></p><footer></footer></blockquote>' : '') +
      '<button class="continuer"></button>' +
    '</article>';

  if (alea) {
    conteneur.querySelector('.alea-bloc p').textContent = alea.recit;
  }

  const listeDeltas = conteneur.querySelector('.deltas');
  Object.keys(resultat.jaugesApres).forEach(function (cle) {
    const avant = resultat.jaugesAvant[cle] || 0;
    const apres = resultat.jaugesApres[cle] || 0;
    const delta = apres - avant;
    const li = document.createElement('li');
    li.textContent = (NOMS_JAUGES[cle] || cle) + ' : ' + (delta >= 0 ? '+' : '') + delta + ' (' + avant + ' → ' + apres + ')';
    li.className = delta > 0 ? 'delta-positif' : delta < 0 ? 'delta-negatif' : 'delta-neutre';
    listeDeltas.appendChild(li);
  });

  const motAgri = conteneur.querySelector('.mot-agri');
  if (motAgri) {
    motAgri.querySelector('p').textContent = scenario.mot_de_l_agri;
    const auteur = scenario.auteur || {};
    motAgri.querySelector('footer').textContent =
      '— ' + [auteur.prenom, auteur.ferme, auteur.region].filter(Boolean).join(', ');
  }

  const bouton = conteneur.querySelector('.continuer');
  bouton.textContent = dernierTour ? 'Voir le bilan de campagne' : 'Tour suivant';
  bouton.addEventListener('click', onContinuer);
}

function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte == null ? '' : texte;
  return div.innerHTML;
}
