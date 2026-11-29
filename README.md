# DELWii — The Business Growth Experience

Cinematic scroll site for DELWii (Gonda, UP). Next.js 16 · TypeScript · Tailwind 4 · GSAP ScrollTrigger · Lenis · React Three Fiber · MapLibre GL.

```
npm install
npm run dev        # http://localhost:3010
npm run build
```

## Journey
1. **Opening** — logo only + scroll-driven growth graph (`components/GrowthGraph.tsx`), then *WE ARE DELWii.*
2. **Gonda map** — real OSM data (OpenFreeMap tiles, AWS terrain, no API key), scroll camera through verified places, category picker (`sections/MapSection.tsx`, `lib/mapStyle.ts`).
3. **How it works** — six-stage timeline (`sections/Process.tsx`).
4. **Transformation film** — 10-stage, scroll-scrubbed 3D scene, one continuous camera spline (`three/TransformationScene.tsx`, textures in `three/textures.ts`).
5. Services · Approach · Pricing + exact agreement terms · Final CTA · Enquiry (WhatsApp / email) · Logo-construction finale.

## Editing content
Everything editable is in `config/site.ts`: copy, categories + messages, map places/camera, services, packages, **terms (kept verbatim from `public/docs/delwii-terms-and-conditions.pdf`)**, WhatsApp number and email.

Map places must come from real map data — coordinates in `gondaPlaces` were taken from OpenStreetMap (Overpass).

## Notes
- Selecting a package never creates an agreement or payment; the form only sends an enquiry.
- `?reduced=1` previews the reduced-motion layout.
- Dev-only hooks: `window.__lenis`, `__gsap`, `__ST`, `__progress`, `__scene`.
- Previous version (v1) is backed up in `../delwii-site-v1-backup/`.
