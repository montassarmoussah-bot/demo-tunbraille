# Projet STEM4ALL · Hub numérique et kit SignoBot

by TunBraille · Project STEM4ALL

Ce dépôt réunit les deux parties du projet. Chacune a sa propre branche, avec ses fichiers et sa description :

| Branche | Projet | Contenu |
|---|---|---|
| [`hub-web`](https://github.com/montassarmoussah-bot/demo-tunbraille/tree/hub-web) | **Hub numérique STEM4ALL**, la plateforme web | Le Hub (Fondamentaux et SignoBot), scénario, maquettes UX/UI, cahier des charges, documentation |
| [`signobot`](https://github.com/montassarmoussah-bot/demo-tunbraille/tree/signobot) | **Kit SignoBot**, la carte SignoBoard | Dessin de la carte, modules, brochage, nomenclature, fabrication, documentation |

La branche `main` rassemble les deux pour la publication en ligne (GitHub Pages).

## Liens publics

| Page | Lien |
|---|---|
| **Le Hub des écoles**, avec de vrais comptes et sa base de données | https://hub-stem4all.tunbraille.workers.dev/ |
| Le Hub à essayer, sans compte : 95 activités Fondamentaux en 3D (électronique, Arduino, ESP32 et robotique sur plaque d’essai, projet robot NOQTA), programmées en blocs ou en code, 71 fiches de composants avec leur cours, atelier libre et SignoBot. Quatre espaces en mode essai : élève (numéro de la classe et ID), prof, école, administration | https://montassarmoussah-bot.github.io/demo-tunbraille/ |
| Atelier SignoBot : la SignoBoard en 3D, 15 activités, et 3 activités sur plaque d’essai | https://montassarmoussah-bot.github.io/demo-tunbraille/signobot/ |
| Scénario du Hub | https://montassarmoussah-bot.github.io/demo-tunbraille/scenario/ |
| Carte SignoBoard | https://montassarmoussah-bot.github.io/demo-tunbraille/signoboard/ |

## Utiliser le Hub

Trois façons, toutes gratuites :

| Façon | Comment | Comptes |
|---|---|---|
| Essayer | ouvrir https://montassarmoussah-bot.github.io/demo-tunbraille/ | une école inventée |
| En ligne, pour toutes les écoles | ouvrir https://hub-stem4all.tunbraille.workers.dev/ ; pour en installer un autre, un compte gratuit Cloudflare et `serveur/Mettre-en-ligne.cmd` | de vrais comptes, avec une base SQLite chez Cloudflare |
| Sur un PC du club, même sans internet | double-cliquer sur `serveur/Demarrer-le-Hub.cmd` | de vrais comptes, avec une base SQLite sur le PC |

Pour tout récupérer : bouton vert « Code », puis « Download ZIP ». Le mode d’emploi complet est dans [serveur/LISEZMOI.md](serveur/LISEZMOI.md).

## Documentation

- [Les deux projets](docs/SignoBot-Hub-STEM4ALL-Documentation.pdf)
- [Hub numérique STEM4ALL](docs/Hub-STEM4ALL-Documentation.pdf)
- [Kit SignoBot](docs/SignoBot-Documentation.pdf)

## En bref

**Hub numérique STEM4ALL.** Une plateforme web, avec une application PC qui marche sans internet. On y apprend la robotique, l’électronique et la programmation pas à pas : leçon lue à voix haute, câblage guidé, blocs ou code Arduino, simulation, envoi à la carte par USB, quiz. Les profs et les écoles y suivent leurs classes. Arabe par défaut et français, accessible au lecteur d’écran, au clavier et au contacteur.

**Kit SignoBot.** Une carte de 15 modules, la SignoBoard, sans microcontrôleur, qu’on relie à l’Arduino ou à l’ESP32 du club. Chaque module a une lettre-code en braille, reprise au-dessus de ses broches : un jeune aveugle peut câbler seul. Plaque tactile imprimée en 3D, retour par la lumière, le son et la vibration, pilote L298N pour faire rouler un robot.

## Organisation des fichiers sur `main`

```
index.html, assets/      le Hub               (vient de hub-web)
signobot/index.html      atelier SignoBot     (vient de hub-web)
outils/                  tests et génération  (vient de hub-web)
serveur/, wrangler.jsonc comptes et base      (vient de hub-web)
scenario/index.html      scénario du Hub      (vient de hub-web)
signoboard/index.html    carte SignoBoard     (vient de signobot)
docs/                    documentation PDF
```

Une modification se fait d’abord dans la branche du projet concerné, puis est reportée sur `main` pour être publiée.
