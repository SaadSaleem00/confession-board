'use client';

import { useState } from 'react';
import { createConfession } from '../lib/api';
import { CATEGORIES, MAX_CONFESSION_LENGTH } from '../lib/utils';
import PenPicker from './PenPicker';
import { useSession } from './SessionProvider';

const FLAGGED = /^Your confession was flagged:\s*/;

export default function Composer({ onPosted }) {
  const { user, addPost } = useSession();
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Life');
  const [pen, setPen] = useState('marker');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState(null);
  const left = MAX_CONFESSION_LENGTH - content.length;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!content.trim()) {
      setError('The wall needs a few words first.');
      return;
    }
    setPosting(true);
    try {
      const note = await createConfession({ content, category, pen });
      setContent('');
      addPost(note.id);
      onPosted(note);
    } catch (err) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="composer" data-pen={pen}>
      <div className="write slab">
        <textarea
          id="confession"
          className="hand"
          aria-labelledby="confession-title"
          aria-describedby="confession-left"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={MAX_CONFESSION_LENGTH}
          placeholder="Write it here. Your name stays off it."
        />
      </div>

      <div className="tools">
        <PenPicker value={pen} onChange={setPen} />

        <div className="grid gap-4">
          <fieldset className="flex flex-wrap items-center gap-x-5">
            <legend className="float-left mr-1 flex min-h-11 items-center">It&apos;s about</legend>
            {CATEGORIES.map((name) => (
              <label key={name} className="pick">
                <input
                  type="radio"
                  name="category"
                  value={name}
                  checked={category === name}
                  onChange={() => setCategory(name)}
                />
                {name}
              </label>
            ))}
          </fieldset>

          {error && (
            <p className="notice" role="alert">
              {FLAGGED.test(error)
                ? `This can't go on the wall. ${error.replace(FLAGGED, '')}`
                : error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="submit" className="button" disabled={posting}>
              {posting ? 'Checking it…' : 'Write it on the wall'}
            </button>
            <p className="max-w-80 leading-snug text-quiet">
              {user
                ? 'Only you can delete it later.'
                : 'Log in first if you might want to delete it later.'}
            </p>
          </div>
        </div>
      </div>

      <div className="roll" style={{ '--used': content.length / MAX_CONFESSION_LENGTH }}>
        <div className="roll-bar" />
        <div className="roll-sheet">
          <span id="confession-left">
            <b className="block">{left}</b>
            <span className="sr-only">characters </span>left
          </span>
        </div>
        <div className="roll-paper" />
      </div>
    </form>
  );
}
