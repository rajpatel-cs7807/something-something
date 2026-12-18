# Architecture

## Stack
| Concern | Choice |
|---|---|
| Build | Vite + TypeScript |
| UI | React 19, plain CSS (`src/index.css`) |
| 3D | three, @react-three/fiber, @react-three/drei |
| Physics (badge rope only) | @react-three/rapier |
| Animation | gsap + @gsap/react (ScrollTrigger for the pinned section) |
| Fonts | @fontsource-variable/fraunces (display), @fontsource-variable/bricolage-grotesque (body) |
| Lint | oxlint |

## Structure
```
src/
  main.tsx         entry, font imports
  App.tsx          page order + the shared 3D stage (lazy)
  content.ts       every user-facing string
  motion.ts        GSAP plugin registration, reduced-motion flag
  index.css        design tokens and all styles
  sections/        Hero, DC, Meter, Truths, Closing (DOM sections)
  scene/
    index.tsx      Stage (single <Canvas>), MochiView, BadgeView, studio lighting
    Mochi.tsx      procedural glossy mochi with wobble shader, blink, poke
    Badge.tsx      lanyard badge: Rapier rope joints, canvas-drawn card face
```

## 3D approach
- **One WebGL context:** `Stage` renders a single fixed, transparent `<Canvas>` with `View.Port`. Each 3D moment is a drei `<View>` placed in the DOM, and only draws inside that element's box. The canvas has `pointer-events: none`; events come from `#root` through `eventSource`.
- **Lazy loading:** `scene/` is a separate chunk, loaded after first paint. `Badge` (Rapier WASM, the largest dependency) is its own nested lazy chunk.
- **No external downloads:** reflections come from drei `Lightformer`s, the mochi is procedural geometry, and the badge face is drawn on a canvas once fonts are ready.
- **Failure:** an error boundary around the stage hides the 3D pieces if WebGL fails; all content remains in the DOM.
- **Desktop badge:** its View covers the whole section so the card can swing anywhere. On mobile the View sits in the layout flow with `touch-action: none`.

## Design tokens
Ink `#2b1a3d`, milk lilac `#f6f0ff`, bubblegum `#ff7eb6`, butter `#ffd66b`, mint `#8fe3c9`, plum `#6b3d7a`. Display type is Fraunces (soft and wonky axes on); body type is Bricolage Grotesque.

## Assets
No third-party models, images or audio are used. The only external assets are the fonts, both under the SIL Open Font License.
