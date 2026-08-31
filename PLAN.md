# PLAN — Jeu de gestion agricole écrit par des agriculteurs

Document de cadrage à lire par Claude Code **avant toute génération de code**.
Auteur du projet : Adrien Arguel, GAEC des Templiers du Larzac, La Blaquière (12100 Millau).

---

## 1. Intention

Un jeu de gestion d'exploitation agricole dont **le contenu est écrit et validé par des agriculteurs en activité**, et non par un studio qui imagine le métier de l'extérieur.

Le public visé est celui qui ne connaît rien à l'agriculture. L'objectif n'est pas de le divertir puis de le laisser repartir avec les mêmes idées : c'est de lui faire **vivre** la contrainte, pour qu'il comprenne de l'intérieur pourquoi une décision agricole est rarement évidente.

### Le mécanisme pédagogique central

> **Une bonne décision peut mal finir. Une mauvaise peut passer.**

C'est ce que le grand public ne conçoit pas. Le jeu doit le faire éprouver par l'aléa, pas l'énoncer par un texte explicatif. Toute règle de jeu qui garantit qu'un « bon » choix donne un « bon » résultat trahit le projet.

---

## 2. Décisions déjà prises

| Sujet | Décision |
|---|---|
| Nature | Jeu de gestion : le joueur décide, la campagne se déroule, il assume |
| Durée d'une partie | Une campagne (~1 an) en 20 à 30 minutes |
| Réussite | Trois jauges qui se contredisent, à doser — pas un score unique |
| Rôle des agriculteurs | Écrire des situations vécues + répondre aux questions des joueurs |
| V1 | Prototype jouable seul, sans serveur, hors-ligne |
| Filières | Le code gère plusieurs filières ; **la V1 n'en livre qu'une : ovin lait** |

### Pourquoi une seule filière en V1

Chaque filière ajoutée n'est pas du code en plus, c'est un **jeu de données agronomiques et économiques complet** à écrire et à vérifier. L'ovin est le seul domaine où l'auteur peut garantir personnellement la justesse des chiffres — et la justesse est l'argument entier du projet. Les autres filières viendront quand d'autres agriculteurs rejoindront et apporteront leurs propres données.

Le code doit donc être **agnostique de la filière** dès le premier jour, même s'il n'en existe qu'une.

---

## 3. Architecture : séparer le moteur du contenu

C'est la décision structurante du projet. **Le code ne contient aucune donnée agricole.**

Aucun prix, aucun rendement, aucune durée de gestation, aucun coût, aucun nom de maladie ne doit apparaître dans un fichier `.js`. Tout cela vit dans des fichiers de données éditables.

Un agriculteur qui veut corriger « non, un agneau ne se vend pas ce prix-là » modifie un fichier de données. Il ne touche jamais au code, il n'installe rien, il n'a pas besoin de savoir programmer. **C'est ça, sa position d'administrateur.**

### Arborescence

```
/
├── index.html
├── manifest.json
├── sw.js                        (service worker, hors-ligne)
├── moteur/
│   ├── partie.js                état de partie, enchaînement des tours
│   ├── jauges.js                calcul et bornes des trois jauges
│   ├── aleas.js                 tirage des aléas
│   └── bilan.js                 bilan de fin de campagne
├── ui/
│   ├── ecran-decision.js
│   ├── ecran-consequence.js
│   ├── ecran-bilan.js
│   └── styles.css
├── donnees/
│   ├── filieres/
│   │   └── ovin-lait.json       structure de campagne, tours, jauges initiales
│   ├── scenarios/
│   │   └── ovin-lait/*.json     les situations vécues
│   └── aleas/
│       └── ovin-lait.json
├── editeur/
│   └── index.html               éditeur de scénarios (outil agriculteur)
└── PLAN.md
```

### Pile technique

PWA en HTML/CSS/JavaScript, **sans framework et sans étape de build**, hébergeable sur GitHub Pages, fonctionnelle hors connexion.

> À confirmer par Adrien : c'est ce qui est proposé par cohérence avec ses autres applications, pas une contrainte imposée.

---

## 4. Les trois jauges

Elles doivent **se contredire**. Si le joueur peut monter les trois ensemble, le jeu est raté.

| Jauge | Ce qu'elle représente |
|---|---|
| **Trésorerie** | Ce qu'il y a sur le compte. Peut passer en négatif. |
| **Capital** | État des sols et du troupeau. Se dégrade lentement, se répare très lentement. |
| **Temps** | Charge de travail et fatigue. Une jauge à bout condamne les décisions suivantes. |

Règles :
- La trésorerie peut être achetée au prix du capital ou du temps. C'est le nœud du métier.
- Le capital ne se rattrape pas en une campagne. Sa dégradation doit se payer sur la partie **suivante**, sinon elle n'a pas de sens.
- Aucune des trois ne doit être présentée comme « la bonne ».

Les valeurs de départ, les seuils et les amplitudes sont dans `donnees/filieres/ovin-lait.json`. **Elles ne sont pas dans ce document et ne doivent pas être inventées.**

---

## 5. Boucle de jeu

Une campagne = **8 à 10 moments de décision**, pas 12 mois. Douze tours ne tiennent pas dans 25 minutes.

Les moments sont définis par filière dans le fichier de filière. Pour l'ovin lait, ils tourneront autour de : lutte, agnelage, mise en lactation, alimentation, fauche, livraison du lait, vente des agneaux, tarissement — **liste à valider et ordonner par Adrien**.

Chaque tour :

1. **Situation** — un scénario tiré du corpus, correspondant au moment
2. **Décision** — 2 à 4 choix, aucun évident, aucun piège
3. **Aléa** — tirage (météo, prix, sanitaire) qui peut renverser le résultat
4. **Conséquence** — effet chiffré sur les trois jauges, expliqué
5. **Le mot de l'agri** — 2 ou 3 phrases écrites par l'auteur du scénario

Fin de campagne : bilan des trois jauges, ce qui a été gagné, ce qui a été abîmé, et ce qui se paiera l'an prochain.

### Le mot de l'agri

C'est la signature du projet. Le ton doit être celui d'un agriculteur qui parle, pas d'un pédagogue qui explique. Il est signé (prénom, ferme, région). Il apparaît **après** la conséquence, jamais avant le choix — sinon il donne la réponse.

---

## 6. Formats de données

### Scénario

```json
{
  "id": "ovin-lait--fauche--001",
  "filiere": "ovin-lait",
  "moment": "fauche",
  "titre": "",
  "contexte": "",
  "choix": [
    {
      "id": "a",
      "texte": "",
      "effets": { "tresorerie": 0, "capital": 0, "temps": 0 },
      "consequence": ""
    }
  ],
  "mot_de_l_agri": "",
  "auteur": { "prenom": "", "ferme": "", "region": "" },
  "date_ajout": "",
  "vecu": true
}
```

- `effets` : valeurs relatives, appliquées avant les modificateurs d'aléa.
- `vecu` : distingue une situation réellement arrivée d'une situation plausible construite. Cette distinction doit être visible pour le joueur.

### Aléa

```json
{
  "id": "",
  "filiere": "ovin-lait",
  "moments": [],
  "probabilite": 0.0,
  "titre": "",
  "recit": "",
  "modificateurs": { "tresorerie": 0, "capital": 0, "temps": 0 },
  "modificateurs_par_choix": {}
}
```

`modificateurs_par_choix` permet qu'un aléa frappe plus durement un choix qu'un autre — c'est ce qui rend une décision prudente parfois perdante.

### Validation

Un script de validation doit vérifier que tout fichier de données est bien formé **avant** chargement, et afficher une erreur lisible par un non-programmeur (« il manque le texte du choix B dans le scénario X »).

---

## 7. Lots de travail

Un lot = une session Claude Code. **Ne pas passer au suivant tant que le précédent n'est pas jouable et validé.**

### Lot 0 — Squelette
PWA vide, arborescence complète, manifest, service worker, hébergement en place. Rien de jouable.
*Fini quand* : la page s'ouvre sur téléphone, s'installe, et se rouvre en mode avion.

### Lot 1 — Moteur
Enchaînement des tours, trois jauges, écran de décision, écran de conséquence. Avec **3 scénarios factices** (« choix A / choix B », chiffres arbitraires) uniquement pour tester la mécanique.
*Fini quand* : on peut jouer une campagne entière de bout en bout, même avec du contenu absurde.
**Ne pas sauter ce lot pour aller au contenu. Si la mécanique est fausse, tout le contenu est à refaire.**

### Lot 2 — Données et bilan
Chargement des JSON, validation des fichiers, tirage des aléas, écran de bilan de fin de campagne.
*Fini quand* : ajouter un scénario dans un dossier suffit à le faire apparaître dans le jeu.

### Lot 3 — Éditeur de scénarios
Page dédiée où l'agriculteur saisit une situation dans un formulaire et exporte le JSON.
**À faire tôt.** Sans lui, l'auteur écrira son contenu à la main en JSON, s'épuisera et arrêtera.
*Fini quand* : Adrien saisit un scénario complet depuis son téléphone sans jamais voir d'accolade.

### Lot 4 — Contenu ovin lait
Écriture du vrai corpus par Adrien. Pas une tâche de développement.
*Fini quand* : une campagne complète est jouable avec uniquement des situations vécues.

### Lot 5 — Questions des joueurs
Bouton « poser la question à l'agriculteur » présent à chaque tour. En V1, la question est stockée en local et exportable. Le format doit être prêt pour un envoi serveur ultérieur.

---

## 8. Le direct, plus tard

« Répondre en direct aux joueurs » exige un serveur : comptes, messages, notifications. C'est incompatible avec la V1 hors-ligne, et c'est assumé.

Deux conséquences :

1. Le bouton existe dès la V1, mais stocke en local. On branchera un serveur en V2 sans rien casser.
2. « En direct » devient **asynchrone** : le joueur pose sa question quand il bloque, l'agriculteur répond quand il rentre de la traite. Plus tenable pour un éleveur, et ça n'exige pas que quelqu'un soit connecté.

Les « situations vécues », elles, sont pleinement compatibles avec la V1 : ce sont des données, pas une fonctionnalité réseau.

---

## 9. Ce que ce plan ne fournit pas

**Aucun chiffre agronomique ou économique.** Ni prix du lait, ni rendement, ni coût de concentré, ni poids de carcasse, ni durée de cycle.

Ces valeurs viennent d'Adrien ou de sources qu'il valide lui-même. La crédibilité entière du projet repose dessus : un jeu écrit par un agriculteur qui contiendrait des chiffres inventés par une IA n'aurait plus aucune raison d'exister.

Claude Code doit, partout où une valeur agricole est attendue, laisser un champ vide et le signaler — jamais combler le trou par une estimation.

---

## 10. Restant à trancher

- **Public visé** : grand public adulte ? scolaires ? Détermine le ton et la longueur des textes.
- **Nom du projet.**
- **Ouverture aux autres agriculteurs** : dès la V1 ou après ? Détermine s'il faut une procédure de contribution et une relecture.
- **Licence** du code et du contenu — les deux ne sont pas forcément la même.
- **Liste et ordre définitifs** des moments de la campagne ovine.

Aucun de ces points ne bloque le Lot 0 ni le Lot 1.

---

## Journal des lots

### Lot 0 — fait

Squelette PWA créé dans un dépôt dédié (`jeu-gestion-agricole`), distinct de `guidage-champs` (déjà occupé par l'app de guidage GPS de l'exploitation). Contenu : `index.html` (page vide, aucune logique de jeu), `manifest.json`, `sw.js` (cache hors-ligne, stratégie cache-first pour garantir la jouabilité en mode avion), icônes placeholder, et l'arborescence complète (`moteur/`, `ui/`, `donnees/filieres`, `donnees/scenarios/ovin-lait`, `donnees/aleas`, `editeur/`) avec des `.gitkeep` en attendant leur contenu aux lots suivants.

Hébergement GitHub Pages : à activer manuellement dans Settings → Pages du dépôt (source : branche par défaut, dossier racine `/`) — non automatisable depuis cette session.

**Validé sur téléphone par Adrien** : page accessible en ligne, installable, se rouvre correctement en mode avion.

### Lot 1 — fait

Moteur de jeu : `moteur/partie.js` (enchaînement des tours, application des choix) et `moteur/jauges.js` (application des effets avec bornage — la trésorerie n'est jamais bornée, elle peut passer en négatif comme prévu au §4). Côté UI : `ui/ecran-decision.js`, `ui/ecran-consequence.js`, et `ui/app.js` qui orchestre le tout (chargement des JSON par `fetch`, affichage des jauges, enchaînement).

Aucun chiffre agricole n'a été inventé : les 3 scénarios de test vivent dans `donnees/scenarios/test/` (et non dans `donnees/scenarios/ovin-lait/`, réservé aux vraies situations du Lot 4), avec `vecu: false` et un bandeau « scénario factice » visible côté joueur. La filière `test` (`donnees/filieres/test.json`) sert uniquement à faire tourner la mécanique — chiffres arbitraires assumés, sans rapport avec l'ovin lait réel.

Volontairement hors scope de ce lot, conformément au découpage du §7 : pas de tirage d'aléas (`moteur/aleas.js` reste à écrire), pas de vrai écran de bilan (`moteur/bilan.js` reste à écrire) — juste un état de fin de campagne minimal listant les jauges finales. Les deux arrivent au Lot 2, avec la validation des fichiers JSON.

Testé de bout en bout avec Playwright (headless Chromium) : campagne complète sur 3 tours (dont un à 3 choix), jauges qui évoluent et se bornent correctement, rejouabilité, et fonctionnement hors-ligne confirmé après mise à jour du service worker (`CACHE_NAME` passé en `v2` pour invalider l'ancien cache du Lot 0).

*Fini quand* : on peut jouer une campagne de test entière de bout en bout — validé.

### Lot 2 — fait

Chargement des JSON (`ui/app.js`), validation lisible (`moteur/validation.js` — messages du type « il manque le texte du choix b dans le scénario X », testé en corrompant volontairement un fichier puis en vérifiant l'écran d'erreur), tirage d'aléas (`moteur/aleas.js`), et bilan de fin de campagne (`moteur/bilan.js` + `ui/ecran-bilan.js`).

Changements de structure par rapport au Lot 1 :
- La filière (`donnees/filieres/test.json`) ne référence plus des fichiers de scénario précis, mais une liste ordonnée de **moments**. À chaque tour, le jeu tire un scénario au hasard parmi ceux du corpus qui correspondent au moment (« un scénario tiré du corpus », §5) — testé avec 2 scénarios candidats sur le moment `test-1`.
- Les aléas (`donnees/aleas/test.json`) sont tirés **après** le choix du joueur, jamais avant — conforme à l'ordre du §5, et ça évite que le joueur puisse « jouer avec » l'aléa. `modificateurs_par_choix` permet à un aléa de frapper plus durement un choix précis ; le scénario de test le démontre volontairement sur le choix perçu comme prudent, en écho à « une bonne décision peut mal finir » (§1) — même si les chiffres restent factices.
- Le bilan affiche les jauges initiales → finales, une synthèse narrative, et l'historique des tours. La synthèse est calculée en proportion des bornes de chaque jauge (pas de seuil agricole inventé) : c'est un choix pour rester valable telle quelle une fois les vraies bornes ovin lait fournies par Adrien.

**Limite assumée sur le critère « ajouter un scénario dans un dossier suffit »** : sans serveur ni étape de build, une page statique ne peut pas lister le contenu d'un dossier. Chaque filière a donc un `donnees/scenarios/<filiere>/index.json` qui énumère les fichiers du corpus. Ajouter un scénario, c'est donc déposer le fichier **et** ajouter son nom dans cet index — jamais toucher au code. Testé concrètement : ajout de `test-005.json` (moment `test-2`) + une ligne dans `index.json`, sans redémarrer ni modifier quoi que ce soit d'autre, et il apparaît dans le tirage dès la partie suivante.

Testé en Playwright (headless) : plusieurs campagnes de suite pour vérifier le tirage aléatoire du corpus et des aléas, bilan affiché à chaque fin de campagne, ajout de contenu à chaud vérifié, gestion d'erreur de données vérifiée, et fonctionnement hors-ligne toujours confirmé après mise à jour du service worker (`CACHE_NAME` passé en `v3`).

### Lot 3 — fait

Éditeur de scénarios (`editeur/index.html` + `editeur/editeur.js`) : un formulaire — filière (préremplie à `ovin-lait`), moment (avec suggestions des moments cités au §5, encore non tranchés), titre, contexte, case « vécu », 2 à 4 choix (texte, trois effets chiffrés, conséquence), mot de l'agri, signature. L'identifiant du scénario est généré automatiquement (jamais saisi), et la date d'ajout aussi.

Réutilise `moteur/validation.js` du Lot 2 tel quel pour valider avant export — mêmes messages d'erreur lisibles que dans le jeu, testé en soumettant volontairement un choix sans texte. Les champs statiques obligatoires sont en plus bloqués par la validation native du navigateur (`required`).

Export en fichier `.json` téléchargeable, nommé d'après l'identifiant généré. Un message de confirmation rappelle explicitement les deux étapes manuelles restantes (déposer le fichier dans `donnees/scenarios/<filiere>/`, ajouter son nom dans `index.json`) — Claude Code ne peut pas automatiser ça sans serveur ni accès au dépôt depuis le téléphone, donc c'est resté une instruction claire plutôt qu'une fonctionnalité à moitié faite.

Brouillon sauvegardé automatiquement dans `localStorage` à chaque frappe, restauré au rechargement avec un bandeau « brouillon retrouvé » — pour ne pas perdre un scénario à moitié écrit si l'onglet se ferme sur un téléphone.

Testé en Playwright, viewport téléphone (390×844) : aucune accolade visible à l'écran avant export (vérifié sur le texte affiché), saisie complète → export → fichier `.json` valide avec les bonnes clés, confirmation affichée, formulaire réinitialisé ; validation d'un choix incomplet → message lisible ; brouillon qui survit à un rechargement de page ; page également fonctionnelle hors-ligne (`CACHE_NAME` passé en `v4`).

*Fini quand* : Adrien saisit un scénario complet depuis son téléphone sans jamais voir d'accolade — à confirmer par vous sur votre téléphone, mais validé côté test automatisé.
