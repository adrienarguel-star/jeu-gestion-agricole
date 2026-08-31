import {
  creerPartie, momentCourant, tirerScenarioPourMoment,
  appliquerChoix, passerAuTourSuivant, tourEstLeDernier,
} from '../moteur/partie.js';
import { tirerAlea, modificateursAlea } from '../moteur/aleas.js';
import { calculerBilan } from '../moteur/bilan.js';
import { validerFiliere, validerScenario, validerAlea, ErreurValidation } from '../moteur/validation.js';
import { afficherDecision } from './ecran-decision.js';
import { afficherConsequence } from './ecran-consequence.js';
import { afficherBilan } from './ecran-bilan.js';

const NOMS_JAUGES = { tresorerie: 'Trésorerie', capital: 'Capital', temps: 'Temps' };
const FILIERE_ID = 'test'; // seule filière disponible tant que le contenu ovin lait (Lot 4) n'existe pas

const zoneJauges = document.getElementById('jauges');
const ecran = document.getElementById('ecran');

let partie = null;
let filiereCourante = null;
let scenariosCourants = null;
let aleasCourants = null;
let scenarioActif = null;

async function chargerJSON(chemin) {
  let reponse;
  try {
    reponse = await fetch('./' + chemin);
  } catch (e) {
    throw new ErreurValidation('Impossible de charger ' + chemin + ' (pas de réseau et pas encore en cache).');
  }
  if (!reponse.ok) {
    throw new ErreurValidation('Fichier introuvable : ' + chemin + '.');
  }
  try {
    return await reponse.json();
  } catch (e) {
    throw new ErreurValidation('Le fichier ' + chemin + " n'est pas un JSON valide.");
  }
}

async function chargerFiliere(id) {
  const chemin = 'donnees/filieres/' + id + '.json';
  const json = await chargerJSON(chemin);
  return validerFiliere(json, chemin);
}

async function chargerScenarios(filiereId) {
  const cheminIndex = 'donnees/scenarios/' + filiereId + '/index.json';
  const fichiers = await chargerJSON(cheminIndex);
  if (!Array.isArray(fichiers)) {
    throw new ErreurValidation(cheminIndex + ' doit contenir la liste des fichiers de scénarios.');
  }
  const scenarios = [];
  for (const nomFichier of fichiers) {
    const chemin = 'donnees/scenarios/' + filiereId + '/' + nomFichier;
    const json = await chargerJSON(chemin);
    scenarios.push(validerScenario(json, chemin));
  }
  return scenarios;
}

async function chargerAleas(filiereId) {
  const chemin = 'donnees/aleas/' + filiereId + '.json';
  const json = await chargerJSON(chemin);
  if (!Array.isArray(json)) {
    throw new ErreurValidation(chemin + ' doit contenir une liste d\'aléas.');
  }
  return json.map(function (alea) { return validerAlea(alea, chemin); });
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

function afficherErreur(erreur) {
  zoneJauges.innerHTML = '';
  const message = erreur instanceof ErreurValidation
    ? erreur.message
    : 'Une erreur inattendue est survenue : ' + erreur.message;
  ecran.innerHTML =
    '<article class="erreur">' +
      '<h2>Un fichier de données a un problème</h2>' +
      '<p>' + echapper(message) + '</p>' +
      '<p class="dim">Corrigez le fichier concerné, puis rechargez la page.</p>' +
    '</article>';
}

function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte == null ? '' : texte;
  return div.innerHTML;
}

function jouerTour() {
  const moment = momentCourant(partie);
  scenarioActif = tirerScenarioPourMoment(scenariosCourants, moment);
  afficherJauges(partie.jauges);
  afficherDecision(ecran, scenarioActif, onChoixJoueur);
}

function onChoixJoueur(choixId) {
  const moment = momentCourant(partie);
  const alea = tirerAlea(aleasCourants, moment);
  const modifs = alea ? modificateursAlea(alea, choixId) : null;
  const resultat = appliquerChoix(partie, scenarioActif, choixId, modifs, alea);
  afficherJauges(resultat.jaugesApres);
  afficherConsequence(ecran, resultat, tourEstLeDernier(partie), onContinuer);
}

function onContinuer() {
  const terminee = passerAuTourSuivant(partie);
  if (terminee) {
    const bilan = calculerBilan(partie, filiereCourante);
    afficherJauges(partie.jauges);
    afficherBilan(ecran, bilan, demarrer);
  } else {
    jouerTour();
  }
}

async function demarrer() {
  ecran.innerHTML = '<p class="dim">Chargement…</p>';
  try {
    filiereCourante = await chargerFiliere(FILIERE_ID);
    scenariosCourants = await chargerScenarios(FILIERE_ID);
    aleasCourants = await chargerAleas(FILIERE_ID);
  } catch (erreur) {
    afficherErreur(erreur);
    return;
  }
  partie = creerPartie(filiereCourante);
  jouerTour();
}

function afficherAccueil() {
  ecran.innerHTML =
    '<article class="accueil">' +
      '<p>Ce prototype teste le moteur du jeu : tirage d\'un scénario dans le corpus, décision, tirage d\'un aléa, conséquence, puis bilan de fin de campagne. Les scénarios et les chiffres ci-dessous sont factices — aucun rapport avec l\'élevage ovin lait réel.</p>' +
      '<button class="commencer">Commencer une campagne de test</button>' +
    '</article>';
  zoneJauges.innerHTML = '';
  ecran.querySelector('.commencer').addEventListener('click', demarrer);
}

afficherAccueil();
