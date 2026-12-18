# PRD: something something

## Vision
A premium, playful one-page website that **Sisis** made for **Someone**. It is cute without being childish, polished, lightly flirty, and easy to get through in a few minutes. 3D is an accent, not the foundation, and the site is not a game.

**Target feelings:** special, appreciated, amused, and impressed ("how did you make this?").

## Audience
- One reader: Someone (19). She is Sisis's best friend, the DC (Deputy Convener) of Sisis's Instagram, and smarter than Sisis.
- She will probably open it on her phone, so it must also be polished on a laptop.

## Experience
Five sections, each with its own composition and one interaction at most:

| Section | What happens |
|---|---|
| **Hero** | Huge "something something" type rises in letter by letter. A glossy 3D mochi sits between the words; its face follows the pointer. Poking it squishes it, makes it blush and brings up a short speech bubble (lines cycle). |
| **Official DC** | A 3D lanyard ID badge (name, role, "Smarter than Sisis: Confirmed") hangs on a physics rope. She can drag and fling it. |
| **Who's smarter?** | A dial between Sisis and Someone. Dragging the needle toward Sisis always springs it back to Someone, with escalating verdicts. Works with the keyboard too. |
| **The short version** | Pinned while scrolling: one big compliment at a time, with the backdrop colour shifting for each. Shown as a static list with reduced motion. |
| **Closing** | The mochi again, one teasing line, a short note, "— Sisis", and a button back to the top. |

## Content rules
- Refer to her only as **Someone** and to the author only as **Sisis**.
- Lines are short: teasing, compliments and harmless flirting. No letters, confessions or emotional paragraphs.
- Never invent memories, hobbies, photos or facts.
- All copy lives in `src/content.ts`.
- Bubu (white female bear), Dudu (brown male bear) and Shinchan (male) are used only if Sisis provides suitable licensed assets, and only where the moment fits. None are used yet.

## Requirements
- Responsive from 360px phones to large desktops.
- Respects `prefers-reduced-motion` (no entrance animation or pinning; the dial still works).
- Keyboard focus is visible, and the dial can be operated by keyboard.
- The page text appears immediately; three.js and physics load lazily afterwards. If WebGL fails, the page still works without the 3D pieces.

## Exclusions
- Games, characters to control, open worlds.
- Jar of notes, shooting stars, gift-box or flower reveals, certificates, letters, voice notes, login puzzles, long forced scroll journeys.
- Anything from the earlier site *something-nothing*.
- Backend, analytics, accounts.
