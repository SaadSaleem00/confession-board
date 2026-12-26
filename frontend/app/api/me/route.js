import { MAX_BIO_LENGTH } from '../../../lib/utils';
import { HttpError, rateLimit, readJson, route } from '../../../lib/server/http';
import { db, getUserId } from '../../../lib/server/supabase';
import { cleanText } from '../../../lib/server/text';

const COLUMNS = 'username, bio, avatar_url, created_at';

export const GET = route(async () => {
  const userId = await getUserId();
  if (!userId) return Response.json({ user: null });

  const { data, error } = await db.from('profiles').select(COLUMNS).eq('id', userId).maybeSingle();
  if (error) throw error;
  return Response.json({ user: data });
});

export const PATCH = route(async (request) => {
  const userId = await getUserId();
  if (!userId) throw new HttpError(401, 'Please log in first');

  const { username, bio } = await readJson(request);
  const updates = {};

  if (username !== undefined) {
    if (typeof username !== 'string' || !/^[A-Za-z0-9_]{3,20}$/.test(username)) {
      throw new HttpError(400, 'Username must be 3-20 characters: letters, numbers, or underscores');
    }
    updates.username = username;
  }
  if (bio !== undefined) {
    if (typeof bio !== 'string') throw new HttpError(400, 'Bio must be text');
    updates.bio = cleanText(bio);
    if (updates.bio.length > MAX_BIO_LENGTH) {
      throw new HttpError(400, `Bio must be ${MAX_BIO_LENGTH} characters or fewer`);
    }
  }
  if (Object.keys(updates).length === 0) throw new HttpError(400, 'Nothing to update');

  await rateLimit(request, 'profile', 20, 15 * 60);

  const { data, error } = await db
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select(COLUMNS)
    .single();
  if (error?.code === '23505') throw new HttpError(409, 'Username already taken');
  if (error) throw error;

  return Response.json({ user: data });
});
