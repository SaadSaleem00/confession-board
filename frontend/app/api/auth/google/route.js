import { HttpError, rateLimit, readJson, route } from '../../../../lib/server/http';
import { sessionClient } from '../../../../lib/server/supabase';

// Receives the signed token from Google's sign-in button and starts a session.
export const POST = route(async (request) => {
  const { credential, nonce } = await readJson(request);
  if (typeof credential !== 'string' || typeof nonce !== 'string') {
    throw new HttpError(400, 'Invalid sign-in request');
  }
  await rateLimit(request, 'login', 20, 15 * 60);

  const supabase = await sessionClient();
  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: credential,
    nonce,
  });
  if (error) {
    console.error('Google sign-in failed:', error.message);
    throw new HttpError(401, 'Google sign-in failed. Please try again.');
  }
  return Response.json({ message: 'Signed in' });
});
