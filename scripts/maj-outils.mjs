// Met à jour data/outils.js à partir de data/catalogue.json et des « releases » GitHub de chaque outil.
// Usage : node scripts/maj-outils.mjs   (GITHUB_TOKEN facultatif : évite la limite de 60 requêtes par heure)
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const catalogue = JSON.parse(await readFile(join(racine, "data", "catalogue.json"), "utf8"));
const entetes = { "Accept": "application/vnd.github+json", "User-Agent": "site-hack-consoles" };
if (process.env.GITHUB_TOKEN) entetes.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function api(chemin) {
  const r = await fetch(`https://api.github.com/${chemin}`, { headers: entetes });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${chemin} : HTTP ${r.status}`);
  return r.json();
}

// Fichiers jamais proposés en téléchargement direct (sources, symboles de débogage).
const ignores = /(source|debug|symbols|\.sha256|\.sig|\.asc|\.txt$|\.elf$)/i;

function choisirFichier(assets, motif) {
  const utiles = assets.filter(a => !ignores.test(a.name));
  if (motif) {
    for (const partie of motif.split("|")) {
      const re = new RegExp(partie, "i");
      const a = utiles.find(x => re.test(x.name));
      if (a) return a;
    }
  }
  return utiles[0] || null;
}

const sortie = [];
const problemes = [];
for (const o of catalogue) {
  const res = { ...o };
  delete res.fichier;
  if (!o.depot) { sortie.push(res); continue; }
  try {
    const depot = await api(`repos/${o.depot}`);
    if (!depot) { problemes.push(`${o.nom} : dépôt ${o.depot} introuvable`); continue; }
    res.depot = depot.full_name;
    res.archive = depot.archived;
    res.etoiles = depot.stargazers_count;
    res.pageDepot = depot.html_url;
    let rel = await api(`repos/${depot.full_name}/releases/latest`);
    if (!rel) {
      const liste = await api(`repos/${depot.full_name}/releases?per_page=1`);
      rel = liste && liste[0];
    }
    if (rel) {
      res.version = rel.tag_name;
      res.date = (rel.published_at || rel.created_at || "").slice(0, 10);
      res.pageVersion = rel.html_url;
      const f = choisirFichier(rel.assets || [], o.fichier);
      if (f) { res.telechargement = f.browser_download_url; res.nomFichier = f.name; res.taille = f.size; }
    } else {
      res.date = (depot.pushed_at || "").slice(0, 10);
    }
    sortie.push(res);
    process.stdout.write(".");
  } catch (e) {
    problemes.push(`${o.nom} : ${e.message}`);
    sortie.push(res);
  }
}

const genere = new Date().toISOString();
await writeFile(join(racine, "data", "outils.js"),
  `// Généré par scripts/maj-outils.mjs le ${genere}. Ne pas modifier à la main.\n` +
  `window.OUTILS_MAJ = ${JSON.stringify(genere)};\nwindow.OUTILS = ${JSON.stringify(sortie, null, 1)};\n`, "utf8");
console.log(`\n${sortie.length} outils écrits dans data/outils.js`);
if (problemes.length) { console.log("Problèmes :"); for (const p of problemes) console.log(" - " + p); }
