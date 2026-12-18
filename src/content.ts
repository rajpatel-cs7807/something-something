// Every word on the site lives here. Only two names exist: Someone and Sisis.
import type { Mood, SecretId } from './store'

export const site = {
  title: 'something something',
  byline: 'made by Sisis, for Someone',
}

export const sections = [
  { id: 'hello', label: 'Hello' },
  { id: 'rules', label: 'House rules' },
  { id: 'toys', label: 'Toy box' },
  { id: 'dc', label: 'Official DC' },
  { id: 'bears', label: 'Bubu & Dudu' },
  { id: 'shinchan', label: "Shinchan's corner" },
  { id: 'picks', label: 'Pick one' },
  { id: 'truths', label: 'Just true' },
  { id: 'bye', label: 'Bye' },
] as const

export const arrival = { line: 'Someone, hi. One second.' }

/** The guide is Sisis, mochi edition. */
export const guide = {
  name: 'Sisis (mochi edition)',
  welcome: ['Oh! You came. Hi, Someone.', "I'm Sisis. Mochi version. I'll show you around."],
  pokes: [
    'Hi. Yes, this whole thing is for you.',
    'Poke harder, I dare you.',
    "That tickles. Don't stop.",
    'Someone clearly has excellent taste in websites.',
    'Fine. You\'re cute. Happy now?',
    'Okay I am getting dizzy.',
  ],
  dizzy: 'Seven pokes. The room is spinning. Worth it.',
  idle: "Still here? Scroll down, there's more. I made a lot.",
  tourOn: "Tour mode. I'll point things out.",
  tourOff: "Free roam. I'll stay quiet unless you poke something.",
  bubbleClose: 'Hide this',
}

export const hero = {
  hint: 'poke it',
  scroll: 'scroll, slowly',
}

export const rules = {
  heading: 'House rules',
  intro: 'Very official. Legally binding. Mostly.',
  list: [
    { text: 'Poke everything.', note: 'Everything here does something.' },
    { text: 'Someone is always right.', note: 'Even when Sisis has a point.' },
    { text: 'If Someone is wrong, see rule 2.', note: 'Loopholes are closed.' },
    { text: "Don't skip the bears.", note: "They'll know." },
  ],
  choose: 'How do you want to look around?',
  tour: 'Show me around',
  free: "I'll explore myself",
  guideLine: "House rules. You're the DC, so technically you wrote them.",
}

export const toys = {
  heading: 'Toy box',
  sub: 'Your name, in squishy blocks. Throw them around. Tap one to make it jump.',
  shake: 'Shake the box',
  guideLine: 'I made your name out of jelly. Go on, throw it.',
  firstThrow: 'Careful. Those are load-bearing letters.',
  shaken: 'Chaos. Beautiful.',
}

export const dc = {
  heading: 'Official DC.',
  sub: 'Unofficially the smartest person around.',
  body: "Deputy Convener of Sisis's Instagram. The only one who actually reads the rules. Also the only one who wrote them.",
  hint: "Drag the badge. It's yours.",
  guideLine: "Official business. Drag the badge. It's government property.",
  card: {
    name: 'Someone',
    role: 'Deputy Convener',
    org: "Sisis's Instagram",
    rows: [
      ['Clearance', 'Everything'],
      ['Smarter than Sisis', 'Confirmed'],
      ['Status', 'Iconic'],
    ] as const,
  },
}

export type Clip = { src: string; alt: string }
const clip = (name: string, alt: string): Clip => ({ src: `/media/${name}`, alt })

export const bears = {
  heading: 'Bubu & Dudu',
  sub: 'Bubu is the white one. Dudu is the brown one. Tell them how you feel and they handle it.',
  who: { bubu: 'Bubu', dudu: 'Dudu' },
  guideLine: 'Meet Bubu and Dudu. They do moods. Pick one.',
  moods: [
    { label: 'Need a hug', clip: clip('hug', 'Dudu hugging Bubu'), line: 'Dudu is delivering one. On behalf of Sisis.' },
    { label: 'Happy', clip: clip('dudu-dance', 'Dudu dancing'), line: "Dudu is dancing because you're here. That's the whole reason." },
    { label: 'Feeling cute', clip: clip('bubu-blush', 'Bubu blushing'), line: 'Bubu gets it. You always look like this.' },
    { label: 'Annoyed', clip: clip('slipper', 'Bubu throwing a slipper at Dudu'), line: 'Bubu handles annoying people. Sisis included.' },
    { label: 'Hungry', clip: clip('ramen', 'Bubu and Dudu eating noodles'), line: 'Eat something. Deputy Conveners need snacks.' },
    { label: 'Grumpy', clip: clip('dudu-grumpy', 'Dudu sulking under a blanket'), line: 'Grumpy is allowed. Dudu will sit with you.' },
    { label: 'Sleepy', clip: clip('sleepy', 'Bubu and Dudu falling asleep'), line: 'Go to sleep, Someone. This website will wait.' },
  ],
  guideReact: ['Good choice.', 'They practised that one.', 'Dudu is trying his best.', 'Bubu is the boss, obviously.'],
  peek: clip('bubu-giggle', 'Bubu giggling'),
  peekLine: 'Bubu thinks you’re funny.',
}

export const shinchan = {
  heading: "Shinchan's corner",
  sub: 'He was told to behave. He did not listen.',
  button: 'Do not press',
  pressed: 'Pressed anyway',
  guideLine: 'Shinchan is a bad influence. Do not press his button.',
  steps: [
    { clip: clip('shin-dance', 'Shinchan dancing'), line: 'He has been waiting all day for someone to press that.', react: 'I said do not press it.', mood: 'shock' as Mood },
    { clip: clip('shin-kissy', 'Shinchan making a kissy face'), line: 'Shinchan has noticed Someone. Sisis would like a word.', react: 'Excuse me, Shinchan?', mood: 'shock' as Mood },
    { clip: clip('shin-blush', 'Shinchan blushing'), line: "Now he's shy. Look what you did.", react: 'Okay, that one is kind of cute.', mood: 'shy' as Mood },
  ],
  runaway: 'Shinchan moved the button. Of course he did.',
  caught: { clip: clip('shin-starry', 'Shinchan starry-eyed'), line: "You caught it. He's impressed. Everyone usually is.", react: 'Fastest DC in the west.', mood: 'joy' as Mood },
  poster: clip('shin-dance', 'Shinchan dancing'),
}

export const picks = {
  heading: 'Quick, pick one',
  sub: 'No wrong answers. Some funnier answers.',
  pairs: [
    { a: 'Sunrise', b: 'Sunset', ra: 'A morning person. Terrifying. Respect.', rb: 'Golden hour. Correct answer.' },
    { a: 'Chai', b: 'Coffee', ra: 'Strong choice. Like you.', rb: 'Strong choice. Like you.' },
    { a: 'Cats', b: 'Dogs', ra: 'Bubu and Dudu are bears, so technically, wrong.', rb: 'Bubu and Dudu are bears, so technically, wrong.' },
    { a: 'Reply fast', b: 'Leave on read', ra: 'Sisis would like that in writing.', rb: 'Sisis knew it. Sisis always knew it.' },
    { a: 'Be right', b: 'Be nice', ra: 'You already are both. Pick harder ones.', rb: 'You already are both. Pick harder ones.' },
  ],
  result: {
    title: 'Diagnosis',
    line: 'Dangerously likeable. Smarter than Sisis. No cure.',
    again: 'Pick again',
  },
  guideLine: 'Quick questions. I will judge every answer. Lovingly.',
}

export const meter = {
  heading: "Who's smarter?",
  sub: 'Drag the needle. Prove Sisis wrong. Or right. Mostly right.',
  left: 'Sisis',
  right: 'Someone',
  verdicts: [
    'The data has spoken.',
    'Nice try. Gravity disagrees.',
    'The needle has a mind of its own. A correct one.',
    'Science is very sure about this.',
    'Okay, now you’re just enjoying the spring.',
  ],
  attempts: 'Attempts to prove otherwise:',
  guideLine: "Here's the important question.",
}

export const truths = {
  heading: 'Things that are just true',
  sub: 'Swipe them away. They come back. Like facts do.',
  lines: [
    'You are the smart one. It is documented.',
    'Annoyingly easy to like.',
    'Excellent taste. See: this website.',
    'DC energy, all day.',
    'Teasing you is way too fun.',
    'A little reminder that you are pretty awesome.',
    'That’s the list. For now.',
  ],
  next: 'Next one',
  guideLine: 'These are all true. I checked twice.',
  dudu: clip('dudu-shocked', 'Dudu, surprised'),
  duduLine: 'You found Dudu hiding. He was waiting for you.',
}

export const secrets: Record<SecretId, { title: string; hint: string }> = {
  poke: { title: 'Dizzy mochi', hint: 'Poke the guide a lot.' },
  name: { title: 'Name typer', hint: 'Type your own name.' },
  button: { title: 'Button catcher', hint: "Catch Shinchan's button." },
  dudu: { title: 'Dudu finder', hint: 'Someone is peeking somewhere.' },
  hold: { title: 'Patient one', hint: 'Hold the big title.' },
}
export const secretsUi = {
  label: 'Secrets',
  found: 'Secret found',
  nameLine: 'You typed your own name. Iconic.',
  holdLine: 'Okay, that took commitment.',
}

export const bye = {
  heading: "That's the tour, Someone.",
  line: 'Sisis tried to make something impressive. Someone is still smarter.',
  note: 'Thanks for poking around. Come back whenever.',
  secrets: (n: number, total: number) =>
    n === total ? `You found all ${total} secrets. Obviously.` : `You found ${n} of ${total} secrets. The rest are still hiding.`,
  again: 'Start over',
  hug: clip('hug', 'Dudu hugging Bubu'),
  guideLine: 'Okay that was everything. Poke me goodbye.',
  goodbye: 'See? Smarter than Sisis. And cuter. Bye, Someone.',
  signature: '— Sisis',
}

export const marquee = {
  a: 'poke everything ✦ Someone is always right ✦ ',
  b: 'Bubu ✦ Dudu ✦ Shinchan ✦ and you ✦ ',
}
