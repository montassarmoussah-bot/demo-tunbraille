# Démo TunBraille

Démo interactive de TunBra pour apprendre l’Arduino et la robotique, en arabe et en français.

**Voir la démo :** https://montassarmoussah-bot.github.io/demo-tunbraille/

## Ce que contient la démo

- **Parcours par niveaux** sur une maquette 3D animée :
  1. Feu tricolore (LED, buzzer, bouton)
  2. Radar de recul (capteur à ultrasons HC-SR04)
  3. Barrière automatique (servomoteur SG90)
- **Kit SignoBot** en 3D : support imprimé avec étiquettes braille et repères en relief, carte compatible Arduino Uno, vue éclatée et firmware d’autotest.
- **Programmation par blocs** (Blockly) et **code Arduino** généré, copiable dans l’IDE.
- **Simulation** : la ligne de code en cours, les messages de la carte et les signaux des broches.
- **Vérifier et envoyer au kit** : contrôle du programme puis envoi USB / UART (simulé dans cette démo).
- **Quiz** par niveau, suivi de la progression et vue Éducateur (données d’exemple).
- **Accessibilité** : profils rapides (Vision, Lecture, Calme), taille du texte, contraste élevé, police lisible, lecture vocale, navigation au clavier.

## Technique

Un seul fichier `index.html`, sans étape de compilation. Bibliothèques chargées depuis un CDN : Three.js 0.128 et Blockly 10.4.3.
