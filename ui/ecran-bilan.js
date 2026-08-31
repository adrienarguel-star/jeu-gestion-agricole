import { syntheseBilan } from '../moteur/bilan.js';

const NOMS_JAUGES = { tresorerie: 'Trésorerie', capital: 'Capital', temps: 'Temps' };

export function afficherBilan(conteneur, bilan, onRejouer) {
  conteneur.innerHTML =
    '<article class="bilan">' +
      '<h2>Bilan de la campagne</h2>' +
      '<p class="dim">' + echapper(bilan.filiereNom) + '</p>' +
      '<ul class="deltas bilan-deltas"></ul>' +
      '<ul class="synthese"></ul>' +
      '<h3>Ce qui s\'est passé</h3>' +
      '<ol class="historique"></ol>' +
      '<button class="rejouer">Rejouer</button>' +
    '</article>';

  const listeDeltas = conteneur.querySelector('.bilan-deltas');
  Object.keys(bilan.finales).forEach(function (cle) {
    const delta = bilan.deltas[cle];
    const li = document.createElement('li');
    li.className = delta > 0 ? 'delta-positif' : delta < 0 ? 'delta-negatif' : 'delta-neutre';
    li.textContent =
      (NOMS_JAUGES[cle] || cle) + ' : ' + bilan.initiales[cle] + ' → ' + bilan.finales[cle] +
      ' (' + (delta >= 0 ? '+' : '') + delta + ')';
    listeDeltas.appendChild(li);
  });

  const listeSynthese = conteneur.querySelector('.synthese');
  syntheseBilan(bilan).forEach(function (message) {
    const li = document.createElement('li');
    li.textContent = message;
    listeSynthese.appendChild(li);
  });

  const historique = conteneur.querySelector('.historique');
  bilan.historique.forEach(function (etape) {
    const li = document.createElement('li');
    let texte = etape.scenario.titre + ' — ' + etape.choix.texte;
    if (etape.alea) texte += ' — aléa : ' + etape.alea.titre;
    li.textContent = texte;
    historique.appendChild(li);
  });

  conteneur.querySelector('.rejouer').addEventListener('click', onRejouer);
}

function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte == null ? '' : texte;
  return div.innerHTML;
}
