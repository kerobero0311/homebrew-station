# Homebrew Station

Site statique en français pour hacker les consoles Nintendo : Switch, 3DS, DSi, DS, Wii U et Wii.
Il propose aussi un catalogue de 57 outils avec leur dernière version et un lien de téléchargement officiel.

- Pages : `index.html`, `switch.html`, `3ds.html`, `dsi-ds.html`, `wii-wiiu.html`, `outils.html`, `securite.html`, `faq.html`.
- Les outils sont décrits à la main dans `data/catalogue.json`.
- `node scripts/maj-outils.mjs` interroge GitHub et écrit `data/outils.js` (version, date, fichier à télécharger, taille).
  Avec la variable `GITHUB_TOKEN`, le script évite la limite de 60 requêtes par heure.
- `.github/workflows/maj-outils.yml` relance ce script chaque jour sur GitHub Pages.
- Aucune dépendance et aucune compilation : on ouvre `index.html`, ou on sert le dossier tel quel.

Règle du site : ni jeux, ni ROM, ni clés, ni BIOS, ni boutiques de jeux. Seulement des homebrews et des usages légaux.
