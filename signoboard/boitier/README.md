# SignoBoard rév. C : boîtier imprimé en 3D

by TunBraille · Project STEM4ALL

Trois pièces à imprimer pour la SignoBoard (220 × 156 mm) : une base, une plaque tactile en braille français, et 4 entretoises. Les formes viennent directement du circuit imprimé (`../kicad/signoboard.kicad_pcb`) : quand la carte change, on relance le script et le boîtier suit.

## Fichiers

| Fichier | Pièce | Taille |
|---|---|---|
| `stl/SignoBoard_base.stl` | base : fond, 4 entretoises de 8 mm, murs | 225,8 × 161,8 × 17,6 mm |
| `stl/SignoBoard_plaque_tactile_FR.stl` | plaque tactile, braille français | 220,4 × 156,4 × 3,9 mm |
| `stl/SignoBoard_entretoises_x4.stl` | 4 manchons entre la carte et la plaque | Ø 6 × 3,6 mm |
| `stl/SignoBoard_apercu_monte.stl` | aperçu : tout monté, avec la carte et ses composants (à regarder, pas à imprimer) | |
| `apercu_*.png` | images d'aperçu | |
| `boitier.py` | refait les STL depuis le projet KiCad | |
| `apercu.py` | refait les images | |

## Montage

De bas en haut :

1. **Base.** Le fond fait 2 mm. Les 4 entretoises intégrées tiennent la carte à 8 mm du fond, la place pour les pattes soudées. Les murs montent jusqu'au dessus de la plaque.
2. **Carte.** Elle se pose sur les entretoises, à 0,5 mm des murs. La prise 7–12 V sort par une fente dans le mur de droite.
3. **Manchons.** Les 4 petites entretoises se posent sur la carte, sur les trous de fixation. Elles laissent 3,6 mm entre la carte et la plaque.
4. **Plaque tactile.** Elle couvre la carte, à 0,3 mm des murs.
5. **Vis.** 4 vis M3 × 14 mm à tête cylindrique traversent la plaque, les manchons et la carte, puis se vissent dans les entretoises de la base (avant-trou de 2,6 mm, 9 mm de profondeur). Les têtes se logent dans des lamages de 6,6 mm.

Les 4 logements de 10 mm sous la base reçoivent des patins en caoutchouc autocollants, en option.

## La plaque tactile

- **Ouvertures.** Chaque composant de plus de 3,2 mm de haut passe à travers une ouverture : LED, boutons, afficheur, connecteurs de la barrette, capteurs, L298N, borniers. Les résistances et les petites diodes restent sous la plaque.
- **Braille français.** Une lettre de module (a à o) au-dessus de chaque groupe de broches de la barrette, comme sur le dessin de la carte. Une autre lettre dans chaque zone. Points de 1,5 mm de diamètre et 0,6 mm de haut, au pas de 2,5 mm.
- **Rebords.** Un rebord de 0,6 mm entoure chaque zone. Un rebord plus haut, de 1,5 mm, entoure le dissipateur du L298N : on sait où ne pas poser le doigt quand il chauffe.
- **Servos.** Un losange en relief à côté de chaque connecteur de servo.

## Impression (Bambu Lab, plateau 256 mm)

- **Matière.** PETG, comme prévu dans le dossier de la carte. Le PLA convient pour un essai, mais le dissipateur du L298N chauffe.
- **Orientation.** Base à plat, ouverture vers le haut. Plaque à plat, braille vers le haut. Aucune pièce n'a besoin de supports.
- **Réglages.** Buse 0,4 mm, couches de 0,16 mm pour la plaque (les points braille en sortent plus ronds), 0,2 mm pour la base. 3 périmètres, remplissage de 15 à 20 %.
- **Couleurs.** Une couleur claire et mate pour la plaque, qui contraste avec la carte noire, aide les jeunes malvoyants.

## Vérifications faites

- Les trois pièces sont des maillages fermés (0 arête ouverte).
- Aucun composant ne traverse la plaque hors de ses ouvertures, d'après les modèles 3D de KiCad.
- Le composant le plus haut qui reste sous la plaque laisse un jeu (voir la sortie de `boitier.py`).
- Chaque lettre braille est posée entière, ou n'est pas posée du tout : jamais de lettre avec un point en moins.

**À vérifier sur une première impression :**
- la hauteur réelle des composants achetés, surtout la diode TVS et les diodes 1N5819 couchées ;
- la prise jack 3,5 mm, et le passage de la prise 7–12 V ;
- la lisibilité du braille, avec un lecteur ou un transcripteur.

Le dossier de la carte prévoit aussi une version arabe de la plaque. Elle n'est pas faite ici.

## Refaire les pièces

Avec le Python de KiCad, depuis ce dossier :

```
"C:\Program Files\KiCad\10.0\bin\python.exe" boitier.py
python apercu.py
```

Les cotes (jeu sous la plaque, épaisseurs, diamètres des trous, taille des points braille) sont en tête de `boitier.py`.
