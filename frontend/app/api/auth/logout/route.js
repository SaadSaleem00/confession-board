import { route } from '../../../../lib/server/http';
import { sessionClient } from '../../../../lib/server/supabase';

export const POST = route(async () => {
  const supabase = await sessionClient();
  await supabase.auth.signOut({ scope: 'local' });
  return Response.json({ message: 'Logged out' });
});
