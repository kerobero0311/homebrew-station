// En-tête, pied de page et petites fonctions communes à toutes les pages.
(function () {
  const pages = [
    ["index.html", "Accueil"],
    ["switch.html", "Switch"],
    ["3ds.html", "3DS"],
    ["dsi-ds.html", "DSi / DS"],
    ["wii-wiiu.html", "Wii / Wii U"],
    ["outils.html", "Tous les outils"],
    ["securite.html", "Sécurité"],
    ["faq.html", "FAQ"]
  ];
  const ici = location.pathname.split("/").pop() || "index.html";
  const nav = pages.map(([href, nom]) =>
    `<a href="${href}"${href === ici ? ' aria-current="page"' : ""}>${nom}</a>`).join("");

  document.body.insertAdjacentHTML("afterbegin", `
    <header class="entete"><div class="conteneur">
      <a class="logo" href="index.html"><span class="logo-icone" aria-hidden="true">✦</span>Homebrew Station</a>
      <button class="menu-bouton" aria-expanded="false" aria-controls="nav">Menu</button>
      <nav class="nav" id="nav" aria-label="Navigation principale">${nav}</nav>
    </div></header>`);

  document.body.insertAdjacentHTML("beforeend", `
    <footer class="pied"><div class="conteneur">
      <div>
        <strong>Homebrew Station</strong>
        <p>Guide en français pour installer des homebrews sur les consoles Nintendo que tu possèdes.
        Les outils sont téléchargés directement depuis les pages officielles de leurs auteurs.</p>
        <p><strong>Ni jeux, ni ROM, ni clés, ni BIOS ici.</strong> Le piratage est illégal et n'est pas couvert par ce site.</p>
      </div>
      <div><strong>Consoles</strong><ul>
        <li><a href="switch.html">Nintendo Switch</a></li><li><a href="3ds.html">Nintendo 3DS / 2DS</a></li>
        <li><a href="dsi-ds.html">DSi, DS et DS Lite</a></li><li><a href="wii-wiiu.html">Wii et Wii U</a></li></ul></div>
      <div><strong>Aide</strong><ul>
        <li><a href="outils.html">Catalogue des outils</a></li><li><a href="securite.html">Sauvegardes et sécurité</a></li>
        <li><a href="faq.html">Questions fréquentes</a></li><li><a href="faq.html#legal">Mentions légales</a></li></ul></div>
    </div></footer>`);

  const bouton = document.querySelector(".menu-bouton");
  bouton.addEventListener("click", () => {
    const ouvert = document.getElementById("nav").classList.toggle("ouvert");
    bouton.setAttribute("aria-expanded", ouvert);
  });
})();

// Outils : utilitaires partagés par outils.html et les pages console.
const NOMS_CONSOLES = { switch: "Switch", "3ds": "3DS", dsi: "DSi", ds: "DS", wiiu: "Wii U", wii: "Wii", pc: "PC" };

function echapper(t) {
  return String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function tailleLisible(o) {
  if (!o) return "";
  if (o < 1024 * 1024) return Math.max(1, Math.round(o / 1024)) + " Ko";
  return (o / 1024 / 1024).toFixed(o < 10 * 1024 * 1024 ? 1 : 0).replace(".", ",") + " Mo";
}
function dateLisible(d) {
  if (!d) return "";
  const [a, m, j] = d.split("-");
  return `${j}/${m}/${a}`;
}

function carteOutil(o) {
  const consoles = (o.consoles || []).map(c => `<span class="etiquette">${NOMS_CONSOLES[c] || c}</span>`).join("");
  const meta = [];
  if (o.version) meta.push(`<span>Version <strong>${echapper(o.version)}</strong></span>`);
  if (o.date) meta.push(`<span>${o.version ? "Sortie le" : "Mis à jour le"} ${dateLisible(o.date)}</span>`);
  if (o.taille) meta.push(`<span>${tailleLisible(o.taille)}</span>`);
  const badges = [];
  if (o.essentiel) badges.push('<span class="etiquette ok">Essentiel</span>');
  if (o.archive) badges.push('<span class="etiquette attention" title="Le dépôt n\'est plus mis à jour, mais l\'outil fonctionne toujours">Archivé</span>');
  const actions = [];
  if (o.telechargement) actions.push(`<a class="bouton petit" href="${echapper(o.telechargement)}" rel="noopener" title="${echapper(o.nomFichier)}">Télécharger ${echapper(o.nomFichier ? o.nomFichier.split(".").pop().toUpperCase() : "")}</a>`);
  if (o.site) actions.push(`<a class="bouton petit ${o.telechargement ? "secondaire" : ""}" href="${echapper(o.site)}" rel="noopener" target="_blank">Site officiel</a>`);
  if (o.pageDepot) actions.push(`<a class="bouton petit secondaire" href="${echapper(o.pageVersion || o.pageDepot)}" rel="noopener" target="_blank">GitHub</a>`);
  return `<article class="carte outil" id="outil-${echapper(o.id)}">
    <div class="outil-tete"><h3>${echapper(o.nom)}</h3><div>${badges.join(" ")}</div></div>
    <div class="meta">${meta.join("")}</div>
    <p class="description">${echapper(o.description)}</p>
    <div class="consoles">${consoles}</div>
    <div class="actions">${actions.join("")}</div>
  </article>`;
}

// Remplit tout élément <div data-outils="switch" data-essentiels> avec les outils correspondants.
document.addEventListener("DOMContentLoaded", () => {
  if (!window.OUTILS) return;
  document.querySelectorAll("[data-outils]").forEach(el => {
    const ids = el.dataset.ids ? el.dataset.ids.split(",") : null;
    let liste = window.OUTILS;
    if (ids) liste = ids.map(id => liste.find(o => o.id === id)).filter(Boolean);
    else {
      const c = el.dataset.outils;
      liste = liste.filter(o => o.consoles.includes(c));
      if ("essentiels" in el.dataset) liste = liste.filter(o => o.essentiel);
    }
    el.innerHTML = liste.map(carteOutil).join("");
  });
  document.querySelectorAll("[data-version]").forEach(el => {
    const o = window.OUTILS.find(x => x.id === el.dataset.version);
    if (o && o.version) el.textContent = o.version;
  });
  document.querySelectorAll("[data-maj]").forEach(el => {
    if (window.OUTILS_MAJ) el.textContent = new Date(window.OUTILS_MAJ).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  });
});
