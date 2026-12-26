import 'server-only';

import { CATEGORIES } from '../utils';
import { db } from './supabase';

// user_id is left out on purpose. It must never reach a visitor, because it
// would reveal who wrote an anonymous confession.
export const COLUMNS = 'id, content, anonymous_username, category, mood, pen, created_at';

const PAGE_SIZE = 24;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CURSOR = /^(\d{4}-\d\d-\d\dT[\d:.]+(?:Z|\+00:00))_([0-9a-f-]{36})$/i;
export const isUuid = (id) => UUID.test(id);

// One page of the wall, newest first. The cursor is the last note already seen,
// so page 1,000 costs the same as page 1 and new posts never cause repeats.
// Returns null if the category or cursor is invalid.
export async function getPage({ category, cursor } = {}) {
  if (category && !CATEGORIES.includes(category)) return null;

  let query = db
    .from('confessions')
    .select(COLUMNS)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(PAGE_SIZE + 1);
  if (category) query = query.eq('category', category);

  if (cursor) {
    const [, time, id] = CURSOR.exec(cursor) ?? [];
    if (!time || !isUuid(id)) return null;
    query = query
      .lte('created_at', time)
      .or(`created_at.lt."${time}",and(created_at.eq."${time}",id.lt.${id})`);
  }

  const { data, error } = await query;
  if (error) throw error;

  const items = data.slice(0, PAGE_SIZE);
  const last = items.at(-1);
  return {
    items,
    next: data.length > PAGE_SIZE ? `${last.created_at}_${last.id}` : null,
  };
}

export async function getConfession(id) {
  if (!isUuid(id)) return null;
  const { data, error } = await db.from('confessions').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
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
