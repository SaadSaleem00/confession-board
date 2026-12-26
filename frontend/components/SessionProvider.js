'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getSession } from '../lib/api';

const LOGGED_OUT = { user: null, posts: [] };
const SessionContext = createContext(null);

// Shares who is logged in, and which notes are theirs, with the whole app.
export default function SessionProvider({ children }) {
  const [session, setSession] = useState(LOGGED_OUT);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const next = await getSession().catch(() => LOGGED_OUT);
    setSession(next);
    setReady(true);
    return next.user;
  }, []);

  useEffect(() => {
    // No hint cookie means nobody is logged in, so there is nothing to ask.
    const signedIn = document.cookie.includes('signed_in=1');
    (signedIn ? getSession() : Promise.resolve(LOGGED_OUT))
      .catch(() => LOGGED_OUT)
      .then((next) => {
        setSession(next);
        setReady(true);
      });
  }, []);

  const value = useMemo(
    () => ({
      user: session.user,
      ready,
      refresh,
      isMine: (id) => session.posts.includes(id),
      addPost: (id) =>
        setSession((prev) => (prev.user ? { ...prev, posts: [id, ...prev.posts] } : prev)),
      setUser: (user) => setSession((prev) => ({ ...prev, user })),
    }),
    [session, ready, refresh],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
