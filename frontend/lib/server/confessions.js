import 'server-only';

export const COLUMNS = 'id, content, anonymous_username, category, mood, created_at, user_id';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (id) => UUID.test(id);

// user_id must never reach the client, because it would reveal who wrote an
// anonymous confession. Clients only learn whether a post is their own.
export function toPublic({ user_id, ...confession }, viewerId) {
  return { ...confession, is_owner: Boolean(viewerId && user_id === viewerId) };
}

const ADJECTIVES = [
  'Silent', 'Hidden', 'Mystic', 'Quiet', 'Lonely', 'Brave', 'Curious',
  'Sleepy', 'Lucky', 'Clever', 'Gentle', 'Wild', 'Bold', 'Shy', 'Witty',
];
const ANIMALS = [
  'Fox', 'Owl', 'Wolf', 'Cat', 'Panda', 'Tiger', 'Bear', 'Hawk',
  'Otter', 'Raven', 'Lion', 'Dolphin', 'Rabbit', 'Falcon', 'Deer',
];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// For example "SilentFox42"
export function anonymousUsername() {
  return `${pick(ADJECTIVES)}${pick(ANIMALS)}${Math.floor(Math.random() * 100)}`;
}
