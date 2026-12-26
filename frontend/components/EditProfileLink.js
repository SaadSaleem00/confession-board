'use client';

import Link from 'next/link';
import { useSession } from './SessionProvider';

export default function EditProfileLink({ username }) {
  const { user } = useSession();
  if (user?.username !== username) return null;
  return <Link href="/settings" className="button mt-8">Edit profile</Link>;
}
