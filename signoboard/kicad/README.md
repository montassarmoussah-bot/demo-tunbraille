# SignoBoard rév. C : projet KiCad et fichiers de fabrication

by TunBraille · Project STEM4ALL

Ce dossier contient le schéma, le circuit imprimé et les fichiers de fabrication de la SignoBoard, la carte de modules du kit SignoBot. La carte n’a pas de microcontrôleur : on la relie à une Arduino Uno, Nano, Mega ou à une ESP32 par la barrette de 44 broches.

> **À faire relire avant de commander.** Le schéma passe l’ERC et le circuit passe le DRC de KiCad, mais un ingénieur en électronique doit le relire avant la première commande, ainsi que le choix des composants. Le DRC dit que la carte peut être fabriquée. Il ne dit pas que le montage marche.

## Contenu

| Fichier | Rôle |
|---|---|
| `signoboard.kicad_pro`, `.kicad_sch`, `.kicad_pcb` | le projet KiCad (ouvrir le `.kicad_pro`) |
| `fabrication/SignoBoard_revC_gerber_JLCPCB.zip` | Gerber et perçage, à envoyer tel quel au fabricant |
| `fabrication/gerber/` | les mêmes fichiers, non zippés |
| `fabrication/SignoBoard_revC_BOM.csv` | nomenclature groupée (format JLCPCB : Comment, Designator, Footprint, Quantity) |
| `fabrication/SignoBoard_revC_CPL.csv` | position des composants |
| `fabrication/SignoBoard_revC_schema.pdf` | schéma, module par module |
| `fabrication/SignoBoard_revC_montage.pdf` | plan de montage (références et contours) |
| `fabrication/SignoBoard_revC_cuivre.pdf` | les deux couches de cuivre |
| `fabrication/SignoBoard_revC.step` | modèle 3D, pour le boîtier et la plaque tactile (FreeCAD, Fusion…) |
| `fabrication/SignoBoard_revC_top.png`, `_bottom.png` | vues 3D |
| `outils/` | les scripts qui produisent tout le reste |
| `../boitier/` | boîtier imprimé en 3D : base, plaque tactile en braille français, entretoises (STL) |

## Vérifications faites

- ERC du schéma : 0 erreur, 1 avertissement (la broche « Vss » du L298N est son 5 V logique, pas une masse).
- Le netlist du schéma et le circuit imprimé ont les mêmes 271 liaisons (parité schéma : 0 écart).
- DRC : 0 erreur, 0 pastille non reliée. Restent 216 avertissements : textes de sérigraphie qui se chevauchent ou touchent une pastille (le fabricant coupe la sérigraphie sur les pastilles), et 5 empreintes modifiées exprès (trous de fixation de 3,4 mm, jack sans repère de façade).
- Perçage : 433 trous métallisés (281 pastilles et 152 vias) et 9 non métallisés, comme sur la carte.
- Rapports complets : `fabrication/SignoBoard_revC_ERC.rpt` et `fabrication/SignoBoard_revC_DRC.rpt`.

Les vues 3D montrent un vernis vert, la couleur par défaut de KiCad : le noir mat se choisit à la commande.

## Fabrication (JLCPCB ou équivalent)

- 2 couches, FR-4, 1,6 mm, cuivre 35 µm (1 oz).
- 220 × 156 mm, coins arrondis R 5 mm, 4 trous M3 de 3,4 mm à 3,4 mm des bords.
- Vernis noir mat, sérigraphie blanche. Finition HASL sans plomb.
- Règles respectées : piste 0,2 mm minimum, isolation 0,2 mm (0,3 mm autour des pistes de la prise 7–12 V), via 0,7 / 0,35 mm, cuivre à 0,5 mm du bord.

Tous les composants sont traversants, pour être soudés à la main dans un club.

## Ce qui suit le dossier de la carte (page `signoboard/`)

- 15 modules de A à O aux mêmes places que le dessin, barrette de 44 broches en 4 rangées, groupes et lettres au même endroit.
- Barrette : diode anti-inversion, fusible réarmable 0,5 A, diode TVS (P4KE6.8CA, boîtier DO-41 assez bas pour rester sous la plaque tactile), LED ON. Cavalier NIVEAU : 5 V ou 3,3 V pour les capteurs, le joystick, les boutons, le DHT11 et l’écran.
- ECHO du HC-SR04 et RX du HC-05 passent par un pont diviseur (1 kΩ / 2,2 kΩ) : rien au-dessus de 3,4 V vers une ESP32.
- Chaque LED a sa résistance (220 Ω). Le buzzer et le vibreur passent par un transistor BC337, avec une diode. Sélecteur VOL : fort, doux (100 Ω en série), muet.
- L298N avec 8 diodes de roue libre (1N5819), ENA et ENB tenus à l’arrêt par 10 kΩ, borniers M1 et M2, LED VM.
- Prise DC 7–12 V, fusible réarmable 2 A, diode anti-inversion, régulateur LM2596T-5.0 (5 V, 3 A) pour les servos. Le cavalier SERVOS choisit le 5 V de la barrette ou celui du régulateur.

## Écarts avec le dossier, à valider

- **Afficheur 7 segments 0,56″** (LTS-6980HR) au lieu de 0,8″ : la bibliothèque de KiCad n’a pas d’empreinte 0,8″ sûre. Changer le symbole et l’empreinte si on garde le 0,8″.
- **LED RGB** : empreinte 5 mm à 4 broches. Une LED de 10 mm à 4 broches au pas de 2,54 mm s’y monte, à vérifier sur la pièce achetée.
- **Joystick** : le bouton du module relie SW à la masse. Un transistor BS250 inverse ce signal pour que l’appui donne HIGH, comme dans les activités du Hub.
- **Pistes des moteurs** : 1,0 mm (environ 3 A en 35 µm), et 1,5 mm pour l’alimentation 7–12 V. Le dossier demandait 1,5 mm partout : la place manquait autour des diodes du L298N.
- **Textes des broches** : 0,8 à 1 mm sous la barrette, faute de place entre des broches au pas de 2,54 mm. Les noms des zones font 2 mm. Le braille et l’arabe sont sur la plaque tactile, pas sur le circuit imprimé.
- **KiCad 10** : le projet a été créé avec KiCad 10.0. Il ne s’ouvre pas dans KiCad 8.

## Refaire les fichiers

Avec le Python fourni par KiCad (`C:\Program Files\KiCad\10.0\bin\python.exe`), depuis ce dossier :

```
python outils/gen_sch.py      # schéma, depuis outils/definition.py
python outils/router.py       # circuit imprimé neuf, placement, routage automatique (2 à 3 minutes)
python outils/finish.py       # plans de masse et DRC
python outils/export.py       # Gerber, perçage, nomenclature, PDF, vues 3D
```

`outils/definition.py` est la seule source : composants, nets et positions. Pour déplacer un composant ou changer une valeur, on le modifie là, puis on relance les quatre scripts. On peut aussi retoucher directement le circuit dans KiCad : le routage ne sera alors plus refait par les scripts.
