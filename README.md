# Hub numérique STEM4ALL

**Branche `hub-web` · la plateforme web du projet STEM4ALL**

UX/UI – msign

Le Hub est une plateforme web, accompagnée d’une application PC qui marche sans internet. Les jeunes y apprennent la robotique, l’électronique et la programmation pas à pas, puis envoient leur programme sur le kit SignoBot. Les éducateurs y suivent leurs classes, et l’équipe du projet y gère les contenus et les kits.

## Démo et documents

| Quoi | Lien |
|---|---|
| Démo du Hub (Arduino Lab) | https://montassarmoussah-bot.github.io/demo-tunbraille/ |
| Scénario : profils, maquettes UX/UI, cahier des charges, recette | https://montassarmoussah-bot.github.io/demo-tunbraille/scenario/ |
| Documentation PDF | [docs/Hub-STEM4ALL-Documentation.pdf](docs/Hub-STEM4ALL-Documentation.pdf) |

La démo (`index.html`) s’ouvre sur la **SignoBoard** du kit SignoBot : 15 activités, de la LED qui clignote au robot qui évite les obstacles. La carte est en 3D avec ses 15 modules (lettres A à O) et sa barrette de contrôle de 44 broches. Chaque fil va d’une broche Arduino à un code de la barrette, par exemple `D2 → C · R`. La simulation suit le code ligne par ligne : LED, 7 segments, écran OLED, son, capteur de distance, moteurs et servo. Les 3 niveaux sur breadboard restent accessibles avec le bouton « Breadboard · 3 niveaux ».

## Pour qui

- Les jeunes des clubs STEM, dont des jeunes aveugles, sourds ou à mobilité réduite.
- Les 20 éducateurs qui les accompagnent.
- L’équipe du projet, pour les contenus, les kits et les statistiques.

## Ce que fait la plateforme

**Le parcours du jeune.** Chaque activité suit cinq étapes :

1. **Comprendre** : la leçon, lue à voix haute, avec une vidéo en langue des signes et la carte en 3D.
2. **Câbler** : les fils un par un, par lettre-code, lus à voix haute.
3. **Programmer** : par blocs, en arabe ou en français, ou directement en code Arduino.
4. **Tester** : une simulation montre les LED, le son, les moteurs et les capteurs, avec la ligne de code en cours.
5. **Envoyer et valider** : le programme part sur la carte par USB, puis un quiz et un badge.

**L’espace éducateur.** Classes, codes de connexion et QR à imprimer, progression en direct, alerte quand un jeune bloque, fiches en gros caractères et en braille, mode projection.

**L’administration.** Ajout d’activités sans développeur, en arabe et en français, suivi des 20 kits, statistiques anonymes par club, activité, sexe et tranche d’âge.

## Accessibilité

- Objectif WCAG 2.1 niveau AA, en arabe comme en français.
- Lecteurs d’écran NVDA et TalkBack, utilisation complète au clavier ou avec un contacteur.
- Profils vision, lecture, calme et langue des signes.
- Arabe par défaut, de droite à gauche, et français.
- Connexion des jeunes sans mot de passe : code de la classe, prénom, puis 3 images secrètes.

## Technique

**Cible** (détaillée dans le scénario) :

- Hub web dans Chrome ou Edge, qui envoie les programmes à la carte par Web Serial.
- Application PC Windows (Tauri) qui marche hors-ligne, avec le compilateur Arduino embarqué.
- Synchronisation de la progression au retour du réseau.
- Pensé pour les PC modestes des clubs : Windows 10, 4 Go de mémoire.

**Prototype de cette branche** : chaque page est un seul fichier HTML, sans étape de compilation. La démo charge Three.js 0.128 (3D) et Blockly 10.4.3 (blocs) depuis un CDN.

## Où en est le projet

- **Démo en ligne** : carte 3D animée, blocs, code Arduino, simulation, envoi simulé à la carte, quiz, progression, vue éducateur, outils d’accessibilité.
- **Dossier pour les prestataires** : 6 profils, 6 scénarios d’usage, 10 écrans maquettés, 56 exigences, architecture cible, charte UI, répartition des rôles, jalons et 8 tests de recette.

## Contenu de cette branche

```
index.html                         démo du Hub (Arduino Lab)
scenario/index.html                scénario, maquettes UX/UI et cahier des charges
docs/Hub-STEM4ALL-Documentation.pdf
```

## Lien avec le kit SignoBot

Le Hub programme le kit SignoBot. Le kit a sa propre branche : [`signobot`](https://github.com/montassarmoussah-bot/demo-tunbraille/tree/signobot).

Les démonstrations sont des prototypes : l’envoi à la carte y est simulé, et les prénoms et chiffres des maquettes sont des exemples.
