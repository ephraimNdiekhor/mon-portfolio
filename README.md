# Portfolio Arcade — Ephraim Borseta

Vite + React + TypeScript + three.js. Un personnage voxel avance sur une carte de niveaux au rythme du scroll.

## Commandes
```bash
npm install
npm run dev       # développement
npm run build     # build statique dans dist/
npm run preview   # servir le build
```

## Structure
- `src/content.ts` — tout le texte du CV (à modifier pour mettre à jour le site)
- `src/three/ArcadeWorld.ts` — scène 3D (îles, chemin, checkpoints, caméra, boucle d'animation)
- `src/three/character.ts` — personnage voxel articulé
- `src/hooks/` — scroll → progression, zoom, prefers-reduced-motion
- `src/components/` — HUD, nav à points, zoom, overlay CRT, éléments UI
- `src/sections/` — les 8 sections (Hero → Contact)

## Options d'URL
- `?camera=iso` — caméra isométrique
- `?crt=1` — overlay scanlines CRT

Zoom : boutons, `+` `-` `0`, Ctrl/⌘ + molette, pinch mobile.
