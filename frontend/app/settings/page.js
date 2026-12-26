'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '../../components/Avatar';
import { useSession } from '../../components/SessionProvider';
import { updateMyProfile, uploadMyAvatar } from '../../lib/api';
import { MAX_BIO_LENGTH } from '../../lib/utils';

function Result({ result }) {
  if (!result) return null;
  return result.error ? (
    <p className="notice" role="alert">{result.error}</p>
  ) : (
    <p className="notice notice-ok" role="status">{result.ok}</p>
  );
}

function ProfileForm({ user, setUser }) {
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setResult(null);
    try {
      setUser(await updateMyProfile({ username, bio }));
      setResult({ ok: 'Changes saved.' });
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid max-w-xl flex-1 gap-5">
      <div>
        <label htmlFor="username" className="font-semibold">Username</label>
        <p id="username-hint" className="mb-2 text-quiet">3 to 20 letters, numbers, or underscores.</p>
        <input
          id="username"
          className="field"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          aria-describedby="username-hint"
          pattern="[A-Za-z0-9_]{3,20}"
          autoComplete="off"
          required
        />
      </div>
      <div>
        <label htmlFor="bio" className="font-semibold">Bio</label>
        <p id="bio-hint" className="mb-2 text-quiet">{MAX_BIO_LENGTH - bio.length} characters left.</p>
        <textarea
          id="bio"
          className="field"
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          aria-describedby="bio-hint"
          maxLength={MAX_BIO_LENGTH}
        />
      </div>
      <Result result={result} />
      <button type="submit" className="button justify-self-start" disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}

function PictureForm({ user, setUser }) {
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSaving(true);
    setResult(null);
    try {
      const { avatar_url } = await uploadMyAvatar(file);
      setUser({ ...user, avatar_url });
      setResult({ ok: 'Picture changed.' });
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid content-start justify-items-start gap-4 md:w-60">
      <Avatar user={user} size={168} />
      <label className="button relative has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={saving}
          onChange={handleFile}
        />
        {saving ? 'Uploading…' : 'Change picture'}
      </label>
      <p className="text-quiet">JPG, PNG, or WebP, up to 2 MB.</p>
      <Result result={result} />
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, ready, setUser } = useSession();

  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  return (
    <main className="page py-12 sm:py-16">
      <h1 className="text-4xl font-bold">Settings</h1>
      {user ? (
        <div className="mt-8 flex flex-col gap-12 md:flex-row">
          <PictureForm user={user} setUser={setUser} />
          <ProfileForm user={user} setUser={setUser} />
        </div>
      ) : (
        <p className="mt-8">Loading your profile…</p>
      )}
    </main>
  );
}
