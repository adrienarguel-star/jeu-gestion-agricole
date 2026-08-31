export class ErreurValidation extends Error {}

export function validerFiliere(json, chemin) {
  requis(json, 'id', chemin);
  requis(json, 'nom', chemin);
  if (!json.jauges_initiales || typeof json.jauges_initiales !== 'object') {
    throw new ErreurValidation('Il manque les jauges de départ (jauges_initiales) dans ' + chemin + '.');
  }
  if (!Array.isArray(json.moments) || json.moments.length === 0) {
    throw new ErreurValidation('Il manque la liste des moments de la campagne (moments) dans ' + chemin + '.');
  }
  return json;
}

export function validerScenario(json, chemin) {
  requis(json, 'id', chemin);
  requis(json, 'filiere', chemin);
  requis(json, 'moment', chemin);
  requis(json, 'titre', chemin);
  requis(json, 'contexte', chemin);
  if (!Array.isArray(json.choix) || json.choix.length < 2) {
    throw new ErreurValidation('Le scénario ' + chemin + ' doit avoir au moins deux choix.');
  }
  json.choix.forEach(function (choix, index) {
    const repere = 'choix ' + (choix.id || index) + ' du scénario ' + chemin;
    if (!choix.id) throw new ErreurValidation("Il manque l'identifiant du " + repere + '.');
    if (!choix.texte) throw new ErreurValidation('Il manque le texte du ' + repere + '.');
    if (!choix.effets || typeof choix.effets !== 'object') throw new ErreurValidation('Il manque les effets du ' + repere + '.');
    if (!choix.consequence) throw new ErreurValidation('Il manque le texte de conséquence du ' + repere + '.');
  });
  if (typeof json.vecu !== 'boolean') {
    throw new ErreurValidation("Il manque l'indication vecu (vrai/faux) dans " + chemin + '.');
  }
  return json;
}

export function validerAlea(json, chemin) {
  requis(json, 'id', chemin);
  requis(json, 'titre', chemin);
  requis(json, 'recit', chemin);
  if (!Array.isArray(json.moments) || json.moments.length === 0) {
    throw new ErreurValidation("Il manque la liste des moments (moments) pour l'aléa dans " + chemin + '.');
  }
  if (typeof json.probabilite !== 'number' || json.probabilite < 0 || json.probabilite > 1) {
    throw new ErreurValidation("La probabilité de l'aléa dans " + chemin + ' doit être un nombre entre 0 et 1.');
  }
  if (!json.modificateurs || typeof json.modificateurs !== 'object') {
    throw new ErreurValidation("Il manque les modificateurs de l'aléa dans " + chemin + '.');
  }
  return json;
}

function requis(json, cle, chemin) {
  if (json[cle] === undefined || json[cle] === null || json[cle] === '') {
    throw new ErreurValidation('Il manque "' + cle + '" dans ' + chemin + '.');
  }
}
