import { validerScenario, ErreurValidation } from '../moteur/validation.js';

const CLE_BROUILLON = 'jeu-gestion-agricole--editeur--brouillon';
const REPERE_ERREUR = '(scénario en cours de saisie)';

const champFiliere = document.getElementById('champ-filiere');
const champMoment = document.getElementById('champ-moment');
const champTitre = document.getElementById('champ-titre');
const champContexte = document.getElementById('champ-contexte');
const champVecu = document.getElementById('champ-vecu');
const champMotAgri = document.getElementById('champ-mot-agri');
const champPrenom = document.getElementById('champ-prenom');
const champFerme = document.getElementById('champ-ferme');
const champRegion = document.getElementById('champ-region');
const listeChoixEl = document.getElementById('liste-choix');
const boutonAjouterChoix = document.getElementById('ajouter-choix');
const formulaire = document.getElementById('formulaire-scenario');
const zoneConfirmation = document.getElementById('confirmation');
const zoneErreur = document.getElementById('erreur-formulaire');
const brouillonNotice = document.getElementById('brouillon-notice');
const boutonEffacerBrouillon = document.getElementById('effacer-brouillon');
const apercuJSON = document.getElementById('apercu-json');

let choix = choixParDefaut();

function choixParDefaut() {
  return [
    { texte: '', tresorerie: 0, capital: 0, temps: 0, consequence: '' },
    { texte: '', tresorerie: 0, capital: 0, temps: 0, consequence: '' },
  ];
}

function rendreChoix() {
  listeChoixEl.innerHTML = '';
  choix.forEach(function (c, i) {
    const lettre = String.fromCharCode(65 + i);
    const bloc = document.createElement('fieldset');
    bloc.className = 'choix-bloc';
    bloc.innerHTML =
      '<legend>Choix ' + lettre + '</legend>' +
      '<label>Ce que le joueur peut choisir<input type="text" class="ch-texte"></label>' +
      '<div class="effets-ligne">' +
        '<label>Trésorerie<input type="number" class="ch-treso" step="1"></label>' +
        '<label>Capital<input type="number" class="ch-capital" step="1"></label>' +
        '<label>Temps<input type="number" class="ch-temps" step="1"></label>' +
      '</div>' +
      '<label>Ce qui se passe ensuite (conséquence)<textarea class="ch-consequence" rows="2"></textarea></label>' +
      (choix.length > 2 ? '<button type="button" class="retirer-choix">Retirer ce choix</button>' : '');

    bloc.querySelector('.ch-texte').value = c.texte;
    bloc.querySelector('.ch-treso').value = c.tresorerie;
    bloc.querySelector('.ch-capital').value = c.capital;
    bloc.querySelector('.ch-temps').value = c.temps;
    bloc.querySelector('.ch-consequence').value = c.consequence;

    bloc.querySelector('.ch-texte').addEventListener('input', function (e) { c.texte = e.target.value; sauvegarderBrouillon(); });
    bloc.querySelector('.ch-treso').addEventListener('input', function (e) { c.tresorerie = e.target.value; sauvegarderBrouillon(); });
    bloc.querySelector('.ch-capital').addEventListener('input', function (e) { c.capital = e.target.value; sauvegarderBrouillon(); });
    bloc.querySelector('.ch-temps').addEventListener('input', function (e) { c.temps = e.target.value; sauvegarderBrouillon(); });
    bloc.querySelector('.ch-consequence').addEventListener('input', function (e) { c.consequence = e.target.value; sauvegarderBrouillon(); });

    const retirerBtn = bloc.querySelector('.retirer-choix');
    if (retirerBtn) {
      retirerBtn.addEventListener('click', function () {
        choix.splice(i, 1);
        rendreChoix();
        sauvegarderBrouillon();
      });
    }
    listeChoixEl.appendChild(bloc);
  });
  boutonAjouterChoix.disabled = choix.length >= 4;
}

boutonAjouterChoix.addEventListener('click', function () {
  if (choix.length < 4) {
    choix.push({ texte: '', tresorerie: 0, capital: 0, temps: 0, consequence: '' });
    rendreChoix();
    sauvegarderBrouillon();
  }
});

[champFiliere, champMoment, champTitre, champContexte, champMotAgri, champPrenom, champFerme, champRegion].forEach(function (champ) {
  champ.addEventListener('input', sauvegarderBrouillon);
});
champVecu.addEventListener('change', sauvegarderBrouillon);

function etatFormulaire() {
  return {
    filiere: champFiliere.value,
    moment: champMoment.value,
    titre: champTitre.value,
    contexte: champContexte.value,
    vecu: champVecu.checked,
    motAgri: champMotAgri.value,
    prenom: champPrenom.value,
    ferme: champFerme.value,
    region: champRegion.value,
    choix: choix,
  };
}

function sauvegarderBrouillon() {
  try {
    localStorage.setItem(CLE_BROUILLON, JSON.stringify(etatFormulaire()));
  } catch (e) { /* stockage indisponible : tant pis, ce n'est pas bloquant */ }
}

function chargerBrouillon() {
  try {
    const brut = localStorage.getItem(CLE_BROUILLON);
    return brut ? JSON.parse(brut) : null;
  } catch (e) {
    return null;
  }
}

function effacerBrouillon() {
  try { localStorage.removeItem(CLE_BROUILLON); } catch (e) { /* rien à faire */ }
}

function brouillonEstVide(etat) {
  return !etat.moment && !etat.titre && !etat.contexte && !etat.motAgri &&
    !etat.prenom && !etat.ferme && !etat.region &&
    etat.choix.every(function (c) { return !c.texte && !c.consequence; });
}

function restaurerBrouillon(etat) {
  champFiliere.value = etat.filiere || 'ovin-lait';
  champMoment.value = etat.moment || '';
  champTitre.value = etat.titre || '';
  champContexte.value = etat.contexte || '';
  champVecu.checked = etat.vecu !== false;
  champMotAgri.value = etat.motAgri || '';
  champPrenom.value = etat.prenom || '';
  champFerme.value = etat.ferme || '';
  champRegion.value = etat.region || '';
  choix = etat.choix && etat.choix.length >= 2 ? etat.choix : choixParDefaut();
  rendreChoix();
}

function reinitialiserFormulaire() {
  formulaire.reset();
  champFiliere.value = 'ovin-lait';
  champVecu.checked = true;
  choix = choixParDefaut();
  rendreChoix();
  effacerBrouillon();
  apercuJSON.textContent = '';
}

function genererId(filiere, moment) {
  const suffixe = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const base = (filiere || 'filiere') + '--' + (moment || 'moment').replace(/\s+/g, '-');
  return base + '--' + suffixe;
}

function construireScenario() {
  const filiere = champFiliere.value.trim();
  const moment = champMoment.value.trim();
  return {
    id: genererId(filiere, moment),
    filiere: filiere,
    moment: moment,
    titre: champTitre.value.trim(),
    contexte: champContexte.value.trim(),
    choix: choix.map(function (c, i) {
      return {
        id: String.fromCharCode(97 + i),
        texte: (c.texte || '').trim(),
        effets: {
          tresorerie: Number(c.tresorerie) || 0,
          capital: Number(c.capital) || 0,
          temps: Number(c.temps) || 0,
        },
        consequence: (c.consequence || '').trim(),
      };
    }),
    mot_de_l_agri: champMotAgri.value.trim(),
    auteur: {
      prenom: champPrenom.value.trim(),
      ferme: champFerme.value.trim(),
      region: champRegion.value.trim(),
    },
    date_ajout: new Date().toISOString().slice(0, 10),
    vecu: champVecu.checked,
  };
}

function telecharger(nomFichier, contenuTexte) {
  const blob = new Blob([contenuTexte], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomFichier;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function afficherErreur(message) {
  zoneErreur.textContent = message;
  zoneErreur.hidden = false;
  zoneErreur.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function effacerErreur() {
  zoneErreur.hidden = true;
  zoneErreur.textContent = '';
}

function afficherConfirmation(nomFichier, filiere) {
  zoneConfirmation.innerHTML =
    '<p>Scénario exporté : <strong>' + nomFichier + '</strong></p>' +
    '<p>Enregistrez ce fichier dans <code>donnees/scenarios/' + filiere + '/</code>, ' +
    'puis ajoutez son nom dans le fichier <code>index.json</code> du même dossier ' +
    'pour qu\'il apparaisse dans le jeu.</p>';
  zoneConfirmation.hidden = false;
  zoneConfirmation.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

formulaire.addEventListener('submit', function (e) {
  e.preventDefault();
  effacerErreur();
  zoneConfirmation.hidden = true;

  const scenario = construireScenario();
  try {
    validerScenario(scenario, REPERE_ERREUR);
  } catch (erreur) {
    if (erreur instanceof ErreurValidation) {
      afficherErreur(erreur.message);
    } else {
      afficherErreur('Une erreur inattendue est survenue : ' + erreur.message);
    }
    return;
  }

  const texteJSON = JSON.stringify(scenario, null, 2);
  apercuJSON.textContent = texteJSON;
  const nomFichier = scenario.id + '.json';
  telecharger(nomFichier, texteJSON);
  afficherConfirmation(nomFichier, scenario.filiere);
  reinitialiserFormulaire();
});

boutonEffacerBrouillon.addEventListener('click', function () {
  effacerBrouillon();
  brouillonNotice.hidden = true;
  reinitialiserFormulaire();
});

(function initialiser() {
  const brouillon = chargerBrouillon();
  if (brouillon && !brouillonEstVide(brouillon)) {
    restaurerBrouillon(brouillon);
    brouillonNotice.hidden = false;
  } else {
    rendreChoix();
  }
})();
