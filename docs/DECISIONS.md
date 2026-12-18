# Decisions

| # | Decision | Reason |
|---|---|---|
| 1 | Direction changed from a 3D exploration game to a premium one-page website | A game was too heavy and too much like homework. A website is faster, easier and more personal. |
| 2 | Vite + React + TypeScript, no framework or router | A single static page needs no SSR or routing. |
| 3 | 3D for the guide, toy box and DC badge | 3D is used where it can be touched and reacts; everything else stays CSS, SVG and GSAP, which keeps the site light. |
| 4 | One shared canvas with drei `View`s | Several 3D moments with a single WebGL context; boxes that are off-screen don't draw. |
| 5 | Rapier for the toy box and badge, lazy-loaded and paused off screen | Real physics makes them satisfying, but its roughly 2 MB WASM must not delay the page. |
| 6 | Procedural mochi instead of a downloaded model | Original, tiny, fully controllable (wobble, blink, blush), and no licensing questions. |
| 7 | GSAP for all animation; no Motion library | One animation system covers timelines, springs and scroll pinning. |
| 8 | Plain CSS, no Tailwind | One stylesheet with tokens is enough for one page. |
| 9 | Fraunces + Bricolage Grotesque | A soft, characterful serif for personality, with a friendly grotesque for reading. Both are OFL and self-hosted. |
| 10 | All copy in `src/content.ts` | Sisis can edit lines without touching components. |
| 11 | oxlint only, no Prettier or CI | Fast, comes with the template, enough for a one-person project. |
| 12 | The site was expanded into a guided tour led by a mochi version of Sisis | The poke interaction was the best part, so presenting the site in person became the core. A Tour / Free roam switch keeps it from nagging. |
| 13 | Tiny external store (`useSyncExternalStore`) instead of a state library | Only guide line, mood, tour mode and secrets are shared; no dependency needed. |
| 14 | Character clips are self-hosted MP4 + WebP posters, not GIFs or hotlinks | Re-encoded clips are 5 to 20 times smaller than GIFs, can pause off screen, and can't break when a host changes. |
| 15 | React Bits pieces vendored only when they need no new dependency | ClickSpark, Magnet and CurvedLoop add polish without adding Motion or other packages. |
| 16 | Pinned compliment scroll replaced by a swipeable note stack | Avoids scroll hijacking and gives her something to do. |
