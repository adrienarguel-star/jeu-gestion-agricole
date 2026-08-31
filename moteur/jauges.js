export function appliquerEffets(jauges, effets, bornes) {
  bornes = bornes || {};
  const suivantes = Object.assign({}, jauges);
  Object.keys(effets || {}).forEach(function (cle) {
    const valeur = (suivantes[cle] || 0) + effets[cle];
    suivantes[cle] = borner(valeur, bornes[cle]);
  });
  return suivantes;
}

function borner(valeur, borne) {
  if (!borne) return valeur;
  let v = valeur;
  if (typeof borne.min === 'number') v = Math.max(borne.min, v);
  if (typeof borne.max === 'number') v = Math.min(borne.max, v);
  return v;
}
