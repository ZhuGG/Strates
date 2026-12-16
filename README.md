# STRATES

Jeu de survie cellulaire en français, pour clavier, souris et écran tactile.

Dans une goutte d’eau, *Vitreola mirabilis* nage parmi des centaines d’organismes. Les cellules dorées sont aussi la nourriture des prédateurs rouges. Faut-il employer l’onde pour attirer tout un groupe ou la garder pour échapper à la prochaine charge ?

## Jouer

- Cliquez ou touchez pour rejoindre un point. Maintenez et glissez pour guider la cellule en continu. Les flèches, ZQSD et WASD fonctionnent aussi.
- Absorbez les cellules dorées pour franchir chaque strate. Les prises espacées de moins de 2,3 secondes augmentent le multiplicateur jusqu’à ×5.
- Déclenchez une **onde** avec Espace ou le bouton à l’écran. Elle attire les proies, repousse les prédateurs et neutralise les anneaux de la Matrice à portée.
- Les prédateurs rouges déchirent la membrane au contact. À la fin de chaque strate, chaque point de vie restant vaut 50 points. Choisissez ensuite une mutation parmi trois et regagnez une vie.
- Appuyez sur P ou Échap pour suspendre la partie. Le jeu se met également en pause quand la fenêtre perd le focus.

Les six strates introduisent successivement les prédateurs, les courants, les charges, le tourbillon, les chasseurs qui grossissent en se nourrissant et la Matrice. Après la sixième, la lignée survit. Si la membrane cède, la partie reprend depuis le début sur demande.

Le meilleur score et les préférences audio restent dans le navigateur. Les parties en cours ne sont pas sauvegardées. Les anciennes sauvegardes du prototype restent intactes dans le navigateur et ne sont pas importées.

## Une colonie en mouvement

La population commence avec 360 cellules. Chacune cherche les nutriments, dépense de l’énergie et peut se diviser. Sa descendance hérite de sa vitesse, de sa taille et de ses pigments avec de légères variations. Le jeu régule la densité et le nombre de proies dorées. La même colonie passe d’une strate à la suivante. L’espèce, l’échelle et les mécanismes biologiques sont fictifs.

## Développement

Le site statique se sert depuis la racine, sans compilation ni dépendance à installer. Avec Node.js 22 ou 24, lancez `npm start` et ouvrez [le jeu local](http://127.0.0.1:4173/).

- `npm run check` vérifie la syntaxe des modules.
- `npm test` exécute les tests de simulation, dont une partie autonome avec les commandes de déplacement et d’onde.
- `life.mjs` contient la simulation à pas fixe, les comportements et les mutations. `lens.mjs` dessine les organismes, leurs appendices, les courants et les interactions sur Canvas 2D. `main.mjs` relie entrées, interface et sons.

Les [textures originales](assets/microscopie.json) ont été créées avec ImageGen. Les [sons](assets/provenance.json) proviennent du projet initial. [Anton](assets/anton-LICENSE.txt) et [IBM Plex Mono](assets/ibm-plex-mono-LICENSE.txt) sont fournis sous licence SIL Open Font License.
