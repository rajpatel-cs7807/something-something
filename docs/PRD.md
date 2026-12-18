# PRD: something something

## Vision
An animated, 3D-accented one-page website that **Sisis** made for **Someone**. It should feel like Sisis is showing her around in person: she gets welcomed, gets shown around, pokes things, the characters react, and she laughs and feels appreciated. It is cute without being childish, polished, playful and lightly flirty. It is not a game.

## Audience
- One reader: Someone (19). She is Sisis's best friend, the DC (Deputy Convener) of Sisis's Instagram, and smarter than Sisis.
- She will probably open it on her phone, so it must also be polished on a laptop.

## The guide
Sisis appears as a glossy 3D mochi with a leaf sprout. It starts large in the hero, shrinks into the bottom-right corner as she scrolls, and grows back in the ending.
- It speaks in short bubbles: a welcome, one intro per section, and reactions to what she does.
- It has seven expressions: happy, joy, smug, shock, shy, sleepy and dizzy.
- **Tour / Free roam** switch (in the nav and in House rules). In free roam, section intros are skipped and only reactions play.
- Every bubble can be closed. Intros never interrupt a reaction.

## Sections
| Section | What happens |
|---|---|
| **Hello** | A short curtain, then huge "something something" type with the guide between the words. Poke it. |
| **House rules** | Four big rules ("Someone is always right", "If Someone is wrong, see rule 2"), and the choice between being shown around and exploring freely. |
| **Toy box** | "SOMEONE" as 3D jelly letter blocks plus a few balls in a physics tray: drag and throw them, tap to make one hop, or shake the box. |
| **Official DC** | A 3D lanyard ID badge on a physics rope that she can drag and fling. |
| **Bubu & Dudu** | A tilting TV. She picks a mood (hug, happy, cute, annoyed, hungry, grumpy, sleepy) and the bears act it out, with a matching line. |
| **Shinchan's corner** | A "Do not press" button. Each press escalates Shinchan; on the third press the button runs away until it can be caught. |
| **Pick one** | Five quick this-or-that pairs with a reaction to each, ending in a diagnosis. Next to it is the "Who's smarter?" dial, which always springs back to Someone. |
| **Just true** | A stack of short appreciation notes she can swipe away. |
| **Bye** | The guide returns full size, says goodbye when poked, and shows how many secrets she found. "Start over". |

**Secrets (5):** poke the guide seven times, type "someone", hold the hero title, catch Shinchan's button, find Dudu peeking in "Just true". The nav counts them and gives hints.

## Content rules
- Refer to her only as **Someone** and to the author only as **Sisis**. No other names.
- Lines are short: teasing, compliments and harmless flirting. No letters, confessions or emotional paragraphs.
- Never invent memories, hobbies, conversations or facts about her.
- All copy lives in `src/content.ts`.
- Bubu is the white female bear, Dudu the brown male bear, and Shinchan is male. Every clip is matched to the emotion of its moment.

## Requirements
- Responsive from 360px phones to large desktops, and touch-friendly.
- Respects `prefers-reduced-motion`: no curtain or entrance animations, still posters instead of clips, and the guide jumps instead of flying. Everything stays usable.
- Keyboard focus is visible; the dial, guide and all controls work with the keyboard.
- Text paints first; three.js, physics and clips load lazily. If WebGL fails, the page still works without the 3D pieces.

## Exclusions
- Games, characters to control, open worlds.
- Jar of notes, shooting stars, gift-box or flower reveals, certificates, letters, voice notes, login puzzles, long forced scroll journeys.
- Anything from the earlier site *something-nothing*.
- Backend, analytics, accounts.
