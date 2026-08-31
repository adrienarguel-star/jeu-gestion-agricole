import { appliquerEffets } from './jauges.js';

export function creerPartie(filiere) {
  return {
    filiereId: filiere.id,
    jauges: Object.assign({}, filiere.jauges_initiales),
    jaugesInitiales: Object.assign({}, filiere.jauges_initiales),
    bornes: filiere.bornes || {},
    moments: filiere.moments,
    indexTour: 0,
    historique: [],
    terminee: false,
  };
}

export function momentCourant(partie) {
  if (partie.indexTour >= partie.moments.length) return null;
  return partie.moments[partie.indexTour];
}

export function tirerScenarioPourMoment(scenarios, moment) {
  const candidats = scenarios.filter(function (s) { return s.moment === moment; });
  if (candidats.length === 0) {
    throw new Error('Aucun scénario disponible pour le moment "' + moment + '".');
  }
  return candidats[Math.floor(Math.random() * candidats.length)];
}

export function appliquerChoix(partie, scenario, choixId, modificateursAlea, alea) {
  const choix = scenario.choix.find(function (c) { return c.id === choixId; });
  if (!choix) throw new Error('Choix inconnu : ' + choixId);

  const jaugesAvant = Object.assign({}, partie.jauges);
  let jaugesApres = appliquerEffets(partie.jauges, choix.effets, partie.bornes);
  if (modificateursAlea) {
    jaugesApres = appliquerEffets(jaugesApres, modificateursAlea, partie.bornes);
  }
  partie.jauges = jaugesApres;

  const resultat = {
    scenario: scenario,
    choix: choix,
    alea: alea || null,
    modificateursAlea: modificateursAlea || null,
    jaugesAvant: jaugesAvant,
    jaugesApres: jaugesApres,
  };
  partie.historique.push(resultat);
  return resultat;
}

export function passerAuTourSuivant(partie) {
  partie.indexTour += 1;
  partie.terminee = partie.indexTour >= partie.moments.length;
  return partie.terminee;
}

export function tourEstLeDernier(partie) {
  return partie.indexTour === partie.moments.length - 1;
}
