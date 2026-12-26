import { notFound } from 'next/navigation';
import Avatar from '../../../components/Avatar';
import EditProfileLink from '../../../components/EditProfileLink';
import { getProfile } from '../../../lib/server/profiles';

export async function generateMetadata({ params }) {
  return { title: (await params).username };
}

export default async function ProfilePage({ params }) {
  const profile = await getProfile((await params).username);
  if (!profile) notFound();

  const joined = new Date(profile.created_at).toLocaleDateString('en', {
    year: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

  return (
    <main className="page flex flex-col gap-8 py-12 sm:flex-row sm:py-16">
      <Avatar user={profile} size={168} />
      <div className="min-w-0 max-w-2xl">
        <h1 className="break-words text-4xl font-bold leading-tight">{profile.username}</h1>
        <p className="mt-1 text-quiet">Here since {joined}</p>
        <div data-pen="biro" className="mt-5">
          <p className="hand">{profile.bio || 'Has nothing to say about themselves.'}</p>
        </div>
        <EditProfileLink username={profile.username} />
      </div>
    </main>
  );
}
