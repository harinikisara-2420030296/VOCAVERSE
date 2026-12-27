# VocaVerse Asset Requirements

## 1. Required Exact Brand Logo (User-Supplied)
- **File path**: `public/images/vocaverse-logo.webp`
- **Requirement**: Must be the exact user-supplied VocaVerse icon (blue rounded-square icon, open white book, blue letter V, yellow star, yellow bookmark, circular checkmark).
- **Current status**: Slot wired in `src/components/VocaVerseLogo.tsx` and `src/app/layout.tsx` metadata (`icons`), awaiting upload of `public/images/vocaverse-logo.webp` into the workspace. No replacement logo has been invented.

## 2. Visual Reference Images (Optional Customization)
If you would like to supply your 3 reference illustrations for raster backdrop blending:
- `public/images/ref-cozy-girl.webp` — Cozy girl studying in bedroom reference
- `public/images/ref-india-room.webp` — Indian floral & architectural illustration reference
- `public/images/ref-paris-room.webp` — Paris-inspired illustration reference

## 3. Character & Environment Animation System
- Implemented today via layered, Framer Motion-animated SVG components (`src/components/CompanionCharacter.tsx` and `src/components/CountryEnvironmentScene.tsx`) covering all 16 companion states, 10 country rooms, swappable outfits/headphones/room items, and 5 seasonal overlays with `prefers-reduced-motion` support.
- External `.riv` (Rive) or `.json` (Lottie) character state bundles can be mounted inside `CompanionCharacter` by mapping the `CompanionState` enum (`IDLE` through `PRONUNCIATION`) to state machine inputs.
