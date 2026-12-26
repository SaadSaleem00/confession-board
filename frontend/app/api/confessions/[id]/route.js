import { COLUMNS, isUuid, toPublic } from '../../../../lib/server/confessions';
import { HttpError, route } from '../../../../lib/server/http';
import { db, getUserId } from '../../../../lib/server/supabase';

async function findConfession(params) {
  const { id } = await params;
  if (!isUuid(id)) throw new HttpError(404, 'Confession not found');

  const { data, error } = await db.from('confessions').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Confession not found');
  return data;
}

export const GET = route(async (request, { params }) => {
  const confession = await findConfession(params);
  return Response.json(toPublic(confession, await getUserId()));
});

export const DELETE = route(async (request, { params }) => {
  const viewerId = await getUserId();
  if (!viewerId) throw new HttpError(401, 'Please log in first');

  const confession = await findConfession(params);
  if (confession.user_id !== viewerId) {
    throw new HttpError(403, 'You can only delete your own confessions');
  }

  const { error } = await db
    .from('confessions')
    .delete()
    .eq('id', confession.id)
    .eq('user_id', viewerId);
  if (error) throw error;

  return Response.json({ message: 'Confession deleted' });
});
