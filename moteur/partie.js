import { appliquerEffets } from './jauges.js';

export function creerPartie(filiere) {
  return {
    filiereId: filiere.id,
    jauges: Object.assign({}, filiere.jauges_initiales),
    bornes: filiere.bornes || {},
    tours: filiere.tours,
    indexTour: 0,
    dernierChoix: null,
    terminee: false,
  };
}

export function tourCourant(partie) {
  if (partie.indexTour >= partie.tours.length) return null;
  return partie.tours[partie.indexTour];
}

export function appliquerChoix(partie, scenario, choixId) {
  const choix = scenario.choix.find(function (c) { return c.id === choixId; });
  if (!choix) throw new Error('Choix inconnu : ' + choixId);
  partie.jauges = appliquerEffets(partie.jauges, choix.effets, partie.bornes);
  partie.dernierChoix = choix;
  return choix;
}

export function passerAuTourSuivant(partie) {
  partie.indexTour += 1;
  partie.terminee = partie.indexTour >= partie.tours.length;
  return partie.terminee;
}

export function tourEstLeDernier(partie) {
  return partie.indexTour === partie.tours.length - 1;
}
