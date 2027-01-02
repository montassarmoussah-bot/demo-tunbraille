# Serveur du Hub STEM4ALL

by TunBraille · Project STEM4ALL

Le serveur donne les pages du Hub et garde les comptes : écoles, profs, classes, ID d’élèves et avancement. Il y a trois façons d’utiliser le Hub, toutes gratuites :

| Façon | Pour qui | La base |
|---|---|---|
| **En ligne**, chez Cloudflare | toutes les écoles, depuis partout | SQLite, chez Cloudflare, en Europe |
| **Sur un PC** du club | une salle, même sans internet | SQLite, un fichier sur le PC |
| **Mode essai**, par exemple sur GitHub Pages | montrer le Hub | une école inventée, dans le navigateur |

Les règles sont les mêmes partout : elles sont dans `assets/js/noyau.js`.

## En ligne, gratuitement

Le Hub du projet est déjà en ligne : https://hub-stem4all.tunbraille.workers.dev/. Ce qui suit sert à le mettre à jour, ou à en installer un autre.

Il faut un compte gratuit sur [Cloudflare](https://dash.cloudflare.com/sign-up) et [Node.js 24](https://nodejs.org) sur ton PC. Sous Windows, double-clique sur `Mettre-en-ligne.cmd` et suis les questions. Sinon, ouvre un terminal dans le dossier du projet et lance ces commandes une par une :

```
npx wrangler login
npx wrangler deploy
npx wrangler secret put HUB_CODE
```

1. La première ouvre Cloudflare dans le navigateur : accepte.
2. La deuxième met le Hub et sa base en ligne, et affiche son adresse, du type `https://hub-stem4all.ton-nom.workers.dev`.
3. La troisième te demande un code secret. Invente-le, d’au moins 12 signes, et garde-le.

Ouvre ensuite `https://hub-stem4all.ton-nom.workers.dev/#installer` et écris ce code : tu crées le compte de l’administration. Le code ne sert qu’une fois.

Pour mettre à jour le Hub, récupère la dernière version du projet et relance `npx wrangler deploy`. La base ne change pas.

**Ce que l’offre gratuite permet.** 100 000 demandes et 100 000 lignes écrites par jour. D’après nos mesures, cela fait environ 35 heures de classe de 20 élèves, ou 25 heures de classe de 30 élèves, chaque jour. La base peut aller jusqu’à 1 Go. Si la limite du jour est dépassée, Cloudflare refuse les demandes jusqu’à 1 h du matin en Tunisie (minuit UTC), sans rien facturer. Le travail des élèves attend sur leur appareil et part ensuite tout seul.

**Revenir en arrière.** Cloudflare garde 30 jours d’histoire de la base. L’administration peut la remettre à une heure passée, dans « Base de données ».

**Mots de passe.** En ligne, le navigateur transforme le mot de passe avant de l’envoyer (PBKDF2, 600 000 tours). Le serveur n’en garde que l’empreinte.

**Mot de passe de l’administration perdu.** Lance `npx wrangler secret put HUB_SECOURS`, écris l’e-mail du compte, puis ouvre le Hub. Un lien pour choisir un nouveau mot de passe s’écrit dans Cloudflare : Workers & Pages, `hub-stem4all`, Logs. Retire ensuite ce réglage avec `npx wrangler secret delete HUB_SECOURS`.

Si tu n’as pas donné de code au départ, le Hub en invente un : son lien est écrit au même endroit.

## Sur un PC

Il faut seulement [Node.js 24](https://nodejs.org).

1. Double-clique sur `Demarrer-le-Hub.cmd`, ou lance `node serveur/serveur.js --ouvrir`.
2. Le navigateur s’ouvre sur la création du compte de l’administration. Ce lien ne marche qu’une fois.
3. Crée une école. Le Hub donne un lien à envoyer à son responsable. Le responsable invite les profs de la même façon.

## Qui entre comment

| Personne | Elle reçoit | Elle entre avec |
|---|---|---|
| Administration | un lien, une seule fois, à la première ouverture du serveur | e-mail et mot de passe |
| École | un lien de l’administration | e-mail et mot de passe |
| Prof | un lien de son école | e-mail et mot de passe |
| Élève | un ID de 6 chiffres, donné par son prof, qui ne change pas | le numéro de la classe (4 chiffres, au tableau) et son ID |

Le QR de la carte d’un élève remplace ses deux numéros. Celui qui connaît le numéro de la classe et l’ID d’un élève peut entrer à sa place : si cela arrive, le prof donne un nouvel ID, ou demande en plus 3 images secrètes (« Réglages » de la classe). Après 200 erreurs en 10 minutes sur un même réseau, ou 300 en 6 heures pour une même classe, le Hub fait attendre. Un nouveau numéro de classe lève cette attente.

## Options du serveur sur un PC

| Option | Effet |
|---|---|
| `--reseau` | les autres appareils de la salle peuvent se connecter ; sinon, ce PC seulement |
| `--port 8770` | un autre port |
| `--donnees DOSSIER` | un autre endroit pour la base et ses copies |
| `--lien adresse@mail.tn` | mot de passe perdu : affiche un lien pour en choisir un autre |

## Qui voit quoi

| Espace | Il fait | Il voit |
|---|---|---|
| Administration | crée les écoles, montre, cache ou corrige les activités, copie la base | des nombres, jamais le nom d’un élève |
| École | invite les profs, déplace un élève, remplace un prof | toutes ses classes |
| Prof | crée ses classes, donne les ID, ouvre les activités | ses classes, en direct |
| Élève | fait les activités | son travail |

Le serveur ne garde de l’élève que son prénom, son ID, son avancement, ses programmes et ses réglages d’affichage. Il ne garde pas de nom de famille, pas d’adresse, et jamais le nom d’un profil d’accessibilité.

## Sur ton propre hébergement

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

La base est en SQLite, avec les mêmes tables en ligne et sur un PC. Il n’y a rien à installer ni à régler.

| Table | Ce qu’elle garde |
|---|---|
| `ecole` | nom, ville |
| `compte` | administration, écoles et profs : nom, e-mail, mot de passe haché |
| `classe` | école, prof, nom, numéro, réglages |
| `eleve` | classe, prénom, ID |
| `avance` | pour chaque élève : activité, faite ou en cours, dates |
| `travail` | programmes, projets et réglages d’affichage |

S’y ajoutent des tables courtes : invitations, sessions, suivi en direct, textes corrigés et journal.

Sur un PC :

- La base est le fichier `hub.db`, dans `serveur/donnees`. Git ignore toujours ce dossier : il ne doit jamais aller sur GitHub.
- Une copie est faite chaque jour dans `serveur/donnees/sauvegardes`. Les 14 dernières sont gardées. L’administration voit la dernière copie et peut en demander une autre, dans « Base de données » ; les 10 dernières copies demandées sont gardées. Recopie ces copies ailleurs de temps en temps, jamais `hub.db` pendant que le serveur tourne.
- Pour revenir à une copie : arrête le serveur, efface `hub.db`, `hub.db-wal` et `hub.db-shm`, puis mets la copie à la place sous le nom `hub.db`.
- Retirer un élève efface son ID, son avancement et ses programmes.
- Une base faite avant les numéros de classe et les ID en reçoit au démarrage. Rien n’est perdu.

## Fichiers et tests

| Fichier | Rôle |
|---|---|
| `serveur.js` | sur un PC : pages, cookies, copies |
| `nuage.mjs` | en ligne : pages, cookies, base chez Cloudflare |
| `base-commune.js`, `base.js` | tables et recherches ; le fichier SQLite d’un PC |
| `securite.js` | ce que les pages ont le droit de charger |
| `../wrangler.jsonc`, `../.assetsignore`, `../_headers` | réglages de la mise en ligne |
| `../assets/js/noyau.js` | toutes les règles : qui a le droit de faire quoi |
| `../assets/js/essai.js` | la même chose sans serveur, avec l’école inventée |
| `../assets/js/compte.js` | dans le navigateur : connexion, sauvegarde du travail, suivi en direct |
| `../assets/js/espaces.js`, `../assets/espaces.css` | les pages des quatre espaces |
| `../assets/js/cartes.js` | QR des cartes à imprimer |

`node outils/test-comptes.js` vérifie les règles et les droits de chaque rôle, sur un PC et en ligne.
