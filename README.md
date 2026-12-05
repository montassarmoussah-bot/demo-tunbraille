# Démo Hub STEM4ALL et kit SignoBot

Démo interactive pour apprendre l’Arduino et la robotique, en arabe et en français.

UX/UI – msign

**Voir la démo :** https://montassarmoussah-bot.github.io/demo-tunbraille/

## Autres pages

- **SignoBoard**, la carte de modules du kit SignoBot (15 modules, barrette à lettres-codes en braille, compatible Arduino et ESP32) : https://montassarmoussah-bot.github.io/demo-tunbraille/signoboard/
- **Scénario du Hub STEM4ALL** : profils, scénarios d’usage, maquettes UX/UI, cahier des charges et recette : https://montassarmoussah-bot.github.io/demo-tunbraille/scenario/

## Ce que contient la démo

- **Parcours par niveaux** sur une maquette 3D animée :
  1. Feu tricolore (LED, buzzer, bouton)
  2. Radar de recul (capteur à ultrasons HC-SR04)
  3. Barrière automatique (servomoteur SG90)
- **Programmation par blocs** (Blockly) et **code Arduino** généré, copiable dans l’IDE.
- **Simulation** : la ligne de code en cours, les messages de la carte et les signaux des broches.
- **Vérifier et envoyer à la carte** : contrôle du programme puis envoi USB / UART (simulé dans cette démo).
- **Quiz** par niveau, suivi de la progression et vue Éducateur (données d’exemple).
- **Accessibilité** : profils rapides (Vision, Lecture, Calme), taille du texte, contraste élevé, police lisible, lecture vocale, navigation au clavier.

## Technique

Chaque page est un seul fichier HTML, sans étape de compilation : `index.html` (démo), `signoboard/index.html` et `scenario/index.html`. La démo charge Three.js 0.128 et Blockly 10.4.3 depuis un CDN.
