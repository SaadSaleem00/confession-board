'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { signInWithGoogle } from '../lib/api';
import { useSession } from './SessionProvider';

const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

// Google's own sign-in button. The nonce ties Google's reply to this page, so a
// stolen token can't be replayed.
export default function GoogleButton() {
  const router = useRouter();
  const { refresh } = useSession();
  const container = useRef(null);
  const [error, setError] = useState(null);

  async function setup() {
    const nonce = toHex(crypto.getRandomValues(new Uint8Array(32)));
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce));

    window.google.accounts.id.initialize({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      nonce: toHex(new Uint8Array(digest)),
      callback: async ({ credential }) => {
        setError(null);
        try {
          await signInWithGoogle({ credential, nonce });
          await refresh();
          router.push('/');
        } catch (err) {
          setError(err.message);
        }
      },
    });
    if (container.current) {
      window.google.accounts.id.renderButton(container.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        width: 320,
      });
    }
  }

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={setup}
        onError={() => setError('Could not load Google sign-in. Check your connection or ad blocker.')}
      />
      <div ref={container} className="flex min-h-11 justify-center" />
      {error && <p className="notice" role="alert">{error}</p>}
    </>
  );
}
