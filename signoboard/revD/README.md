# SignoBoard rév. D : carte hybride et boîtier mince

by TunBraille · Project STEM4ALL

La rév. D garde les 15 modules A à O, la barrette de 44 broches et les 15 activités de la rév. C. Elle change la fabrication : la carte est plus petite, les composants électroniques passent dessous en CMS, et le boîtier n'a plus que deux pièces.

> **À faire relire avant de commander.** Le schéma et le circuit passent les contrôles de KiCad. Ces contrôles disent que la carte peut être fabriquée, pas que le montage marche. Un ingénieur en électronique doit relire le schéma, et il faut essayer un premier exemplaire avant d'en commander vingt.

## Ce qui change

| | Rév. C | Rév. D |
|---|---|---|
| Carte | 220 × 156 mm | 170 × 122,5 mm (39 % de surface en moins) |
| Composants | tout traversant, dessus | dessus : ce qu'on touche et ce qu'on regarde ; dessous : 113 CMS |
| Moteurs | L298N debout, dissipateur, 8 grosses diodes | L298P, la même puce en CMS, soudée sur le plan de masse, et 8 diodes SS34, dessous |
| 5 V des servos | LM2596 et grosse bobine (3 A) | AP63205 (2 A) et petite bobine, dessous |
| Protection du 5 V | diode (perd environ 0,4 V) | inversion, tension trop haute et court-circuit, avec LED rouge et bip |
| 3,3 V des capteurs | pris sur l'Arduino | fabriqué sur la carte : la broche 3V3 de la barrette ne sert plus |
| Alimentation | fils un par un | deux broches + (5V) et − (GND) bien séparées, ou la barrette ; protégée contre l'inversion |
| Moteurs M1 et M2 | borniers à vis | borniers à vis, pas de 5,08 mm (KF301-2P) |
| Boîtier fermé | 17,6 mm, plaque à 49 trous, 4 manchons | 12,7 mm, cadre à fenêtres, 4 vis |

Le L298P a besoin d'au moins 4,5 V pour sa logique. Avec la diode de la rév. C, une carte alimentée par un port USB faible pouvait passer dessous. Le transistor règle ce point.

## Se repérer sans lire

La carte sert aussi aux personnes qui lisent peu ou qui ont du mal à comprendre un texte. Chaque module a donc trois repères, à deux endroits :

| Repère | Dans la zone du module | Au-dessus de ses broches |
|---|---|---|
| Image | dessin imprimé en blanc sur la carte | le même pictogramme, en petit |
| Lettre | en relief sur le cadre | imprimée à gauche des broches |
| Braille français | sur le cadre | sur le cadre |

Les composants font partie des dessins : les deux LED sont le gyrophare de l'ambulance, les trois LED sont dans le feu, la photorésistance est le centre du soleil. Pour câbler, on relie une image à la même image : lampe avec lampe, soleil avec soleil. Les boutons ont en plus un rond (B1) et un carré (B2).

Les dessins sont originaux (`kicad/outils/pictos.py`). Il faut les tester avec des jeunes concernés avant la série : un dessin clair pour nous ne l'est pas toujours pour eux.

**La barrette change un peu :** le groupe H (écran) passe de la quatrième à la deuxième rangée. Les rangées sont maintenant : lumières (A B C D), sorties (N O L H), entrées (J K I E M), liaisons et alimentation (F G, 5V 3V3 GND GND). Les broches et le câblage des 15 activités ne changent pas.

## Les prises de la carte

| Prise | Où | À quoi elle sert |
|---|---|---|
| Deux broches « + 5V » et « − GND » | barrette, à droite | l'alimentation 5 V de l'Arduino ou de l'ESP32, avec deux fils Dupont ordinaires. Elles sont écartées de 5 mm et marquées d'un grand + et d'un grand −. Elles font la même chose que les broches 5V et GND de la barrette. Ce n'est pas une entrée pour pile : une pile de 9 V déclenche l'alarme. |
| Prise 7–12 V | zone O, bord droit | l'adaptateur secteur, pour les moteurs et les servos |
| Borniers à vis M1 et M2 | zone L | les deux fils de chaque moteur, serrés au tournevis |

Dans la zone I, le joystick est soudé directement sur la carte : c'est le joystick « PS2 » du module KY-023, avec ses deux potentiomètres et son bouton. Le cavalier NIVEAU est en bas à gauche de la zone. Le carré de petits points est fait de trous dans le cuivre, qui évacuent la chaleur de la puce des moteurs, soudée dessous.

## Mauvais branchements

La carte supporte les erreurs courantes de câblage. LED verte ✓ : c'est bon. LED rouge ✗ et bip : il faut débrancher le dernier fil. La liste des erreurs, les chiffres et les cas **non** protégés sont dans [`securite/SCENARIOS.md`](securite/SCENARIOS.md).

Il y a deux buzzers : BZ1 (zone N, 12 mm) est **passif**, pour les activités ; BZ2 (zone J, 9 mm, entre B1 et B2) est **actif**, pour l'alarme.

## Dossiers

| Dossier | Contenu |
|---|---|
| `kicad/` | projet KiCad 10 (`signoboard_revD.kicad_pro`) et `outils/` qui le produisent |
| `kicad/fabrication/` | Gerber, nomenclatures, positions, schéma et plans en PDF, modèle 3D |
| `securite/` | scénarios de mauvais branchement et simulation |
| `boitier/stl/` | `SignoBoard_revD_base.stl` et `SignoBoard_revD_cadre_FR.stl` |

## Commander chez JLCPCB

1. Envoyer `SignoBoard_revD_gerber_JLCPCB.zip`. Choisir 2 couches, 1,6 mm, vernis bleu, sérigraphie blanche : les dessins ont besoin de ce contraste.
2. Cocher l'assemblage (PCB Assembly), **face du dessous** (Bottom Side).
3. Envoyer `SignoBoard_revD_BOM_JLCPCB.csv` et `SignoBoard_revD_CPL_JLCPCB.csv`.
4. Choisir chaque référence dans leur stock. La colonne « JLCPCB Part # » est vide exprès : le stock change, et les numéros n'ont pas été vérifiés.
5. **Contrôler l'orientation** de chaque pièce dans leur aperçu : L298P, AP63205, transistors, diodes, NCP361, condensateur C4. Une diode à l'envers annule sa protection. Leurs repères de rotation diffèrent parfois de ceux de KiCad.

Les pièces du dessus se soudent à la main. Elles sont dans `SignoBoard_revD_pieces_a_souder.csv`.

## Boîtier

- **Base** : 174,8 × 127,3 mm. La carte pose sur 4 entretoises. Des ouïes sous le L298P et le régulateur laissent sortir la chaleur.
- **Cadre** : il pose sur la carte. Une fenêtre par zone, une fente par rangée de la barrette. La lettre de chaque zone est en relief et en braille français. Le braille est aussi au-dessus de chaque groupe de broches.
- **Montage** : 4 vis M3 × 10 mm à tête fraisée, par le dessus.
- **Impression** (Bambu Lab, 256 mm) : les deux pièces à plat, sans support. PETG, couches de 0,16 mm pour le cadre et de 0,2 mm pour la base. Un changement de couleur à 3,0 mm de hauteur sur le cadre met les lettres et le braille dans une teinte contrastée.

## À vérifier sur le premier exemplaire

- La chaleur du L298P avec deux moteurs en charge. Il n'a plus de dissipateur : sa chaleur part dans le cuivre de la carte. Les petits moteurs TT (0,2 à 0,6 A) restent loin de sa limite, deux moteurs bloqués non.
- Les protections, dans l'ordre donné à la fin de `securite/SCENARIOS.md`.
- Le courant des servos : 2 A au total par la prise 7–12 V. Par la barrette, la carte coupe vers 0,75 A (entre 0,55 et 0,95 A) : un petit servo au plus.
- L'afficheur 7 segments est un modèle de 0,56″, comme en rév. C.
- La prise 7–12 V et la place des modules enfichés (OLED, HC-05, HC-SR04, DHT11) avec les pièces réellement achetées.
- Le joystick : son empreinte vient de la bibliothèque SparkFun (`kicad/SignoBoard.pretty`). Imprimer le plan à l'échelle 1 et poser le joystick acheté dessus avant de commander.
- La lecture du braille, avec un lecteur ou un transcripteur.

La page `signoboard/index.html` et la carte 3D du Hub montrent encore la rév. C.

## Refaire les fichiers

Avec le Python de KiCad (`C:\Program Files\KiCad\10.0\bin\python.exe`) :

```
cd kicad
python outils/gen_sch.py      # schéma
python outils/empreintes.py   # empreinte du joystick (bibliothèque SignoBoard.pretty)
python outils/gen_pcb.py      # circuit, placement, vernis bleu
python outils/router.py       # routage (2 à 3 minutes)
python outils/finish.py       # plans de masse, vias thermiques, contrôle DRC
python outils/export.py       # fichiers de fabrication
cd ../boitier
python boitier.py             # STL et contrôle des collisions
python rendu_reel.py          # images réalistes, avec les modules enfichés
```

`apercu.py` refait les images, avec un Python normal (numpy et Pillow). Toutes les positions sont dans `kicad/outils/definition.py` : la carte et le boîtier se déduisent de ce fichier.
