export function tirerAlea(aleas, moment) {
  const candidats = (aleas || []).filter(function (a) {
    return a.moments && a.moments.indexOf(moment) !== -1;
  });
  const melanges = melanger(candidats.slice());
  for (let i = 0; i < melanges.length; i++) {
    if (Math.random() < melanges[i].probabilite) return melanges[i];
  }
  return null;
}

export function modificateursAlea(alea, choixId) {
  if (!alea) return {};
  if (alea.modificateurs_par_choix && alea.modificateurs_par_choix[choixId]) {
    return alea.modificateurs_par_choix[choixId];
  }
  return alea.modificateurs || {};
}

function melanger(tableau) {
  for (let i = tableau.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = tableau[i];
    tableau[i] = tableau[j];
    tableau[j] = tmp;
  }
  return tableau;
}
