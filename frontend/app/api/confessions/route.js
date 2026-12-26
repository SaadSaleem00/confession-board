import { CATEGORIES, MAX_CONFESSION_LENGTH } from '../../../lib/utils';
import { reviewPost } from '../../../lib/server/ai';
import { COLUMNS, anonymousUsername, toPublic } from '../../../lib/server/confessions';
import { HttpError, rateLimit, readJson, route } from '../../../lib/server/http';
import { db, getUserId } from '../../../lib/server/supabase';
import { cleanText } from '../../../lib/server/text';

export const GET = route(async () => {
  const viewerId = await getUserId();
  const { data, error } = await db
    .from('confessions')
    .select(COLUMNS)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;

  return Response.json(data.map((row) => toPublic(row, viewerId)));
});

export const POST = route(async (request) => {
  const { content, category } = await readJson(request);

  if (typeof content !== 'string') throw new HttpError(400, 'Content is required');
  const text = cleanText(content);
  if (!text) throw new HttpError(400, 'Content cannot be empty');
  if (text.length > MAX_CONFESSION_LENGTH) {
    throw new HttpError(400, `Content must be ${MAX_CONFESSION_LENGTH} characters or fewer`);
  }
  if (category && !CATEGORIES.includes(category)) {
    throw new HttpError(400, `Category must be one of: ${CATEGORIES.join(', ')}`);
  }

  await rateLimit(request, 'post', 5, 60);

  const review = await reviewPost(text);
  if (!review.safe) {
    throw new HttpError(400, `Your confession was flagged: ${review.reason || 'it breaks the rules'}`);
  }

  const viewerId = await getUserId();
  const { data, error } = await db
    .from('confessions')
    .insert({
      content: text,
      category: category || null,
      mood: review.mood,
      anonymous_username: anonymousUsername(),
      user_id: viewerId,
    })
    .select(COLUMNS)
    .single();
  if (error) throw error;

  return Response.json(toPublic(data, viewerId), { status: 201 });
});
