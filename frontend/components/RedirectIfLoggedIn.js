'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from './SessionProvider';

export default function RedirectIfLoggedIn() {
  const router = useRouter();
  const { refresh } = useSession();

  useEffect(() => {
    refresh().then((user) => user && router.replace('/'));
  }, [refresh, router]);

  return null;
}
