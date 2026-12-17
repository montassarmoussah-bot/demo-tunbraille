# Mauvais branchements : ce qui peut arriver, ce que la carte fait

by TunBraille · Project STEM4ALL

## La règle pour l'élève

| Ce qu'il voit ou entend | Ce que ça veut dire | Ce qu'il fait |
|---|---|---|
| LED **verte ✓** allumée | l'alimentation est bonne | il continue |
| LED **rouge ✗** et **bip** | un fil est mal mis | il débranche le dernier fil |
| aucune LED | le 5V ou le GND manque | il vérifie la prise d'alimentation |

Le bip est là pour les élèves qui ne voient pas la LED.

## Les erreurs de débutant

« Avant » est la première version de la rév. D, sans protections. « Maintenant » est la carte actuelle. Arduino Uno, adaptateur 12 V.

### Alimentation

| Erreur | Avant | Maintenant | Alarme |
|---|---|---|---|
| 5V et GND inversés | 134 mA dans une broche de l'Arduino (maximum 40) | la carte reste éteinte, 7 mA par broche | oui |
| Fil 5V mis sur VIN (12 V) | la carte monte à 7 ou 8 V, la diode D2 chauffe | coupure au-dessus de 5,9 V | oui |
| Fils décalés d'un trou (5V sur GND, GND sur VIN) | jusqu'à 416 mA dans une broche | éteinte, 17 mA par broche | oui |
| GND oublié | rien de grave, la carte marche mal | éteinte, 4 mA par broche | non |
| 5V oublié | LED faibles | LED faibles | non |
| 5V ou VIN mis sur la broche 3V3 | l'écran et le DHT11 reçoivent jusqu'à 11 V | rien : cette broche ne va plus nulle part | non |
| GND et VIN reliés par les deux broches GND | court-circuit de l'adaptateur | le fusible réarmable F1 coupe | non |
| +5V et GND en contact sur la carte | fusible lent, l'Arduino peut s'éteindre | coupure en quelques millionièmes de seconde, puis nouvel essai automatique | oui |
| Adaptateur avec le + à l'extérieur | bloqué par D22 | bloqué par D22 | non |
| Adaptateur de 19 ou 24 V | condensateur C4 à sa limite | la carte tient, mais les petits moteurs 6 V peuvent chauffer | non |

### Signaux et modules

| Erreur | Avant | Maintenant | Alarme |
|---|---|---|---|
| VIN (12 V) sur une LED | 41 mA, résistance à 3 fois sa puissance | 27 mA, la LED tient | non |
| VIN sur une entrée du moteur | 11 V sur le L298P (maximum 7) | bloqué à 5,2 V | non |
| 5V ou GND sur une sortie de capteur | jusqu'à 1 A dans le module | 18 mA au plus | non |
| Broche programmée en sortie par erreur, bouton ou joystick appuyé | 191 mA, la broche grille | 9 mA au plus | non |
| HC-SR04 ou DHT11 à l'envers | toute la carte s'arrête, le module chauffe | coupure répétée, le module chauffe peu | oui |
| Joystick à l'envers | sans danger | sans danger | non |
| Écran OLED à l'envers | 113 mA dans l'Arduino | Arduino protégé ; environ 22 mA dans l'écran | non |
| Servo à l'envers | 59 mA dans la broche | 9 mA | non |
| Deux servos alimentés par la barrette | le 5 V baisse | coupure : mettre le cavalier sur « prise » | oui |
| Fils d'un moteur en contact | environ 60 W dans le L298P | moteurs arrêtés, moins de 1 W | oui |

## Ce que la carte ne protège pas

- **HC-05 à l'envers.** Environ 100 mA passent par une de ses broches : il peut s'abîmer, la carte non. Un adulte l'installe une fois et le laisse en place. Les signes + et − sont imprimés près de son support.
- **12 V mis dans le support d'un module** (VCC du HC-SR04, par exemple). Ce chemin évite la protection d'entrée. Seule la diode D2 limite la tension, et pas longtemps. Les fils de l'Arduino vont toujours dans la barrette, au milieu.
- **5V et GND de l'Arduino reliés entre eux** par un fil. La carte n'y peut rien : c'est l'Arduino qui se protège.
- **Plus de 20 V** sur la barrette.

## Comment c'est fait

| Protection | Pièces |
|---|---|
| Prise d'alimentation à 3 broches qui n'entre que dans un sens | J12 (JST XH) |
| Inversion | Q4, R36, D24 |
| Tension trop haute et court-circuit | U4 (NCP361), D23, C9 |
| 3,3 V fabriqué sur la carte | U5 (AP2112K) |
| Une résistance par signal | R2 à R22, R48 à R64 |
| Entrées du L298P limitées à 5,3 V | D31, D32, D33 |
| Court-circuit des moteurs | R41, R42, D29, Q7, Q8, Q9 |
| Alarme | Q5, Q6, D25 à D28, BZ2 |

**Câble de la prise J12 :** broche 1 = 5V (côté bas de la carte), broche 2 vide, broche 3 = GND. À fabriquer une fois, avec un fil rouge et un fil noir, puis à contrôler au multimètre. Si le câble est monté à l'envers, l'alarme s'allume.

## Comment c'est vérifié

`simulation.py` construit le circuit depuis le schéma de la carte et essaie tous les branchements avec ngspice, le simulateur fourni avec KiCad.

| | Branchements | Dépassent une limite, avant | Maintenant |
|---|---|---|---|
| Les 4 fils d'alimentation, dans tous les sens | 625 | 548 | 0 |
| Un fil de signal au mauvais endroit | 564 | 129 | 0 |

Les limites viennent des fiches techniques quand elles existent : 20 mA par broche de l'Arduino, 7 V sur les entrées du L298P, 21 V sur le NCP361. Pour les modules, j'ai pris 6 V et 20 mA par broche.

**C'est un calcul, pas un essai.** Les modèles des modules sont simplifiés, et un seul fil de signal est faux à la fois. Sur le premier exemplaire, avec un Arduino de test et un multimètre, il faut essayer dans cet ordre :

1. 5V et GND inversés : LED rouge, bip, 0 V sur la carte.
2. 9 V puis 12 V sur le 5V : LED rouge, bip, moins de 6 V sur la carte.
3. +5V et GND en contact : LED rouge, bip, l'Arduino ne redémarre pas.
4. Tout débrancher, recâbler normalement : LED verte, les 15 modules marchent.
5. Les fils d'un moteur en contact, avec l'adaptateur : le moteur s'arrête et le L298P reste tiède.
