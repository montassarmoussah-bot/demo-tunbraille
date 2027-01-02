# Hub numérique STEM4ALL

**Branche `hub-web` · la plateforme web du projet STEM4ALL**

by TunBraille · Project STEM4ALL

Le Hub est une plateforme web, accompagnée d’une application PC qui marche sans internet. Les jeunes y apprennent la robotique, l’électronique et la programmation pas à pas, puis envoient leur programme sur le kit SignoBot. Les éducateurs y suivent leurs classes, et l’équipe du projet y gère les contenus et les kits.

## Démo et documents

| Quoi | Lien |
|---|---|
| **Le Hub des écoles**, avec de vrais comptes | https://hub-stem4all.tunbraille.workers.dev/ |
| Le Hub à essayer, sans compte : Fondamentaux, SignoBot, atelier libre | https://montassarmoussah-bot.github.io/demo-tunbraille/ |
| SignoBot dans le Hub | https://montassarmoussah-bot.github.io/demo-tunbraille/#signobot |
| Scénario : profils, maquettes UX/UI, cahier des charges, recette | https://montassarmoussah-bot.github.io/demo-tunbraille/scenario/ |
| Documentation PDF | [docs/Hub-STEM4ALL-Documentation.pdf](docs/Hub-STEM4ALL-Documentation.pdf) |

Le Hub tient dans une seule page (`index.html`) et un seul code (`assets/`). Il a trois parties et quatre espaces (élève, prof, école, administration), avec le même atelier 3D, les mêmes onglets et le même design partout.

**1. Fondamentaux : 95 activités en 5 modules.** Elles partent des livrables du projet (L2 pour les quatre premiers modules, L3 pour le rover). Le module Arduino en compte 15 de plus, écrites pour le Hub.

| Module | Activités | Contenu |
|---|---|---|
| Électronique de base | 20 | courant, résistance, LED, condensateur, transistor, 555, portes logiques |
| Programmer avec Arduino | 30 | six parties de cinq : carte et plaque, lumière, boutons et sons, moteurs, capteurs, temps et projets |
| Objets connectés avec ESP32 | 19 | Wi-Fi, Bluetooth, écran OLED, radar, serrure, suiveur solaire |
| Laboratoire robotique | 11 | huit cartes, liaisons entre cartes, robot à deux roues |
| Rover NOQTA | 15 | 6 activités pour construire le rover, 9 missions pour le conduire |

Chaque activité se fait dans l’atelier 3D, en quatre onglets : Comprendre, Câbler (ou Monter), Calculer ou Programmer, Quiz.

**83 activités se montent sur une vraie plaque d’essai** : toute l’Électronique, Arduino, l’ESP32, la Robotique et les trois dernières de SignoBot. La plaque de 400 trous, les pièces et les huit cartes (Uno, Nano, Mega, ESP32, NodeMCU, Blue Pill, Pico, Raspberry Pi) sont dessinées à l’échelle. L’ESP32, trop large pour une plaque, est à cheval sur deux plaques collées.

- L’élève pose chaque pièce et chaque fil lui-même. Le Hub le guide trou par trou, par écrit et à voix haute, et explique chaque erreur : LED à l’envers, mauvais côté du sillon, court-circuit. « Monter pour moi » fait le reste.
- Tout se fait aussi au clavier, avec des listes de rangées et de colonnes.
- Chaque activité donne la liste du matériel, le tableau des branchements, le schéma électrique, le programme expliqué ligne par ligne et deux défis.
- Cinq activités Arduino apprennent les bases : les pièces de la carte, ses broches, les tensions au multimètre, l’envoi d’un programme avec ses erreurs courantes, et les trous reliés de la plaque. L’ESP32 s’explore de la même façon, pièce par pièce et broche par broche.
- Nouvelles pièces simulées : horloge RTC, écran LCD, joystick, détecteur de mouvement, télécommande infrarouge, badge RFID, puce 74HC595, relais avec sa lampe.

- Le circuit est **calculé à partir des fils branchés** : un clic sur un fil le débranche, et le montage réagit.
- L’atelier montre d’abord le résultat attendu, puis le jeune écrit **son propre programme**, qui s’exécute pour de vrai dans la page. Les erreurs sont expliquées en arabe et en français.
- Il programme **avec des blocs, en code Arduino, ou avec les deux côte à côte**. Les blocs deviennent du code, et le code redevient des blocs. Toucher un bloc suffit pour l’ajouter.
- Trois départs : **vierge**, **à compléter** (tout est prêt sauf la boucle) ou **code prêt**. La correction s’ouvre à côté, en blocs ou en code.
- Le programme s’enregistre dans le navigateur, se télécharge en `.ino` pour l’IDE Arduino et se partage par un lien.
- Le **rover NOQTA**, piloté par un Arduino Uno, se monte pièce par pièce, se câble broche par broche, puis roule dans une arène : ses moteurs, son capteur et ses chocs sont simulés, et un fil débranché change vraiment sa conduite.
- La partie **Composants** a une fiche complète pour chacune des 71 pièces : la pièce en 3D, le nom de ses pattes, le cours scientifique avec un schéma à régler, le branchement, l’erreur à éviter, une description au toucher, un quiz et les sources. Trois outils aident à lire les couleurs d’une résistance, à choisir la résistance d’une LED et à comprendre un transistor.
- Le projet robot (rover NOQTA) a sa propre carte sur l’accueil et à la fin de la page SignoBot.

**2. SignoBot : 18 activités** (`#signobot`). Les 15 premières se font sur la SignoBoard, une par module de A à O. Chaque fil va d’une broche Arduino à une lettre de la barrette de 44 broches, par exemple D2 → C · R. Les 3 dernières (feu, radar, barrière) se câblent avec des composants séparés, sur une plaque d’essai. Les activités SignoBot ont les mêmes onglets, les mêmes blocs et le même simulateur que les Fondamentaux. L’ancienne adresse `signobot/` et les anciens liens (`#sb-3`, `#feu`…) mènent à la bonne activité du Hub.

**3. Atelier libre** (`#atelier`) : le jeune invente ses projets. Il choisit parmi 12 composants, qui se placent et se câblent tout seuls sur une plaque d’essai à côté de l’Arduino Uno, ou reprend le montage d’une activité, puis il programme et teste. Le projet a aussi son montage guidé, sa liste de matériel et son schéma électrique.

**Quatre espaces, avec connexion.**

| Espace | Comment on entre | Ce qu’on y fait |
|---|---|---|
| Élève | deux numéros : celui de la classe, écrit au tableau, et son ID, donné par le prof. L’ID ne change pas | reprend où il s’est arrêté, sur tout appareil |
| Prof | e-mail et mot de passe | crée sa classe, donne les ID (liste ou cartes à imprimer), ouvre les activités, suit la classe en direct |
| École | e-mail et mot de passe | invite les profs, voit toutes ses classes, déplace un élève, remplace un prof |
| Administration | e-mail et mot de passe | crée les écoles, montre, cache ou corrige une activité, voit seulement des nombres et l’état de la base de données |

> Sur GitHub Pages, les quatre espaces marchent en mode essai, avec une école inventée gardée dans le navigateur. Pour de vrais comptes, voir « Utiliser le Hub » plus bas.

**Classe sans compte** (`#educateur`) : l’éducateur choisit le départ des activités, les vues permises (blocs, code ou les deux) et l’ouverture de la correction : visible, après un essai, ou fermée. Une correction fermée s’ouvre avec un code à 4 chiffres, différent pour chaque activité. Un lien donne ces réglages à toute la classe.

> Sans compte, ces réglages restent dans le navigateur ou voyagent dans le lien. Ils organisent la classe, mais ne protègent pas les corrections contre un jeune qui fouille dans les fichiers du site.

## Utiliser le Hub

Trois façons, toutes gratuites :

| Façon | Comment | Comptes |
|---|---|---|
| Essayer | ouvrir https://montassarmoussah-bot.github.io/demo-tunbraille/ | une école inventée |
| En ligne, pour toutes les écoles | ouvrir https://hub-stem4all.tunbraille.workers.dev/ ; pour en installer un autre, un compte gratuit Cloudflare et `serveur/Mettre-en-ligne.cmd` | de vrais comptes, avec une base SQLite chez Cloudflare |
| Sur un PC du club, même sans internet | double-cliquer sur `serveur/Demarrer-le-Hub.cmd` | de vrais comptes, avec une base SQLite sur le PC |

Le mode d’emploi complet est dans [serveur/LISEZMOI.md](serveur/LISEZMOI.md).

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

**L’espace éducateur.** Classes, codes de connexion et QR à imprimer, progression en direct, alerte quand un jeune bloque, fiches en gros caractères, mode projection.

**L’administration.** Ajout d’activités sans développeur, en arabe et en français, suivi des 20 kits, statistiques anonymes par école, activité, sexe et tranche d’âge.

## Accessibilité

- Objectif WCAG 2.1 niveau AA, en arabe comme en français.
- Lecteurs d’écran NVDA et TalkBack, utilisation complète au clavier ou avec un contacteur.
- Profils vision, lecture, calme, audition (sous-titres et signaux visuels) et contacteur.
- Arabe par défaut, de droite à gauche, et français.
- Connexion des jeunes sans mot de passe : le numéro de la classe, puis leur ID. Le QR de leur carte remplace les deux. Le prof peut demander en plus 3 images secrètes.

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
| `assets/data/carte.js` | les cartes Uno et ESP32 : pièces, broches, limites |
| `assets/data/pieces-1.js` à `pieces-4.js`, `assets/js/figures-1.js` à `figures-3.js` | fiches des composants : cours, quiz, sources et figures à régler |
| `assets/js/sim.js` | calcul du circuit et comportement des composants |
| `assets/js/plaque.js` | la plaque d’essai : trous reliés, étapes du montage, explication des erreurs |
| `assets/js/montage.js` | montage guidé, noms dans la scène, découverte des cartes et de la plaque |
| `assets/js/carte3d.js`, `montage3d.js`, `montage-cartes.js`, `montage-pieces.js`, `montage-modules.js` | cartes, plaque, fils et pièces à l’échelle |
| `assets/js/arduino.js` | interpréteur des programmes Arduino |
| `assets/js/blocs.js`, `blocs-ui.js` | catalogue des blocs, blocs → code et code → blocs ; éditeur Blockly |
| `assets/js/prog.js` | onglet Programmer (départs, correction, partage) et réglages de classe sans compte |
| `assets/js/noyau.js` | règles des comptes : qui a le droit de faire quoi, codes, blocages |
| `assets/js/compte.js`, `essai.js` | connexion, sauvegarde du travail et suivi en direct ; école inventée quand il n’y a pas de serveur |
| `assets/js/espaces.js`, `cartes.js`, `assets/espaces.css` | pages des quatre espaces ; QR et cartes à imprimer |
| `serveur/` | les comptes et leur base SQLite : sur un PC (`serveur.js`, Node 24) ou en ligne (`nuage.mjs`, Cloudflare) |
| `wrangler.jsonc`, `.assetsignore`, `_headers` | réglages de la mise en ligne chez Cloudflare |
| `outils/test-comptes.js` | vérifie les règles, les droits de chaque rôle, et les deux serveurs : `node outils/test-comptes.js` |
| `assets/js/libre.js` | atelier libre : projets, composants, placement et câblage automatiques sur la plaque |
| `assets/js/parts3d.js`, `signoboard3d.js`, `stage.js` | composants, SignoBoard et établi en 3D |
| `assets/js/rover.js`, `rover3d.js`, `rover-ui.js` | rover : déplacement et capteur, modèle 3D et arène, interface |
| `assets/js/app.js`, `assets/hub.css` | pages, accessibilité, design commun |
| `assets/img/activites/`, `assets/img/pieces/` | images des 83 activités sur plaque et des composants, dessinées avec les pièces 3D du Hub |
| `outils/test.js` | vérifie les 113 activités (95 + 18 SignoBot) et les 71 fiches, les refait avec le code sorti des blocs, et teste l’atelier libre et les 83 montages sur plaque : `node outils/test.js` |

## Sources des montages

La présentation sur plaque d’essai s’inspire du site [Learn Arduino](https://learn-arduino-red.vercel.app/ar) de Dilum Sanjaya. Les dessins 3D, les textes et le code du Hub sont faits par TunBraille. Les mesures des cartes viennent des notices de leurs fabricants : Arduino (Uno R3, A000066), Espressif (ESP32-WROOM-32), Raspberry Pi (Pico). Chaque fiche de composant cite ses sources.

## Où en est le projet

- **Démo en ligne** : carte 3D animée, blocs, code Arduino, simulation, envoi simulé à la carte, quiz, progression, quatre espaces en mode essai, outils d’accessibilité.
- **Dossier pour les prestataires** : 7 profils, 7 scénarios d’usage, 11 écrans maquettés, 61 exigences, architecture cible, charte UI, répartition des rôles, jalons et 10 tests de recette.

## Contenu de cette branche

```
index.html, assets/                le Hub : Fondamentaux, SignoBot, atelier libre, quatre espaces
serveur/, wrangler.jsonc           comptes et base de données, sur un PC ou en ligne
signobot/index.html                renvoi des anciens liens vers le Hub
outils/                            tests et génération des fiches
scenario/index.html                scénario, maquettes UX/UI et cahier des charges
docs/Hub-STEM4ALL-Documentation.pdf
```

## Lien avec le kit SignoBot

Le Hub programme le kit SignoBot. Le kit a sa propre branche : [`signobot`](https://github.com/montassarmoussah-bot/demo-tunbraille/tree/signobot).

Les démonstrations sont des prototypes : l’envoi à la carte y est simulé, et les prénoms et chiffres des maquettes sont des exemples.
