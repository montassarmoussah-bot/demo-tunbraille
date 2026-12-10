# Kit SignoBot · carte SignoBoard

**Branche `signobot` · le kit de robotique éducative du projet STEM4ALL**

by TunBraille · Project STEM4ALL

SignoBot est un kit de robotique éducative pensé pour tous les jeunes, avec ou sans handicap. Il s’appuie sur la SignoBoard, une carte de 15 modules qu’on relie par des fils à une Arduino ou une ESP32, et qu’un jeune aveugle peut câbler seul.

## Démo et documents

| Quoi | Lien |
|---|---|
| Carte SignoBoard : dessin en 3 couches, brochage, nomenclature, planning | https://montassarmoussah-bot.github.io/demo-tunbraille/signoboard/ |
| Documentation PDF | [docs/SignoBot-Documentation.pdf](docs/SignoBot-Documentation.pdf) |

## Le principe

Comme sur EasyBoard, la carte n’a pas de microcontrôleur. Les modules sont rangés en zones et leurs broches sont rassemblées sur une barrette de contrôle. Le jeune relie cette barrette à l’Arduino ou à l’ESP32 du club avec des fils Dupont. Un cavalier 5 V / 3,3 V rend la carte compatible avec les cartes Arduino Uno, Nano et Mega, et avec l’ESP32.

## Les 15 modules

| Lettre | Module | Broches sur la barrette |
|---|---|---|
| A | LED | L |
| B | Gyrophare (LED rouge et bleue) | R · B |
| C | Feu tricolore | R · J · V |
| D | LED RGB 10 mm | R · V · B |
| E | Capteur de distance HC-SR04, enfiché debout et amovible pour aller sur le robot | TR · EC |
| F | Module Bluetooth HC-05 ou HC-06 | TX · RX |
| G | Afficheur 7 segments de 20 mm | a à g · dp |
| H | Écran OLED 128 × 64 | SDA · SCL |
| I | Joystick 2 axes avec bouton | X · Y · SW |
| J | 2 boutons (rond et carré) et prise pour contacteur adapté | B1 · B2 |
| K | Photorésistance (lumière) | L |
| L | Pilote L298N pour 2 moteurs à courant continu | ENA · IN1 · IN2 · IN3 · IN4 · ENB |
| M | Capteur de température et d’humidité DHT11 | T |
| N | Buzzer et vibreur | BZ · VB |
| O | 2 ports pour servomoteurs | S1 · S2 |
| — | Alimentation | 5V · 3V3 · GND · GND |

## Câbler sans voir

Chaque module a une lettre-code, de A à O (de alif à dad sur la plaque en arabe). La même lettre est écrite en braille au-dessus des broches du module sur la barrette. Le jeune lit la lettre de la zone, puis suit la barrette jusqu’à la même lettre ; dans chaque groupe, les broches sont toujours dans le même ordre que sur le module. La barrette compte 44 broches femelles, en 4 rangées : lumières, moteurs et son, entrées, liaisons.

## Inclusion

**Six repères pour chaque module** : une couleur par groupe, une forme en relief, la lettre-code, le nom en braille (arabe ou français), le texte en arabe et en français, et un QR code qui ouvre la leçon dans le Hub avec une vidéo en langue des signes tunisienne.

**Retour multisensoriel** : chaque événement se voit (LED, écran), s’entend (buzzer) et se sent (vibreur). Un jeune sourd et un jeune non-voyant peuvent faire la même activité côte à côte.

**Plaque tactile imprimée en 3D** (PETG) : bordures de zones en relief, braille aux normes (points de 1,5 mm, une cellule tous les 6 mm), repère d’orientation sur le bord avant, rebord en relief autour du dissipateur du L298N.

## Sécurité

- Protection contre l’inversion du 5 V et du GND, fusible réarmable.
- Une résistance sur chaque LED, transistor pour le buzzer et le vibreur.
- Moteurs arrêtés par défaut.
- Rien au-dessus de 12 V sur la carte.

## Caractéristiques

PCB de 220 × 156 mm, 2 couches, vernis noir mat, sérigraphie en arabe et en français, conçu dans KiCad. Le kit comprend la carte, la plaque tactile, une Arduino Uno, 2 moteurs à réducteur avec roues, 2 servomoteurs SG90 et des fils Dupont.

## Les 15 activités

1. LED qui clignote
2. Gyrophare
3. Feu tricolore
4. Mélanger les couleurs
5. Bouton et LED
6. Mélodie
7. Compter de 0 à 9
8. Lampe automatique
9. Radar sonore
10. Manette
11. Servo au joystick
12. Robot qui roule
13. Thermomètre sur l’écran
14. LED pilotée par Bluetooth
15. Robot qui évite les obstacles

## Fabrication (8 semaines, indicatif)

1. Schéma électronique et routage du PCB, dessin de la plaque tactile.
2. 5 prototypes, banc de test et corrections.
3. Essais avec des jeunes et des éducateurs, relecture du braille par un transcripteur.
4. Fabrication, autotest et rapport de tests des 20 kits.

## Contenu de cette branche

```
signoboard/index.html              dessin et dossier de conception de la carte
docs/SignoBot-Documentation.pdf
```

## Lien avec le Hub numérique

Le kit se programme depuis le Hub numérique STEM4ALL, qui a sa propre branche : [`hub-web`](https://github.com/montassarmoussah-bot/demo-tunbraille/tree/hub-web).
