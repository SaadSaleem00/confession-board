import { redirect } from 'next/navigation';
import { sessionClient } from '../../../lib/server/supabase';

// Sends the visitor to GitHub. They come back to /auth/callback.
export async function GET(request) {
  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: { redirectTo: new URL('/auth/callback', request.nextUrl.origin).href },
  });
  redirect(error ? '/login?error=1' : data.url);
}
