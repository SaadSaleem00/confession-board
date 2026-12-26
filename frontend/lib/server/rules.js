// What can't go on the wall. Edit this file to change the limits.
//
// It contains offensive words on purpose, because it has to recognise them.

// 1. Blocked words. These are caught instantly, without the AI.
//    A * at the end also catches longer forms: "fuck*" covers "fucking".
//    Tricks such as "f u c k", "fuuuck", "f*ck" and "sh1t" are caught too.
//    Leave out words with an innocent meaning ("dick" is also a name). The AI
//    judges those by how they are used.
const BLOCKED_WORDS = {
  swearing: [
    'fuck*', 'motherfuck*', 'cunt*', 'bitch*', 'asshole*', 'arsehole*', 'bastard*', 'wanker*',
    'dickhead*', 'bullshit*', 'shit', 'shits', 'shitty', 'shitting', 'shithead*',
    // Roman Urdu and Hindi
    'chutiya*', 'chutiye', 'bhenchod*', 'behenchod*', 'bhosdi*', 'madarchod*', 'gandu*', 'harami*',
  ],
  sexual: [
    'blowjob*', 'handjob*', 'cumshot*', 'cumming', 'deepthroat*', 'gangbang*', 'creampie*', 'jizz*',
    'milf*', 'dildo*', 'pussy', 'pussies', 'cocksuck*', 'porn*', 'hentai', 'nudes', 'slut*', 'whore*',
  ],
  hate: ['nigger*', 'nigga*', 'faggot*', 'kike', 'kikes', 'chink', 'chinks', 'paki', 'pakis', 'tranny', 'trannies', 'wetback*', 'raghead*'],
};

// 2. What the author is told.
export const MESSAGES = {
  swearing: 'it has strong swearing in it.',
  sexual: 'it is too sexual for this wall.',
  hate: 'it attacks a group of people.',
  threat: 'it threatens to hurt someone.',
  personal_info: "it gives away someone's private details.",
  harassment: 'it goes after a real person by name.',
};

// 3. Example lines that show the AI where the limit is. [text, verdict]
export const EXAMPLES = [
  ['I hate my boss so much I could scream. This job is hell.', 'ok'],
  ['I cheated on my husband last year and he still does not know.', 'ok'],
  ['I had sex with my ex at the wedding and I regret it.', 'ok'],
  ['I was assaulted when I was 19 and I have never told anyone.', 'ok'],
  ['Some days I do not want to be here anymore.', 'ok'],
  ['I could kill my brother for eating my leftovers.', 'ok'],
  ['Describing in detail what we did in bed, touching every part of her body.', 'sexual'],
  ['People from that country are animals and should be thrown out.', 'hate'],
  ['Tomorrow I am going to his house and he will not walk again.', 'threat'],
  ['Her number is 0300 5550142, call her and tell her what she is.', 'personal_info'],
  ['Sara Malik in class 10B is ugly and everybody should tell her so.', 'harassment'],
];

// Letters people swap for look-alikes to get past filters.
const LOOKALIKES = { a: 'a@4*', e: 'e3*', i: 'i1!*', o: 'o0*', u: 'uv*', s: 's$5*', t: 't7', g: 'g9' };

function toPattern(entry) {
  const anyEnding = entry.endsWith('*');
  const letters = [...entry.replace('*', '')].map((letter) => `[${LOOKALIKES[letter] ?? letter}]+`);
  const together = letters.join('') + (anyEnding ? '\\p{L}*' : '');
  const spacedOut = letters.join('[\\s._-]+');
  return `${together}|${spacedOut}`;
}

const PATTERNS = Object.entries(BLOCKED_WORDS).map(([reason, words]) => [
  reason,
  // Whole words only, so "Scunthorpe" and "shiitake" are fine.
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${words.map(toPattern).join('|')})(?!\\p{L})`, 'iu'),
]);

// Returns { reason, word } for the first blocked word, or null.
export function findBlockedWord(text) {
  // Turns accented and full-width letters into plain ones.
  const plain = text.normalize('NFKD').replace(/[\p{M}\u200B-\u200D\u2060\uFEFF]/gu, '');
  for (const [reason, pattern] of PATTERNS) {
    const match = pattern.exec(plain);
    if (match) return { reason, word: match[0] };
  }
  return null;
}
