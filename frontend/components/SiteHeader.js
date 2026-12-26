'use client';

import Link from 'next/link';
import { logout } from '../lib/api';
import Avatar from './Avatar';
import { useSession } from './SessionProvider';

export default function SiteHeader() {
  const { user, ready } = useSession();

  async function handleLogout() {
    await logout().catch(() => {});
    window.location.reload();
  }

  return (
    <header>
      <div className="bg-glaze">
        <div className="page flex min-h-16 items-center justify-between gap-4 py-2">
          <Link href="/" className="flex items-center gap-3 text-xl font-bold leading-none sm:text-2xl">
            <span className="lock" aria-hidden="true" />
            Confession Board
          </Link>

          <nav aria-label="Account" className="flex min-h-11 items-center gap-4 whitespace-nowrap font-semibold sm:gap-6">
            {user && (
              <>
                <Link href={`/profile/${user.username}`} className="flex items-center gap-2" aria-label="Your profile">
                  <Avatar user={user} size={36} />
                  <span className="hidden max-w-40 truncate md:inline">{user.username}</span>
                </Link>
                <Link href="/settings" className="hover:underline">Settings</Link>
                <button type="button" onClick={handleLogout} className="hover:underline">Log out</button>
              </>
            )}
            {ready && !user && <Link href="/login" className="link">Log in</Link>}
          </nav>
        </div>
      </div>
      <div className="trim" />
    </header>
  );
}
