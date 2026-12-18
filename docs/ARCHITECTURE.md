# Architecture

## Stack
| Concern | Choice |
|---|---|
| Build | Vite + TypeScript |
| UI | React 19, plain CSS (`src/index.css`) |
| 3D | three, @react-three/fiber, @react-three/drei |
| Physics (toy box, badge) | @react-three/rapier |
| Animation | gsap + @gsap/react, CSS keyframes |
| Small effects | React Bits `ClickSpark`, `Magnet`, `CurvedLoop` (vendored in `src/components/`) |
| Fonts | @fontsource-variable/fraunces (display), @fontsource-variable/bricolage-grotesque (body) |
| Lint | oxlint |

## Structure
```
src/
  main.tsx         entry, font imports
  App.tsx          page order, marquees, guide and the shared 3D stage (lazy)
  content.ts       every user-facing string and clip
  store.ts         tiny external store: guide line/mood, tour mode, secrets; say(), useIntro()
  motion.ts        GSAP plugin registration, reduced-motion flag
  useNear.ts       on-screen check that pauses physics
  index.css        design tokens and all styles
  guide/           Guide (fixed mochi + bubble, flight between slots), Nav (map, tour switch, secrets)
  sections/        Hero, Rules, Toys, DC, Bears, Shinchan, Picks (+ Meter), Truths, Bye
  components/      Clip (looping MP4 + poster), vendored React Bits pieces
  scene/
    index.tsx      Stage (single <Canvas>), GuideView, ToysView, BadgeView, lighting
    Mochi.tsx      procedural mochi: wobble shader, moods, blink, poke
    Toys.tsx       letter blocks and balls in a Rapier tray
    Badge.tsx      lanyard badge: rope joints, canvas-drawn card face
public/media/      character clips (MP4) and their WebP posters
```

## How it works
- **One WebGL context:** `Stage` renders a single fixed, transparent `<Canvas>` with `View.Port`. Each 3D moment is a drei `<View>` tied to a DOM box. Events come from `#root` through `eventSource`.
- **Guide flight:** the guide is a fixed box. On scroll it interpolates between the hero slot (`#guide-home`), a corner dock, and the ending slot (`#guide-end`). The View follows that box.
- **Talking:** sections call `useIntro(ref, line)`, which fires once when the section crosses the middle of the screen. Interactions call `say(line, mood)` directly.
- **Lazy loading:** `scene/` is a separate chunk loaded after first paint. Rapier (the largest dependency) is shared by the `Toys` and `Badge` chunks and only loads when one of those sections is near. Physics pauses off screen.
- **Clips:** short muted MP4s (about 10 to 240 KB each) instead of GIFs. They only play while visible and show their poster under reduced motion.
- **Failure:** an error boundary hides the guide and 3D if WebGL fails; all content stays in the DOM.

## Design tokens
Ink `#2a1d3a`, milk `#f3effb`, periwinkle `#8e9cff`, butter `#ffd66b`, mint `#7fd8b4`, coral `#ff8f7a`, lilac `#c8a6ff`, night `#1f1838`. Each section has its own ground colour. Sections are stacked sheets with rounded shoulders. Display type is Fraunces (soft and wonky axes on); body type is Bricolage Grotesque.

## Assets
- Fonts: SIL Open Font License.
- React Bits components: MIT + Commons Clause.
- Bubu & Dudu and Shinchan clips in `public/media/` are fan clips of characters owned by their creators. They are used for this private, non-commercial gift only, and must not be redistributed or used commercially.
