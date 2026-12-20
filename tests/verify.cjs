/* eslint-disable no-console */
"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");
const vm = require("vm");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

let passed = 0;
let failed = 0;
function check(cond, label, detail) {
  if (cond) {
    passed++;
    console.log("  ✅ " + label);
  } else {
    failed++;
    console.log("  ❌ " + label + (detail ? " → " + detail : ""));
  }
}

const html = read("index.html");
const sw = read("sw.js");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.error("Script inline introuvable dans index.html");
  process.exit(1);
}
const inlineScript = scriptMatch[1];

console.log("\n1. Syntaxe JS");
const tmpScript = path.join(os.tmpdir(), "plumequest4e-inline.js");
fs.writeFileSync(tmpScript, inlineScript, "utf8");
for (const [label, file] of [["script inline index.html", tmpScript], ["sw.js", path.join(ROOT, "sw.js")]]) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
    check(true, "node --check : " + label);
  } catch (e) {
    check(false, "node --check : " + label, String(e.stderr || e.message));
  }
}
fs.unlinkSync(tmpScript);

console.log("\n2. Manifeste & icônes PWA");
let manifest = null;
try {
  manifest = JSON.parse(read("manifest.webmanifest"));
  check(true, "manifest.webmanifest est un JSON valide");
} catch (e) {
  check(false, "manifest.webmanifest est un JSON valide", e.message);
}
if (manifest) {
  check(manifest.display === "standalone", 'display: "standalone"');
  check(JSON.stringify(manifest.display_override) === JSON.stringify(["fullscreen", "standalone"]), 'display_override: ["fullscreen", "standalone"]');
  check(manifest.orientation === "any", 'orientation: "any" (mobile + tablette)');
  check(manifest.theme_color === "#b91c48" && manifest.background_color === "#fbf6ee", "palette chaude distincte dans le manifeste");
  const sizes = (manifest.icons || []).map((i) => i.sizes);
  check(sizes.includes("192x192") && sizes.includes("512x512"), "icônes 192 & 512 déclarées");
}
function pngInfo(file) {
  const b = fs.readFileSync(path.join(ROOT, file));
  if (b.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), bytes: b.length };
}
for (const [f, dim] of [["icon-192.png", 192], ["icon-512.png", 512], ["apple-touch-icon.png", 180]]) {
  const info = fs.existsSync(path.join(ROOT, f)) ? pngInfo(f) : null;
  check(info && info.w === dim && info.h === dim && info.bytes > 1024, `${f} : PNG ${dim}×${dim} > 1 Ko`, info ? JSON.stringify(info) : "absent");
}
check(fs.existsSync(path.join(ROOT, ".nojekyll")), ".nojekyll présent");
check(fs.existsSync(path.join(ROOT, "README.md")), "README.md présent");

console.log("\n3. Service Worker");
check(/const CACHE_NAME = "plumequest4e-pwa-v\d+";/.test(sw), "CACHE_NAME versionné");
check(sw.includes("skipWaiting()") && sw.includes("clients.claim()"), "skipWaiting() + clients.claim()");
check(/Network-First/.test(sw) && /fetch\(new Request\(req, \{ cache: "no-cache" \}\)\)/.test(sw), "Network-First pour navigations HTML");
check(/Cache-First/.test(sw) && /caches\.match\(req\)/.test(sw), "Cache-First pour icônes/manifeste");
check(/reg\.update\(\)/.test(inlineScript) && /controllerchange/.test(inlineScript) && /hadController/.test(inlineScript), "reg.update() + reload unique gardé par hadController");
const swVer = (sw.match(/plumequest4e-pwa-(v\d+)/) || [])[1];
const appVer = (inlineScript.match(/APP_VERSION = "(v\d+)"/) || [])[1];
check(swVer && swVer === appVer, `version SW (${swVer}) = APP_VERSION (${appVer})`);

console.log("\n4. Autonomie hors-ligne & règles CSS / UX");
const urls = (html.match(/https?:\/\/[^\s"'<>)]+/g) || []).filter((u) => u !== "http://www.w3.org/2000/svg");
check(urls.length === 0, "aucune URL réseau externe dans index.html", urls.join(", "));
check(!/<script[^>]+src=/i.test(html) && !/<link[^>]+stylesheet/i.test(html), "aucun script/CSS externe");
check(/\.hidden \{ display: none !important; \}/.test(html), ".hidden { display: none !important; } présent");
check(/#write-input \{ font-size: 16px !important; \}/.test(html), "#write-input en 16 px (anti-zoom iOS)");
check(/env\(safe-area-inset-bottom\)/.test(html), "safe-area-inset-bottom sur la barre basse");
check(/@media \(prefers-color-scheme: dark\)/.test(html), "mode sombre (prefers-color-scheme: dark)");
check(/touch-action: manipulation/.test(html) && /-webkit-tap-highlight-color: transparent/.test(html), "touch-action + tap-highlight");
check(!/toast/i.test(html), "aucune occurrence de « toast »");
check(!/(window\.confirm|window\.prompt|(?<![.\w])confirm\(|(?<![.\w])prompt\()/.test(inlineScript), "aucun window.confirm / window.prompt");
check(html.normalize("NFC") === html, "index.html normalisé en Unicode NFC (accents propres)");

console.log("\n5. Extraction & intégrité du contenu pédagogique (sandbox VM)");
const hookedScript = inlineScript.replace(
  /\n\s*\/\/ Initialisation[\s\S]*?\}\)\(\);\s*$/,
  "\n    window.__PQ__ = { MODULES, ALL_QUESTIONS, EXCERPTS, SPRINT_ITEMS, TRAPS_QUESTIONS, BADGES, normalizeFrenchInput };\n  })();"
);
const fakeEl = () => ({
  textContent: "",
  innerHTML: "",
  value: "",
  disabled: false,
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  setAttribute() {},
  addEventListener() {},
  focus() {},
  setSelectionRange() {},
  style: {}
});
const sandbox = {
  window: {
    addEventListener() {},
    matchMedia: () => ({ matches: false }),
    navigator: {},
    scrollTo() {},
    location: { reload() {} }
  },
  document: {
    getElementById: fakeEl,
    querySelectorAll: () => [],
    body: { classList: { add() {}, remove() {}, toggle() {} } },
    documentElement: {},
    addEventListener() {}
  },
  localStorage: { getItem: () => null, setItem() {} },
  sessionStorage: { getItem: () => null, setItem() {} },
  navigator: { userAgent: "node" },
  console,
  Math,
  Date,
  Set,
  Map,
  Array,
  Object,
  JSON,
  Number,
  String,
  Boolean,
  RegExp,
  parseFloat,
  isNaN,
  setInterval: () => 0,
  clearInterval() {},
  setTimeout: () => 0,
  requestAnimationFrame() {}
};
sandbox.window.document = sandbox.document;
vm.runInNewContext(hookedScript, sandbox);
const PQ = sandbox.window.__PQ__;

check(PQ.MODULES.length === 8, "8 modules / 8 royaumes", PQ.MODULES.length);
const stages = PQ.MODULES.flatMap((m) => m.stages);
check(stages.length === 24 && PQ.MODULES.every((m) => m.stages.length === 3), "24 étapes (3 par royaume)");
check(stages.every((s) => s.questions.length === 4), "4 questions par étape");
check(PQ.ALL_QUESTIONS.length === 96, "96 questions", PQ.ALL_QUESTIONS.length);
check(new Set(PQ.ALL_QUESTIONS.map((q) => q.id)).size === 96, "96 identifiants uniques");
check(new Set(PQ.ALL_QUESTIONS.map((q) => q.prompt)).size === 96, "96 énoncés uniques");
check(PQ.MODULES.every((m) => new Set(m.stages.flatMap((s) => s.questions.map((q) => q.type))).size === 4), "chaque royaume mélange qcm, match, write et order");
check(PQ.MODULES.every((m) => m.sheet.rules.length === 5 && m.sheet.traps.length === 3), "8 grimoires × (5 règles + 3 pièges)");
check(PQ.SPRINT_ITEMS.length === 24, "24 items Sprint Plume", PQ.SPRINT_ITEMS.length);
check(new Set(PQ.SPRINT_ITEMS.map((i) => i.a)).size === 24, "24 réponses Sprint strictement distinctes");
check(PQ.TRAPS_QUESTIONS.length === 16, "16 Pièges de 4e", PQ.TRAPS_QUESTIONS.length);
check(PQ.BADGES.length === 10, "10 sceaux / badges", PQ.BADGES.length);

// Vérification unicité des paires match
const matchDup = [];
for (const q of PQ.ALL_QUESTIONS.filter((x) => x.type === "match")) {
  const lefts = q.pairs.map((p) => p[0]);
  const rights = q.pairs.map((p) => p[1]);
  if (new Set(lefts).size !== 4 || new Set(rights).size !== 4 || q.pairs.length !== 4) {
    matchDup.push(q.id);
  }
}
check(matchDup.length === 0, "toutes les questions match ont 4 paires strictement distinctes", matchDup.join(", "));

// Vérification des QCM
const badQcm = PQ.ALL_QUESTIONS.filter(
  (q) => q.type === "qcm" && (!Array.isArray(q.choices) || q.choices.length < 3 || typeof q.answer !== "number" || q.answer < 0 || q.answer >= q.choices.length)
);
check(badQcm.length === 0, "tous les QCM ont un index de réponse valide", badQcm.map((q) => q.id).join(", "));

// Vérification des extraits littéraires référencés
const badExcerpts = PQ.ALL_QUESTIONS.filter((q) => q.excerpt && !PQ.EXCERPTS[q.excerpt]);
check(badExcerpts.length === 0, "toutes les références q.excerpt existent dans EXCERPTS", badExcerpts.map((q) => q.id).join(", "));
check(Object.keys(PQ.EXCERPTS).length >= 8, "au moins 8 extraits littéraires / cartes d'analyse", Object.keys(PQ.EXCERPTS).length);

console.log("\n6. Vérification des questions écrites (write) & normalisation française");
const writeQs = PQ.ALL_QUESTIONS.filter((q) => q.type === "write");
const badWrite = [];
for (const q of writeQs) {
  if (!Array.isArray(q.answers) || q.answers.length < 1 || !q.displayAnswer) {
    badWrite.push(q.id + " (structure)");
    continue;
  }
  for (const a of q.answers) {
    if (!PQ.normalizeFrenchInput(a)) badWrite.push(q.id + " (réponse vide)");
  }
  if (!q.answers.map(PQ.normalizeFrenchInput).includes(PQ.normalizeFrenchInput(q.displayAnswer))) {
    badWrite.push(q.id + " (displayAnswer absent de answers)");
  }
}
check(badWrite.length === 0, `100 % des questions write valides (${writeQs.length})`, badWrite.join(" | "));

// Tests unitaires normalizeFrenchInput (préserve les accents !)
check(PQ.normalizeFrenchInput("  Qu’Elle  ") === "qu'elle", "normalizeFrenchInput('  Qu’Elle  ') === \"qu'elle\"");
check(PQ.normalizeFrenchInput("OÙ") === "où", "normalizeFrenchInput('OÙ') préserve l'accent grave");
check(PQ.normalizeFrenchInput("plus   tôt") === "plus tôt", "normalizeFrenchInput('plus   tôt') réduit les espaces et garde ê/ô");
check(PQ.normalizeFrenchInput("ou") !== PQ.normalizeFrenchInput("où"), "normalizeFrenchInput distingue 'ou' et 'où'");
check(PQ.normalizeFrenchInput("épithète") !== PQ.normalizeFrenchInput("epithete"), "normalizeFrenchInput préserve les accents sur 'épithète'");

console.log(`\nRésumé : ${passed} réussites, ${failed} échecs.`);
process.exit(failed > 0 ? 1 : 0);
