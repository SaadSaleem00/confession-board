'use client';

import { useState } from 'react';
import Link from 'next/link';
import { deleteConfession } from '../lib/api';
import { timeAgo } from '../lib/utils';
import MoodFace from './MoodFace';
import { useSession } from './SessionProvider';

const sizeOf = ({ length }) => (length <= 70 ? 'short' : length <= 220 ? 'medium' : 'long');

// Nobody writes perfectly straight. The angle comes from the note's id, so a
// note always sits the same way.
function placement(id) {
  const seed = parseInt(id.slice(0, 6), 16) || 0;
  return {
    '--tilt': `${((seed % 9) - 4) * 0.55}deg`,
    '--nudge': `${((seed >> 4) % 5) * 5 - 10}px`,
  };
}

export default function Note({ note, isNew = false, alone = false, onDeleted }) {
  const { isMine } = useSession();
  const [step, setStep] = useState('idle'); // idle, confirm, deleting, gone
  const [error, setError] = useState(null);

  async function handleDelete() {
    setStep('deleting');
    setError(null);
    try {
      await deleteConfession(note.id);
      setStep('gone');
      setTimeout(() => onDeleted?.(note.id), 420);
    } catch (err) {
      setError(err.message);
      setStep('idle');
    }
  }

  const text = <p className="hand">{note.content}</p>;

  return (
    <article
      className={`note ${isNew ? 'is-new' : ''} ${step === 'gone' ? 'is-gone' : ''}`}
      data-pen={note.pen}
      data-size={sizeOf(note.content)}
      style={alone ? undefined : placement(note.id)}
    >
      {note.example || alone ? text : <Link href={`/confessions/${note.id}`} prefetch={false} className="block">{text}</Link>}

      <div className="mt-3 flex items-center gap-3 leading-tight">
        <span style={{ color: 'var(--pen)' }}>
          <MoodFace mood={note.mood} />
        </span>
        <div>
          {note.example ? (
            <p className="font-semibold">Example</p>
          ) : (
            <p>
              <span className="font-bold">{note.anonymous_username}</span> was here{' '}
              <time dateTime={note.created_at} suppressHydrationWarning>
                {timeAgo(note.created_at)}
              </time>
            </p>
          )}
          <p className="text-quiet">
            {note.category}
            {isMine(note.id) && step === 'idle' && (
              <button type="button" className="link ml-4 text-ink" onClick={() => setStep('confirm')}>
                Delete
              </button>
            )}
          </p>
        </div>
      </div>

      {(step === 'confirm' || step === 'deleting') && (
        <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2" role="alert">
          <span className="font-semibold">Delete this for good?</span>
          <button type="button" className="button" disabled={step === 'deleting'} onClick={handleDelete}>
            {step === 'deleting' ? 'Deleting…' : 'Delete'}
          </button>
          <button type="button" className="link font-semibold" onClick={() => setStep('idle')}>
            Keep it
          </button>
        </p>
      )}
      {error && <p className="notice mt-3" role="alert">{error}</p>}
    </article>
  );
}
