import { CATEGORIES, MAX_CONFESSION_LENGTH, PENS } from '../../../lib/utils';
import { reviewPost } from '../../../lib/server/ai';
import { COLUMNS, anonymousUsername, getPage } from '../../../lib/server/confessions';
import { HttpError, rateLimit, readJson, route } from '../../../lib/server/http';
import { db, getUserId } from '../../../lib/server/supabase';
import { MESSAGES, findBlockedWord } from '../../../lib/server/rules';
import { cleanText } from '../../../lib/server/text';

const flagged = (reason) => new HttpError(400, `Your confession was flagged: ${reason}`);

// The same answer goes to every visitor, so the CDN can hold it for 10 seconds.
// However many people are reading, the database sees a few queries a minute.
export const GET = route(async (request) => {
  const params = new URL(request.url).searchParams;
  const page = await getPage({ category: params.get('category'), cursor: params.get('cursor') });
  if (!page) throw new HttpError(400, 'Invalid page');

  return Response.json(page, {
    headers: { 'Cache-Control': 'public, max-age=0, s-maxage=10, stale-while-revalidate=30' },
  });
});

export const POST = route(async (request) => {
  const { content, category, pen = 'biro' } = await readJson(request);

  if (typeof content !== 'string') throw new HttpError(400, 'Content is required');
  const text = cleanText(content);
  if (!text) throw new HttpError(400, 'Content cannot be empty');
  if (text.length > MAX_CONFESSION_LENGTH) {
    throw new HttpError(400, `Content must be ${MAX_CONFESSION_LENGTH} characters or fewer`);
  }
  if (category && !CATEGORIES.includes(category)) {
    throw new HttpError(400, `Category must be one of: ${CATEGORIES.join(', ')}`);
  }

  if (!PENS.includes(pen)) throw new HttpError(400, `Pen must be one of: ${PENS.join(', ')}`);

  // First the blocked words, which are instant and free. This comes before the
  // rate limit so rewording a post doesn't use up someone's tries.
  const blocked = findBlockedWord(text);
  if (blocked) throw flagged(`${MESSAGES[blocked.reason]} Change "${blocked.word}" and try again.`);

  await rateLimit(request, 'post', 5, 60);

  // Then the AI, which understands what the words mean together.
  const review = await reviewPost(text);
  if (!review) {
    throw new HttpError(503, "We couldn't check your post just now, so it isn't up yet. Try again in a minute.");
  }
  if (review.verdict !== 'ok') throw flagged(`${MESSAGES[review.verdict]} Reword it and try again.`);

  const { data, error } = await db
    .from('confessions')
    .insert({
      content: text,
      category: category || null,
      pen,
      mood: review.mood,
      anonymous_username: anonymousUsername(),
      user_id: await getUserId(),
    })
    .select(COLUMNS)
    .single();
  if (error) throw error;

  return Response.json(data, { status: 201 });
});
