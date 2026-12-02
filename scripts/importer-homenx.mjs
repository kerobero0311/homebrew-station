// Synchronise le catalogue de Homebrew Station avec la boutique de HomeNX+ (projets liés).
// Tout ce que propose HomeNX+ doit aussi être disponible ici :
//   • chaque appli de la boutique HomeNX+ absente du catalogue y est ajoutée (même dépôt GitHub officiel) ;
//   • chaque outil présent dans les deux reçoit "homenx": "<id boutique>" (badge « Dans HomeNX+ » sur le site) ;
//   • data/homenx.js garde la liste des ressources HomeNX+ (pages, scripts, guides) pour la page homenx.html.
// Usage : node scripts/importer-homenx.mjs [chemin de boutique.html]
//         puis node scripts/maj-outils.mjs (versions et liens de téléchargement)
// Par défaut, la boutique est lue dans le dossier voisin ../HomeNXPlus/docs/boutique.html,
// sinon sur le site en ligne https://kerobero0311.github.io/HomeNXPlus/boutique.html.
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const local = process.argv[2] || join(racine, "..", "HomeNXPlus", "docs", "boutique.html");
const html = existsSync(local)
  ? await readFile(local, "utf8")
  : await (await fetch("https://kerobero0311.github.io/HomeNXPlus/boutique.html")).text();
const ligne = html.split("\n").find((l) => l.startsWith("const CAT ="));
if (!ligne) throw new Error("Catalogue HomeNX+ introuvable dans boutique.html (ligne « const CAT = »).");
const CAT = JSON.parse(ligne.replace(/^const CAT = /, "").replace(/;\s*$/, ""));

// Rayons HomeNX+ → catégories Homebrew Station
const RAYONS = {
  films: "Multimédia", musique: "Multimédia", enjeu: "Système & performances",
  outils: "Fichiers & transfert", manettes: "Manettes & réseau", hack: "Système & performances", homenx: "Personnalisation",
};
const CAS = { activitylog: "Système & performances", smm: "Personnalisation", sphaira: "Menus & boutiques homebrew", appstore: "Menus & boutiques homebrew" };
// Dépôts déjà couverts ici par un autre dépôt (fork maintenu) : on ne les ajoute pas en double.
const EQUIVALENTS = { "cathery/sys-con": "sys-con", "nagaa95/sphaira": "sphaira" };

const fichierCat = join(racine, "data", "catalogue.json");
const catalogue = JSON.parse(await readFile(fichierCat, "utf8"));
const parDepot = new Map(catalogue.filter((o) => o.depot).map((o) => [o.depot.toLowerCase(), o]));
const ajoutes = [], lies = [];

for (const a of CAT.applis) {
  if (!a.depot || a.depot === "local") continue;
  const existant = parDepot.get(a.depot.toLowerCase()) || catalogue.find((o) => o.id === EQUIVALENTS[a.depot.toLowerCase()]);
  if (existant) { existant.homenx = a.id; lies.push(existant.id); continue; }
  let id = a.id;
  if (catalogue.some((o) => o.id === id)) id = `${a.id}-nx`;
  const o = {
    id, nom: a.nom, depot: a.depot, consoles: ["switch"],
    categorie: CAS[a.id] || RAYONS[a.cat] || "Système & performances",
    description: a.texte, homenx: a.id,
  };
  if (a.site) o.site = a.site;
  if (a.fichier) o.fichier = a.fichier;
  catalogue.push(o);
  parDepot.set(a.depot.toLowerCase(), o);
  ajoutes.push(id);
}

// Les menus HOME d'origine de HomeNX+ (crédits de base) : SwitchU et HomeNX.
for (const b of CAT.base_credits || []) {
  const m = (b.lien || "").match(/github\.com\/([^/]+\/[^/#?]+)$/);
  if (!m || !/SwitchU|homenx/i.test(m[1]) || parDepot.has(m[1].toLowerCase())) continue;
  const id = m[1].split("/")[1].toLowerCase();
  catalogue.push({ id, nom: b.nom, depot: m[1], consoles: ["switch"], categorie: "Personnalisation", description: `${b.role} (auteur : ${b.auteur}).`, homenx: "base" });
  ajoutes.push(id);
}

await writeFile(fichierCat, JSON.stringify(catalogue, null, 1) + "\n");
await writeFile(join(racine, "data", "homenx.js"), "// Généré par scripts/importer-homenx.mjs. Ne pas modifier à la main.\nwindow.HOMENX = " + JSON.stringify({
  version: CAT.version, note: CAT.note,
  rayons: CAT.categories.map((c) => ({ id: c.id, nom: c.nom, texte: c.texte, applis: CAT.applis.filter((a) => a.cat === c.id).map((a) => ({ id: a.id, nom: a.nom, texte: a.texte, depot: a.depot, auteur: a.auteur || "", lancement: a.lancement || "" })) })),
}, null, 1) + ";\n");
console.log(`Boutique HomeNX+ ${CAT.version} : ${CAT.applis.length} applis. Ajoutées : ${ajoutes.length} (${ajoutes.join(", ") || "aucune"}). Déjà présentes : ${lies.length}.`);
