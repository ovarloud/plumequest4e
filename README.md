# PlumeQuest 4e — Odyssée Français 4e avec Plume

Application web éducative gamifiée dans un univers de **carnet de voyage littéraire et d'atelier d'enluminure**, avec la chouette lettrée **Plume**, conçue pour réviser **l'intégralité du programme officiel français de Français de 4e** en **plein écran** et **100 % hors-ligne** sur **téléphone et tablette** (avec **plusieurs profils locaux** pour jouer chacune son tour sur la même tablette !).

👉 **Ouvrir l'application :** https://ovarloud.github.io/plumequest4e/

## 🎨 Une identité bien distincte de MathQuest 4e
Pour ne jamais confondre les deux jeux sur l'écran d'accueil comme en jeu :
- **Palette chaude** : parchemin crème, papier ivoire, encre carmin/bordeaux, or ambré et vert sauge (mode sombre « bibliothèque à la bougie » noyer/acajou).
- **Typographie éditoriale** : titres et extraits littéraires en serif classique (`Georgia / Palatino`), consignes lisibles en sans-serif.
- **Mascotte** : **Plume**, petite chouette lettrée ronde portant une plume dorée.
- **Sceau & icône** : médaillon bordeaux & or immédiatement reconnaissable à côté de l'icône bleue de MathQuest 4e.

## 📲 Installer en plein écran sur téléphone ou tablette
- **iPhone / iPad (Safari)** : ouvrir le lien de l'application → appuyer sur **Partager** ⬆️ → **Sur l'écran d'accueil** ➕ → lancer **PlumeQuest 4e** depuis l'icône Plume.
- **Android (Chrome)** : ouvrir le lien → appuyer sur **« 📲 Installer en plein écran »** (ou menu `⋮` → **Installer l'application** / **Ajouter à l'écran d'accueil**).

Ouvrir l'application **une première fois avec du réseau** : ensuite, les 8 royaumes, les grimoires (fiches 30 s) et les défis fonctionnent **100 % sans connexion** (mode avion, trajet en voiture).
Le numéro de version est affiché discrètement en bas de l'onglet **Badges** pour vérifier facilement les mises à jour sur mobile.

## 🗺️ Tout le programme de Français 4e en 8 Royaumes
1. **I · 📜 La Citadelle des Fonctions** — Classes grammaticales, fonctions (sujet, COD, COI, attribut) & expansions du nom
2. **II · 🏰 Le Labyrinthe des Propositions** — Juxtaposition, coordination, subordonnées relatives, complétives & circonstancielles
3. **III · ⏳ L'Horloge des Temps** — Imparfait vs passé simple, plus-que-parfait, conditionnel présent & subjonctif présent
4. **IV · ⚖️ L'Atelier des Accords & Voix** — Participes passés, accords complexes, voix passive & discours rapporté
5. **V · 🪶 Le Cabinet des Homophones** — Homophones de 4e, adverbes en *-emment/-amment*, pluriels particuliers & *-é/-er/-ais*
6. **VI · 🎭 Le Jardin des Figures & Mots** — Figures de style, étymologie, formation des mots, connotations & niveaux de langue
7. **VII · 🌹 Le Théâtre du Lyrisme** — Versification, poésie lyrique, vocabulaire théâtral, *Le Cid*, Molière & *Cyrano*
8. **VIII · 🕯️ Le Manoir du Réel & des Médias** — Réalisme, fantastique, points de vue narratifs & esprit critique face aux médias

## ✨ Contenu & Fonctionnalités
- **24 étapes, 96 questions uniques** (QCM, associations éclair, saisies guidées avec **pavé d'accents français** `é è ê à ç ù î ô œ '`, remises en ordre chronologique ou méthodologique).
- **Extraits littéraires & cartes d'analyse** intégrés directement aux questions (alexandrins, répliques de théâtre, récits fantastiques et réalistes, dépêches de presse).
- **8 grimoires « L'essentiel en 30 secondes »** : 5 règles clés + 3 pièges classiques par royaume.
- **4 défis** : Sprint Plume (60 s, 24 questions flash), Pièges de 4e (Vrai/Faux chrono 2 min, banque de 16 pièges), Grand Défi Français 4e (16 questions, 12 min, note /20) et Atelier « Zéro Faute ».
- **Multi-profils locaux** : changez de joueuse en 1 tap depuis l'en-tête (jusqu'à 4 profils avec prénom & avatar, progression totalement séparée).
- **Gamification** : XP, combos (×1,5 dès 3, ×2 dès 5), série quotidienne, jauge « Niveau 4e », 10 badges silencieux.
- **Mode Confort Voiture (`🚗`)** : texte +15 % et zéro animation (anti mal des transports).
- **Sons synthétiques doux (`🔇`/`🔊`)** via Web Audio API pure (muets par défaut, 0 fichier audio externe).
- **Partage de score** via `navigator.share` (ou copie presse-papiers).

## Fichiers du projet
| Fichier | Rôle |
|---|---|
| `index.html` | Application complète (CSS + JS + SVG embarqués, 0 CDN) |
| `manifest.webmanifest` | Manifeste PWA (standalone / fullscreen, portrait & paysage) |
| `sw.js` | Service Worker : Network-First HTML, Cache-First icônes/manifeste |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Icônes haute résolution de Plume |
| `.nojekyll` | Publication brute sur GitHub Pages |
| `tests/verify.cjs` | Vérification automatique (syntaxe, PWA, hors-ligne, contenu & réponses françaises) |

## Vérifier avant publication
```bash
node tests/verify.cjs
```

## Publier une nouvelle version
L'application est publiée sur **GitHub Pages** : https://ovarloud.github.io/plumequest4e/ (branche `main`, dossier `/`).

1. Incrémenter `APP_VERSION` dans `index.html` **et** `CACHE_NAME` dans `sw.js` (même numéro).
2. `node tests/verify.cjs` doit afficher 0 échec.
3. `git commit -am "…" && git push` → GitHub Pages se met à jour en 1–2 minutes ; l'application se recharge automatiquement à la prochaine ouverture avec du réseau.
