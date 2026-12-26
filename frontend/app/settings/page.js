'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, updateMyProfile, uploadMyAvatar } from '../../lib/api';
import { MAX_BIO_LENGTH } from '../../lib/utils';

function Placeholder({ username }) {
  const letter = (username || '?').charAt(0).toUpperCase();
  return (
    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-accent text-3xl font-semibold text-accent-text">
      {letter}
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Section A — profile fields
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);
  const [profileErr, setProfileErr] = useState(null);

  // Section B — avatar
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState(null);
  const [avatarErr, setAvatarErr] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const me = await getCurrentUser().catch(() => null);
      if (cancelled) return;
      if (!me) {
        router.push('/login');
        return;
      }
      setUser(me);
      setUsername(me.username || '');
      setBio(me.bio || '');
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setProfileSaving(true);
    try {
      const updates = {};
      if (username !== user.username) updates.username = username;
      if (bio !== (user.bio || '')) updates.bio = bio;

      if (Object.keys(updates).length === 0) {
        setProfileMsg('No changes to save.');
        setProfileSaving(false);
        return;
      }

      const updated = await updateMyProfile(updates);
      setUser(updated);
      setProfileMsg('Profile updated.');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setProfileSaving(false);
    }
  }

  function choosePicture(file) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0] || null;
    setAvatarMsg(null);
    setAvatarErr(null);
    choosePicture(file);
  }

  async function handleAvatarUpload(e) {
    e.preventDefault();
    if (!selectedFile) {
      setAvatarErr('Choose a file first.');
      return;
    }
    setAvatarMsg(null);
    setAvatarErr(null);
    setAvatarSaving(true);
    try {
      const { avatar_url } = await uploadMyAvatar(selectedFile);
      setUser((prev) => ({ ...prev, avatar_url }));
      choosePicture(null);
      setAvatarMsg('Profile picture updated.');
    } catch (err) {
      setAvatarErr(err.message);
    } finally {
      setAvatarSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-10">
        <p className="text-text-muted">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Settings</h1>
        <Link href="/" className="muted-link text-sm">
          ← Back
        </Link>
      </header>

      {/* Section A — Edit profile */}
      <section className="card mb-6 p-6">
        <h2 className="mb-4 text-lg font-semibold">Edit profile</h2>
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div>
            <label className="label">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div>
            <label className="label">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, MAX_BIO_LENGTH))}
              rows={3}
              className="input-field resize-y"
            />
            <p className="mt-1 text-right text-xs text-text-muted">
              {bio.length}/{MAX_BIO_LENGTH}
            </p>
          </div>

          {profileErr && <p className="alert-error">{profileErr}</p>}
          {profileMsg && <p className="alert-success">{profileMsg}</p>}

          <button type="submit" disabled={profileSaving} className="btn-primary">
            {profileSaving ? 'Saving…' : 'Save'}
          </button>
        </form>
      </section>

      {/* Section B — Profile picture */}
      <section className="card mb-6 p-6">
        <h2 className="mb-4 text-lg font-semibold">Profile picture</h2>
        <form onSubmit={handleAvatarUpload} className="space-y-4">
          <div className="flex items-center gap-5">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Preview"
                className="h-24 w-24 rounded-full object-cover ring-2 ring-accent"
              />
            ) : user.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatar_url}
                alt="Current avatar"
                className="h-24 w-24 rounded-full object-cover ring-2 ring-border"
              />
            ) : (
              <Placeholder username={user.username} />
            )}

            <div className="flex-1">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="block w-full text-sm text-text-muted file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-border file:bg-transparent file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-text hover:file:bg-border/40"
              />
              <p className="mt-1.5 text-xs text-text-muted">JPG, PNG, or WebP. Max 2MB.</p>
            </div>
          </div>

          {avatarErr && <p className="alert-error">{avatarErr}</p>}
          {avatarMsg && <p className="alert-success">{avatarMsg}</p>}

          <button
            type="submit"
            disabled={avatarSaving || !selectedFile}
            className="btn-primary"
          >
            {avatarSaving ? 'Uploading…' : 'Upload'}
          </button>
        </form>
      </section>
    </main>
  );
}
