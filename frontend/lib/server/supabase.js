import 'server-only';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

// Full database access. Server only: it bypasses Row Level Security.
export const db = createClient(url, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export function setSignedInHint(store, signedIn) {
  store.set('signed_in', signedIn ? '1' : '', {
    path: '/',
    sameSite: 'lax',
    maxAge: signedIn ? 400 * 24 * 60 * 60 : 0,
  });
}

// Handles the visitor's login session. Cookies are httpOnly, so scripts running
// in the page can never read them.
export async function sessionClient() {
  const store = await cookies();
  return createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        for (const { name, value, options } of items) store.set(name, value, options);

        // The page can't read the session cookies, so leave it a harmless hint.
        // Without the hint it skips asking who is logged in, which keeps
        // logged-out visitors on cached pages only.
        const session = items.filter(({ name }) => /-auth-token(\.\d+)?$/.test(name));
        if (session.length === 0) return;
        setSignedInHint(store, session.some(({ value }) => value));
      },
    },
  });
}

// Returns the logged-in user's id, or null. The token signature is verified.
export async function getUserId() {
  const supabase = await sessionClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
}
