import { redirect } from 'next/navigation';
import { sessionClient } from '../../../lib/server/supabase';

// GitHub sends the visitor back here with a one-time code.
export async function GET(request) {
  const code = request.nextUrl.searchParams.get('code');
  if (!code) redirect('/login?error=1');

  const supabase = await sessionClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) console.error('GitHub sign-in failed:', error.message);
  redirect(error ? '/login?error=1' : '/');
}
