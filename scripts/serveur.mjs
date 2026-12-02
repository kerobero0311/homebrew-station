// Petit serveur local pour tester le site : node scripts/serveur.mjs  →  http://localhost:8080
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, extname, normalize } from "node:path";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
createServer(async (req, res) => {
  let chemin = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (chemin.endsWith("/")) chemin += "index.html";
  const fichier = normalize(join(racine, chemin));
  if (!fichier.startsWith(racine)) { res.writeHead(403); return res.end(); }
  try {
    const contenu = await readFile(fichier);
    res.writeHead(200, { "Content-Type": types[extname(fichier)] || "application/octet-stream" });
    res.end(contenu);
  } catch { res.writeHead(404); res.end("Introuvable"); }
}).listen(process.env.PORT || 8080, () => console.log("Site sur http://localhost:" + (process.env.PORT || 8080)));
