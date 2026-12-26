import { revalidatePath } from 'next/cache';
import { getConfession, isUuid } from '../../../../lib/server/confessions';
import { HttpError, route } from '../../../../lib/server/http';
import { db, getUserId } from '../../../../lib/server/supabase';

export const GET = route(async (request, { params }) => {
  const confession = await getConfession((await params).id);
  if (!confession) throw new HttpError(404, 'Confession not found');
  return Response.json(confession);
});

export const DELETE = route(async (request, { params }) => {
  const viewerId = await getUserId();
  if (!viewerId) throw new HttpError(401, 'Please log in first');

  const { id } = await params;
  if (!isUuid(id)) throw new HttpError(404, 'Confession not found');

  // The author check is part of the delete itself.
  const { data: deleted, error } = await db
    .from('confessions')
    .delete()
    .eq('id', id)
    .eq('user_id', viewerId)
    .select('id');
  if (error) throw error;

  if (deleted.length === 0) {
    if (await getConfession(id)) throw new HttpError(403, 'You can only delete your own confessions');
    throw new HttpError(404, 'Confession not found');
  }

  // Drop the saved copies now instead of waiting for them to expire.
  revalidatePath('/');
  revalidatePath(`/confessions/${id}`);
  return Response.json({ message: 'Confession deleted' });
});
