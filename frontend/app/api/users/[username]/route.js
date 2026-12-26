import { HttpError, route } from '../../../../lib/server/http';
import { db } from '../../../../lib/server/supabase';

export const GET = route(async (request, { params }) => {
  const { username } = await params;
  const { data, error } = await db
    .from('profiles')
    .select('username, bio, avatar_url, created_at')
    .eq('username', username)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'User not found');

  return Response.json({ user: data });
});
