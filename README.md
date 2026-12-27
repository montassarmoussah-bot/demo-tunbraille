# Hub numérique STEM4ALL

**Branche `hub-web` · la plateforme web du projet STEM4ALL**

by TunBraille · Project STEM4ALL

Le Hub est une plateforme web, accompagnée d’une application PC qui marche sans internet. Les jeunes y apprennent la robotique, l’électronique et la programmation pas à pas, puis envoient leur programme sur le kit SignoBot. Les éducateurs y suivent leurs classes, et l’équipe du projet y gère les contenus et les kits.

## Démo et documents

| Quoi | Lien |
|---|---|
| Le Hub : Fondamentaux, SignoBot, atelier libre | https://montassarmoussah-bot.github.io/demo-tunbraille/ |
| SignoBot dans le Hub | https://montassarmoussah-bot.github.io/demo-tunbraille/#signobot |
| Scénario : profils, maquettes UX/UI, cahier des charges, recette | https://montassarmoussah-bot.github.io/demo-tunbraille/scenario/ |
| Documentation PDF | [docs/Hub-STEM4ALL-Documentation.pdf](docs/Hub-STEM4ALL-Documentation.pdf) |

Le Hub tient dans une seule page (`index.html`) et un seul code (`assets/`). Il a trois parties et un espace pour l’éducateur, avec le même atelier 3D, les mêmes onglets et le même design partout.

**1. Fondamentaux : 80 activités en 5 modules**, d’après les livrables du projet (L2 pour les quatre premiers, L3 pour le rover).

| Module | Activités | Contenu |
|---|---|---|
| Électronique de base | 20 | courant, résistance, LED, condensateur, transistor, 555, portes logiques |
| Programmer avec Arduino | 15 | quatre parties : premiers programmes, doser la lumière et la vitesse, mesurer et bouger, projets |
| Objets connectés avec ESP32 | 19 | Wi-Fi, Bluetooth, écran OLED, radar, serrure, suiveur solaire |
| Laboratoire robotique | 11 | huit cartes, liaisons entre cartes, robot à deux roues |
| Rover NOQTA | 15 | 6 activités pour construire le rover, 9 missions pour le conduire |

Chaque activité se fait dans l’atelier 3D, en quatre onglets : Comprendre, Câbler, Calculer ou Programmer, Quiz.

- Le circuit est **calculé à partir des fils branchés** : un clic sur un fil le débranche, et le montage réagit.
- L’atelier montre d’abord le résultat attendu, puis le jeune écrit **son propre programme**, qui s’exécute pour de vrai dans la page. Les erreurs sont expliquées en arabe et en français.
- Il programme **avec des blocs, en code Arduino, ou avec les deux côte à côte**. Les blocs deviennent du code, et le code redevient des blocs. Toucher un bloc suffit pour l’ajouter.
- Trois départs : **vierge**, **à compléter** (tout est prêt sauf la boucle) ou **code prêt**. La correction s’ouvre à côté, en blocs ou en code.
- Le programme s’enregistre dans le navigateur, se télécharge en `.ino` pour l’IDE Arduino et se partage par un lien.
- Le **rover NOQTA**, piloté par un Arduino Uno, se monte pièce par pièce, se câble broche par broche, puis roule dans une arène : ses moteurs, son capteur et ses chocs sont simulés, et un fil débranché change vraiment sa conduite.
- La partie **Composants** a une fiche complète pour chacune des 62 pièces : la pièce en 3D, le nom de ses pattes, le cours scientifique avec un schéma à régler, le branchement, l’erreur à éviter, une description au toucher, un quiz et les sources. Trois outils aident à lire les couleurs d’une résistance, à choisir la résistance d’une LED et à comprendre un transistor.
- Le projet robot (rover NOQTA) a sa propre carte sur l’accueil et à la fin de la page SignoBot.

**2. SignoBot : 18 activités** (`#signobot`). Les 15 premières se font sur la SignoBoard, une par module de A à O. Chaque fil va d’une broche Arduino à une lettre de la barrette de 44 broches, par exemple D2 → C · R. Les 3 dernières (feu, radar, barrière) se câblent avec des composants séparés. Les activités SignoBot ont les mêmes onglets, les mêmes blocs et le même simulateur que les Fondamentaux. L’ancienne adresse `signobot/` et les anciens liens (`#sb-3`, `#feu`…) mènent à la bonne activité du Hub.

**3. Atelier libre** (`#atelier`) : le jeune invente ses projets. Il choisit parmi 12 composants, qui se câblent tout seuls sur l’Arduino Uno, ou reprend le montage d’une activité, puis il programme et teste.

**Espace éducateur** (`#educateur`) : l’éducateur choisit le départ des activités, les vues permises (blocs, code ou les deux) et l’ouverture de la correction : visible, après un essai, ou fermée. Une correction fermée s’ouvre avec un code à 4 chiffres, différent pour chaque activité. Un lien donne ces réglages à toute la classe.

> Le prototype n’a ni comptes ni serveur : ces réglages restent dans le navigateur ou voyagent dans le lien. Ils organisent la classe, mais ne protègent pas les corrections contre un jeune qui fouille dans les fichiers du site. Les comptes et le suivi à distance sont décrits dans le scénario.

## Pour qui

- Les jeunes des clubs STEM, dont des jeunes aveugles, sourds ou à mobilité réduite.
- Les 20 éducateurs qui les accompagnent.
- L’équipe du projet, pour les contenus, les kits et les statistiques.

## Ce que fait la plateforme

**Le parcours du jeune.** Chaque activité suit cinq étapes :

1. **Comprendre** : la leçon, lue à voix haute, avec une courte vidéo sous-titrée et la carte en 3D.
2. **Câbler** : les fils un par un, par lettre-code, lus à voix haute.
3. **Programmer** : par blocs, en arabe ou en français, ou directement en code Arduino.
4. **Tester** : une simulation montre les LED, le son, les moteurs et les capteurs, avec la ligne de code en cours.
5. **Envoyer et valider** : le programme part sur la carte par USB, puis un quiz et un badge.

**L’espace éducateur.** Classes, codes de connexion et QR à imprimer, progression en direct, alerte quand un jeune bloque, fiches en gros caractères et en braille, mode projection.

**L’administration.** Ajout d’activités sans développeur, en arabe et en français, suivi des 20 kits, statistiques anonymes par club, activité, sexe et tranche d’âge.

## Accessibilité

- Objectif WCAG 2.1 niveau AA, en arabe comme en français.
- Lecteurs d’écran NVDA et TalkBack, utilisation complète au clavier ou avec un contacteur.
- Profils vision, lecture, calme, audition (sous-titres et signaux visuels) et contacteur.
- Arabe par défaut, de droite à gauche, et français.
- Connexion des jeunes sans mot de passe : code de la classe, prénom, puis 3 images secrètes.

## Technique

**Cible** (détaillée dans le scénario) :

- Hub web dans Chrome ou Edge, qui envoie les programmes à la carte par Web Serial.
- Application PC Windows (Tauri) qui marche hors-ligne, avec le compilateur Arduino embarqué.
- Synchronisation de la progression au retour du réseau.
- Pensé pour les PC modestes des clubs : Windows 10, 4 Go de mémoire.

**Prototype de cette branche** : HTML, CSS et JavaScript, sans étape de compilation. Three.js 0.128 (3D) et Blockly 10.4.3 (blocs) sont chargés depuis un CDN.

| Fichier | Rôle |
|---|---|
| `assets/data/m1.js` à `m5.js` | les activités : composants, fils, réglages, textes arabes, quiz (`m5.js` contient aussi le français et les programmes du rover) |
| `assets/data/signoboard.js`, `sb.js` | la SignoBoard (modules A à O, barrette) et les 18 activités SignoBot, en arabe et en français avec leurs programmes |
| `assets/data/fiches.js` | textes français et programmes, générés depuis les fiches par `outils/fiches.py` |
| `assets/js/sim.js` | calcul du circuit et comportement des composants |
| `assets/js/arduino.js` | interpréteur des programmes Arduino |
| `assets/js/blocs.js`, `blocs-ui.js` | catalogue des blocs, blocs → code et code → blocs ; éditeur Blockly |
| `assets/js/prog.js` | onglet Programmer (départs, correction, partage) et espace éducateur |
| `assets/js/libre.js` | atelier libre : projets, composants et câblage automatique |
| `assets/js/parts3d.js`, `signoboard3d.js`, `stage.js` | composants, SignoBoard et établi en 3D |
| `assets/js/rover.js`, `rover3d.js`, `rover-ui.js` | rover : déplacement et capteur, modèle 3D et arène, interface |
| `assets/js/app.js`, `assets/hub.css` | pages, accessibilité, design commun |
| `outils/test.js` | vérifie les 98 activités (80 + 18 SignoBot), les refait avec le code sorti des blocs, et teste l’atelier libre : `node outils/test.js` |

## Où en est le projet

- **Démo en ligne** : carte 3D animée, blocs, code Arduino, simulation, envoi simulé à la carte, quiz, progression, vue éducateur, outils d’accessibilité.
- **Dossier pour les prestataires** : 6 profils, 6 scénarios d’usage, 10 écrans maquettés, 56 exigences, architecture cible, charte UI, répartition des rôles, jalons et 8 tests de recette.

## Contenu de cette branche

```
index.html, assets/                le Hub : Fondamentaux, SignoBot, atelier libre, espace éducateur
signobot/index.html                renvoi des anciens liens vers le Hub
outils/                            tests et génération des fiches
scenario/index.html                scénario, maquettes UX/UI et cahier des charges
docs/Hub-STEM4ALL-Documentation.pdf
```

## Lien avec le kit SignoBot

Le Hub programme le kit SignoBot. Le kit a sa propre branche : [`signobot`](https://github.com/montassarmoussah-bot/demo-tunbraille/tree/signobot).

Les démonstrations sont des prototypes : l’envoi à la carte y est simulé, et les prénoms et chiffres des maquettes sont des exemples.
