# Serveur du Hub STEM4ALL

by TunBraille · Project STEM4ALL

Ce petit serveur donne les pages du Hub et garde les comptes : écoles, profs, classes, cartes d’élèves et avancement. Il lui faut seulement [Node.js 24](https://nodejs.org). Rien d’autre à installer.

Sans ce serveur, par exemple sur GitHub Pages, le Hub marche en **mode essai** : une école inventée, gardée dans le navigateur.

## Essayer sur un PC

1. Double-clique sur `Demarrer-le-Hub.cmd`, ou lance `node serveur/serveur.js --ouvrir`.
2. Le navigateur s’ouvre sur la création du compte de l’administration. Ce lien ne marche qu’une fois.
3. Crée une école. Le Hub donne un lien à envoyer à son responsable. Le responsable invite les profs de la même façon.

| Option | Effet |
|---|---|
| `--reseau` | les autres appareils de la salle peuvent se connecter ; sinon, ce PC seulement |
| `--port 8770` | un autre port |
| `--donnees DOSSIER` | un autre endroit pour la base et ses copies |
| `--lien adresse@mail.tn` | mot de passe perdu : affiche un lien pour en choisir un autre |

## Qui voit quoi

| Espace | Il fait | Il voit |
|---|---|---|
| Administration | crée les écoles, montre, cache ou corrige les activités | des nombres, jamais le nom d’un élève |
| École | invite les profs, déplace un élève, remplace un prof | toutes ses classes |
| Prof | crée ses classes, imprime les cartes, ouvre les activités | ses classes, en direct |
| Élève | fait les activités | son travail |

Le serveur ne garde de l’élève que son prénom, sa carte, son avancement, ses programmes et ses réglages d’affichage. Il ne garde pas de nom de famille, pas d’adresse, et jamais le nom d’un profil d’accessibilité.

## Mettre en ligne

Il faut un hébergement avec Node 24 et un nom de domaine. Le serveur reste derrière un serveur web qui s’occupe du SSL, par exemple Caddy :

```
hub.exemple.tn {
  reverse_proxy 127.0.0.1:8770
}
```

Démarre le Hub avec ces trois réglages, pour des cookies sûrs et des QR à la bonne adresse :

```
HUB_HTTPS=1 HUB_PROXY=1 HUB_ADRESSE=https://hub.exemple.tn/ node serveur/serveur.js
```

## Données et copies

- La base est dans `serveur/donnees`. Git ignore toujours ce dossier : il ne doit jamais aller sur GitHub.
- Une copie est faite chaque jour dans `serveur/donnees/sauvegardes`. Les 14 dernières sont gardées. Recopie ces copies ailleurs de temps en temps, jamais `hub.db` pendant que le serveur tourne.
- Pour revenir à une copie : arrête le serveur, efface `hub.db`, `hub.db-wal` et `hub.db-shm`, puis mets la copie à la place sous le nom `hub.db`.
- Retirer un élève efface sa carte, son avancement et ses programmes.

## Fichiers et tests

| Fichier | Rôle |
|---|---|
| `serveur.js` | pages, cookies, copies |
| `base.js` | base SQLite |
| `../assets/js/noyau.js` | toutes les règles : qui a le droit de faire quoi |
| `../assets/js/essai.js` | la même chose sans serveur, avec l’école inventée |
| `../assets/js/compte.js` | dans le navigateur : connexion, sauvegarde du travail, suivi en direct |
| `../assets/js/espaces.js`, `../assets/espaces.css` | les pages des quatre espaces |
| `../assets/js/cartes.js` | QR, braille et cartes à imprimer |

`node outils/test-comptes.js` vérifie les règles, les droits de chaque rôle et le serveur.
