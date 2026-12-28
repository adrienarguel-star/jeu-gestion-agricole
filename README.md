# Éveil du pied

Minuteur guidé à la voix, à faire pieds nus avant une séance (≈ 8 min avant un trot, ≈ 10 min les jours de renforcement) :
respiration, Cha Cha pieds, flexion-extension, inversion-éversion, orteils, équilibre, marche croisée, quatre pattes ; version longue avec planches.

Appli web installable (PWA), sans serveur ni étape de build. Fonctionne hors ligne une fois ouverte avec du réseau.
Voix de synthèse : Kokoro, voix « ff_siwis ».

- `eveil/` : l'appli (page, sons, icônes, fonctionnement hors ligne)
- `index.html` : renvoie vers `eveil/`
- `sw.js` : efface la copie hors ligne de l'ancien contenu du dépôt
- `eveil-du-pied/` : ancienne adresse de l'appli, renvoie vers `eveil/`
