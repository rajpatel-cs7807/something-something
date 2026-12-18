# Decisions

| # | Decision | Reason |
|---|---|---|
| 1 | Direction changed from a 3D exploration game to a premium one-page website | A game was too heavy and too much like homework. A website is faster, easier and more personal. |
| 2 | Vite + React + TypeScript, no framework or router | A single static page needs no SSR or routing. |
| 3 | 3D only in the hero, DC badge and closing | 3D is used where it delights; everything else stays CSS, SVG and GSAP, which keeps the site light. |
| 4 | One shared canvas with drei `View`s | Several 3D moments with a single WebGL context; boxes that are off-screen don't draw. |
| 5 | Rapier only for the badge, lazy-loaded separately | Real rope physics makes the badge feel physical, but its roughly 2 MB WASM must not delay the page. |
| 6 | Procedural mochi instead of a downloaded model | Original, tiny, fully controllable (wobble, blink, blush), and no licensing questions. |
| 7 | GSAP for all animation; no Motion library | One animation system covers timelines, springs and scroll pinning. |
| 8 | Plain CSS, no Tailwind | One stylesheet with tokens is enough for five sections. |
| 9 | Fraunces + Bricolage Grotesque | A soft, characterful serif for personality, with a friendly grotesque for reading. Both are OFL and self-hosted. |
| 10 | All copy in `src/content.ts` | Sisis can edit lines without touching components. |
| 11 | oxlint only, no Prettier or CI | Fast, comes with the template, enough for a one-person project. |
