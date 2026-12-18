# Code Rules

These rules are permanent and apply to every change.

## Minimal and efficient code
- Write the minimum code necessary to meet the requirement.
- Never write unnecessary, redundant or duplicate code.
- No overengineering, premature abstractions or unnecessary design patterns.
- Prefer simple, readable, maintainable implementations.
- Reuse existing components and utilities. Don't recreate what the project or a suitable library already provides.
- No unnecessary wrappers, helper functions or config files.

## Libraries and frameworks
- Prefer reliable, established libraries when they reduce complexity (drei, Rapier, GSAP and so on before custom code).
- Check `package.json` before installing anything.
- Add a dependency only when it gives genuine value, and only when the feature that uses it is built.
- Prefer small, well-maintained packages.

## Code quality
- Follow the existing conventions: TypeScript, function components, single quotes, no semicolons.
- Use clear, meaningful names and keep functions and components focused.
- Handle important errors and edge cases: missing WebGL, slow 3D chunks, reduced motion.
- Comment non-obvious logic, math, important decisions and workarounds. Don't write comments that repeat the code.
- Never mention AI, Claude, an assistant or an automated agent in code, comments, docs, UI, metadata, commits or co-author trailers.

## UI/UX and frontend
- Prioritise visual quality, usability, smooth interaction and responsiveness (phone first).
- Use 3D where it can be touched and reacts; prefer CSS, SVG and GSAP for everything else.
- No generic template-like UI. Keep spacing, typography, colours and design language consistent.
- Animations must be intentional and smooth.
- Always consider loading states, performance and `prefers-reduced-motion`.

## 3D specifics
- Add 3D as a drei `<View>` on the shared stage; never create a second `<Canvas>`.
- Lazy-load heavy 3D code and pause physics off screen. Use `useFrame` for per-frame work and never `setState` inside it; mutate refs instead.
- Reuse geometries and materials, and keep scenes small enough for a 60 fps phone.

## Testing
- Keep tests minimal. Test only critical flows: first paint, guide poke and flight, toy throw, badge drag, mood picker, Shinchan button, picks, dial, note swipe, secrets, and mobile layout.
- Verify in a real browser and with `npm run build`. Never write tests just to raise coverage.

## Workflow
- Inspect the relevant code before changing it. Make focused changes and preserve working behaviour.
- No unnecessary refactors.
- Commit only when explicitly asked. Commit messages describe the change and nothing else.
- Keep output and explanations short.

## Guide and content
- Make the guide talk through `say()` / `useIntro()` in `src/store.ts`, never by adding a second speech system.
- Character clips go in `public/media/` as MP4 + WebP poster (re-encoded small), and their emotion must match the moment.
