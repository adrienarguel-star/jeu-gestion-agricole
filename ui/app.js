import { creerPartie, tourCourant, appliquerChoix, passerAuTourSuivant, tourEstLeDernier } from '../moteur/partie.js';
import { afficherDecision } from './ecran-decision.js';
import { afficherConsequence } from './ecran-consequence.js';

const NOMS_JAUGES = { tresorerie: 'Trésorerie', capital: 'Capital', temps: 'Temps' };

const zoneJauges = document.getElementById('jauges');
const ecran = document.getElementById('ecran');

let partie = null;
let scenarioCourant = null;

async function chargerFiliereTest() {
  const reponse = await fetch('./donnees/filieres/test.json');
  return reponse.json();
}

async function chargerScenario(chemin) {
  const reponse = await fetch('./' + chemin);
  return reponse.json();
}

function afficherJauges(jauges) {
  zoneJauges.innerHTML = Object.keys(jauges).map(function (cle) {
    return (
      '<div class="jauge">' +
        '<span class="jauge-nom">' + (NOMS_JAUGES[cle] || cle) + '</span>' +
        '<span class="jauge-valeur">' + jauges[cle] + '</span>' +
      '</div>'
    );
  }).join('');
}

async function jouerTour() {
  const tour = tourCourant(partie);
  scenarioCourant = await chargerScenario(tour.scenario);
  afficherJauges(partie.jauges);
  afficherDecision(ecran, scenarioCourant, onChoixJoueur);
}

function onChoixJoueur(choixId) {
  const jaugesAvant = Object.assign({}, partie.jauges);
  const choix = appliquerChoix(partie, scenarioCourant, choixId);
  const jaugesApres = Object.assign({}, partie.jauges);
  afficherJauges(jaugesApres);
  afficherConsequence(ecran, scenarioCourant, choix, jaugesAvant, jaugesApres, tourEstLeDernier(partie), onContinuer);
}

function onContinuer() {
  const terminee = passerAuTourSuivant(partie);
  if (terminee) {
    afficherFinDeCampagne();
  } else {
    jouerTour();
  }
}

function afficherFinDeCampagne() {
  afficherJauges(partie.jauges);
  ecran.innerHTML =
    '<article class="fin-campagne">' +
      '<h2>Campagne terminée</h2>' +
      '<p class="dim">Ceci teste uniquement le moteur (Lot 1). Le vrai bilan de fin de campagne — ce qui a été gagné, ce qui a été abîmé, ce qui se paiera l\'an prochain — arrive au Lot 2.</p>' +
      '<ul class="deltas"></ul>' +
      '<button class="rejouer">Rejouer</button>' +
    '</article>';
  const liste = ecran.querySelector('.deltas');
  Object.keys(partie.jauges).forEach(function (cle) {
    const li = document.createElement('li');
    li.textContent = (NOMS_JAUGES[cle] || cle) + ' final : ' + partie.jauges[cle];
    liste.appendChild(li);
  });
  ecran.querySelector('.rejouer').addEventListener('click', demarrer);
}

async function demarrer() {
  const filiere = await chargerFiliereTest();
  partie = creerPartie(filiere);
  jouerTour();
}

function afficherAccueil() {
  ecran.innerHTML =
    '<article class="accueil">' +
      '<p>Ce prototype teste uniquement le moteur du jeu : enchaînement des tours, trois jauges, écran de décision, écran de conséquence. Les scénarios et les chiffres ci-dessous sont factices — aucun rapport avec l\'élevage ovin lait réel.</p>' +
      '<button class="commencer">Commencer une campagne de test</button>' +
    '</article>';
  zoneJauges.innerHTML = '';
  ecran.querySelector('.commencer').addEventListener('click', demarrer);
}

afficherAccueil();
