# STRATES · La genèse du vivant

Une goutte d’eau abrite six milieux superposés. On peut y déplacer un courant, suivre les descendants d’une cellule, puis prendre le contrôle d’un de ces descendants. Quand il meurt, le monde poursuit son évolution.

## Première expérience

Créez un monde et touchez la consigne au-dessus des pouvoirs. Le microscope se place sur une colonie et sélectionne **Lumière**. Touchez la colonie. La source augmente la nourriture et accélère la photosynthèse. À la première division sous cette lumière, le pouvoir **Mutation** devient disponible.

Avec **Observer**, sélectionnez une cellule pour voir son énergie, son âge et sa génération. **Suivre** maintient la caméra sur elle. **Grossir** révèle sa structure. Après une division, le carnet permet de retrouver des membres de la même lignée. Le jeu reste libre après la septième découverte.

### Se déplacer et agir

| Action | Commande |
| --- | --- |
| Déplacer le microscope | Glisser, flèches, ZQSD ou WASD |
| Changer de grossissement | Molette, pincement ou boutons + et − |
| Voir les six strates | Toucher le nom du milieu en haut à gauche, puis choisir une profondeur |
| Intervenir | Choisir un pouvoir puis toucher sa cible |
| Trouver une lignée | Carnet → Lignées → sélectionner une branche vivante |
| Examiner le milieu | Filtres sous le zoom, puis déplacer le pointeur ou le centre de la vue |
| Incarner | Observer → choisir un organisme → Incarner |
| Nager | Toucher une destination, maintenir et glisser ou utiliser les touches de déplacement |
| Émettre une onde | Espace ou bouton Onde |
| Suspendre la simulation | P ou bouton Pause |
| Revenir | Échap quitte le corps, ferme un outil ou ouvre le menu |

### Expériences à tenter

- Faites monter la température, observez l’oxygène, puis placez une source de gravité au même endroit. Le courant peut ramener de l’oxygène dans une zone devenue hostile.
- Ouvrez une fracture entre deux milieux. Les cellules, les nutriments et l’oxygène peuvent franchir la paroi au même endroit. Le carnet enregistre la première migration.
- Incarnez une cellule. Approchez les petits grains dorés ou attirez-les avec l’onde. Les cellules rouges à épines sont des prédateurs. Un hôte prédateur peut aussi dévorer des proies plus petites. L’énergie accumulée favorise la division.
- Fusionnez deux organismes. Les hybrides héritent de leurs deux génomes et développent une forte adhésion. Éclairez des bâtisseurs près de restes minéraux pour créer un récif. Incarnez ensuite un bâtisseur et lancez une onde près du récif et d’au moins quatre voisins. Le signal passe d’une cellule liée à l’autre.

## Simulation

Un nouveau monde contient 2 178 organismes issus de six familles. La simulation tourne par pas de 100 ms. Les individus prennent leurs décisions locales en quatre groupes alternés. Six caractères héréditaires modulent mobilité, taille, photosynthèse, prédation, adhésion et perception. Ils varient à chaque division. La reproduction dépend des réserves et de la densité. Le plafond de 3 800 cellules limite le coût de calcul.

La grille de 36 × 126 cases simule les transferts de chaleur, de nourriture et d’oxygène, avec des apports, des pertes et des courants prescrits. Les colonies partagent des réserves et des signaux. Les récifs enrichissent leur voisinage. La biologie, les échelles du microscope et les unités sont fictives. Les courants constituent une approximation. Les assemblages ne possèdent pas de système nerveux simulé.

Le navigateur conserve un monde par origine dans le stockage local, avec sauvegarde périodique, au retour à l’accueil et au masquage de l’onglet. Le temps s’arrête quand le jeu est masqué. **Nouveau monde** demande confirmation avant remplacement. Les sauvegardes des prototypes antérieurs restent séparées. La persistance des fichiers HTML ouverts directement dépend du navigateur.

## Développement

Le site statique se sert depuis la racine du dépôt. Avec Node.js 22 ou 24, aucune installation de dépendances n’est nécessaire.

- `npm start` sert [le jeu local](http://127.0.0.1:4173/).
- `npm test` vérifie la simulation, les pouvoirs, le parcours des sept découvertes et la sauvegarde.
- `npm run check` vérifie la syntaxe des modules.
- `npm run portable` produit `output/Strates.html`, autonome avec ses textures, polices, sons et licences de polices.

Le modèle est dans `life.mjs`, le microscope et le dessin procédural dans `lens.mjs`, les commandes et le carnet dans `main.mjs`. Les [textures](assets/microscopie.json) et [sons](assets/provenance.json) sont issus des versions antérieures du projet. [Anton](assets/anton-LICENSE.txt) et [IBM Plex Mono](assets/ibm-plex-mono-LICENSE.txt) sont fournis sous licence SIL Open Font License.
