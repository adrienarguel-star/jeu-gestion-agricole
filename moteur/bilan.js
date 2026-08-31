export function calculerBilan(partie, filiere) {
  const initiales = partie.jaugesInitiales;
  const finales = partie.jauges;
  const deltas = {};
  Object.keys(finales).forEach(function (cle) {
    deltas[cle] = finales[cle] - (initiales[cle] || 0);
  });
  return {
    filiereNom: filiere.nom,
    bornes: partie.bornes,
    initiales: initiales,
    finales: finales,
    deltas: deltas,
    historique: partie.historique,
  };
}

// Synthèse narrative générique, fondée sur des proportions (relatives aux bornes de chaque
// jauge), jamais sur un seuil agricole inventé — ces seuils-là viendront des agriculteurs.
export function syntheseBilan(bilan) {
  const messages = [];
  const dTreso = bilan.deltas.tresorerie || 0;
  const dCap = bilan.deltas.capital || 0;
  const dTemps = bilan.deltas.temps || 0;

  if (dTreso < 0) {
    messages.push(
      'La trésorerie recule de ' + Math.abs(dTreso) +
      (bilan.finales.tresorerie < 0 ? ', et termine dans le rouge.' : '.')
    );
  } else if (dTreso > 0) {
    messages.push('La trésorerie progresse de ' + dTreso + '.');
  }

  messages.push(...messageProportion(bilan.bornes.capital, dCap, {
    fort: 'Le capital a été sérieusement entamé — ça se paiera sur la campagne suivante.',
    leger: "Le capital s'est un peu dégradé.",
    positif: 'Le capital a été préservé, voire renforcé.',
  }));

  messages.push(...messageProportion(bilan.bornes.temps, dTemps, {
    fort: 'Le temps est à bout — la fatigue accumulée pèsera au début de la prochaine campagne.',
    leger: 'La charge de travail a un peu augmenté.',
    positif: 'Le temps a été globalement préservé.',
  }));

  return messages;
}

function messageProportion(borne, delta, textes) {
  if (!borne || typeof borne.min !== 'number' || typeof borne.max !== 'number') return [];
  const etendue = borne.max - borne.min;
  if (etendue <= 0) return [];
  if (delta < 0) {
    const part = Math.abs(delta) / etendue;
    return [part > 0.2 ? textes.fort : textes.leger];
  }
  if (delta > 0) return [textes.positif];
  return [];
}
