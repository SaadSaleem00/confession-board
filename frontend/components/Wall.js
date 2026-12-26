'use client';

import { useEffect, useRef, useState } from 'react';
import { getConfessions } from '../lib/api';
import { CATEGORIES } from '../lib/utils';
import Composer from './Composer';
import Note from './Note';

// Shown, and labelled as examples, only while the wall is nearly empty.
const EXAMPLES = [
  { id: '000005', pen: 'marker', mood: 'funny', category: 'Work', content: "I've said \"great question\" to buy time in every meeting since 2019." },
  { id: '000043', pen: 'lipstick', mood: 'happy', category: 'Relationships', content: 'I still have his hoodie. I told him I lost it.' },
  { id: '000027', pen: 'biro', mood: 'sad', category: 'Life', content: "I moved to a new city and told everyone back home that I love it. I eat lunch in my car most days. It's getting better, slowly, but I don't know how to say it was ever bad." },
  { id: '000011', pen: 'pencil', mood: 'neutral', category: 'School', content: 'I never read the book. I got an A on the essay.' },
  { id: '000038', pen: 'marker', mood: 'angry', category: 'Work', content: 'It was me. I unplugged the office speaker.' },
  { id: '000052', pen: 'biro', mood: 'funny', category: 'Funny', content: 'My neighbour thinks I jog every morning. I walk to the corner, wait four minutes, and run back.' },
].map((note) => ({ ...note, example: true }));
const NEARLY_EMPTY = 6;

export default function Wall({ firstPage }) {
  const [category, setCategory] = useState(null);
  const [notes, setNotes] = useState(firstPage.items);
  const [next, setNext] = useState(firstPage.next);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newId, setNewId] = useState(null);
  const top = useRef(null);
  const latest = useRef(0); // ignores answers to requests that were replaced

  // The page itself may have been saved a while ago, so check for newer notes.
  useEffect(() => {
    const ticket = ++latest.current;
    getConfessions()
      .then((page) => {
        if (ticket !== latest.current) return;
        setNotes(page.items);
        setNext(page.next);
      })
      .catch(() => {}); // the notes already on screen are fine
  }, []);

  async function load(nextCategory, cursor) {
    const ticket = ++latest.current;
    setLoading(true);
    setError(null);
    try {
      const page = await getConfessions({ category: nextCategory, cursor });
      if (ticket !== latest.current) return;
      setNotes((prev) => (cursor ? [...prev, ...page.items] : page.items));
      setNext(page.next);
    } catch (err) {
      if (ticket === latest.current) setError(err.message);
    } finally {
      if (ticket === latest.current) setLoading(false);
    }
  }

  function choose(nextCategory) {
    setCategory(nextCategory);
    load(nextCategory);
  }

  function handlePosted(note) {
    latest.current++;
    setLoading(false);
    setNewId(note.id);
    setNotes((prev) => [note, ...prev]);
    top.current?.scrollIntoView({ block: 'start' });
  }

  const showExamples = !category && !next && notes.length < NEARLY_EMPTY;

  return (
    <main>
      <section className="page pb-10 pt-9 sm:pt-11">
        <h1 id="confession-title" className="scrawl mb-7 -rotate-1 text-[2.1rem] sm:text-5xl">
          What are you not telling anyone?
        </h1>
        <Composer onPosted={handlePosted} />
      </section>

      <div className="trim" ref={top} />

      <section className="page pt-7" aria-label="The wall">
        <div role="group" aria-label="Show confessions about" className="mb-10 flex flex-wrap gap-x-7">
          {[null, ...CATEGORIES].map((name) => (
            <button
              key={name ?? 'all'}
              type="button"
              className="pick"
              aria-pressed={category === name}
              onClick={() => choose(name)}
            >
              {name ?? 'Everything'}
            </button>
          ))}
        </div>

        {error && (
          <p className="notice mb-8" role="alert">
            {error}{' '}
            <button type="button" className="link" onClick={() => load(category)}>Try again</button>
          </p>
        )}

        {!loading && !error && notes.length === 0 && category && (
          <p className="scrawl py-10 text-3xl">Nobody has owned up to anything here yet.</p>
        )}

        <div className="wall" aria-busy={loading}>
          {notes.map((note) => (
            <Note
              key={note.id}
              note={note}
              isNew={note.id === newId}
              onDeleted={(id) => setNotes((prev) => prev.filter((item) => item.id !== id))}
            />
          ))}
        </div>

        {showExamples && (
          <>
            <p className={`max-w-xl text-xl font-semibold ${notes.length ? 'mb-10 mt-16' : 'mb-10'}`}>
              The wall is nearly clean. These are made-up examples, and they go away as people write.
            </p>
            <div className="wall">
              {EXAMPLES.map((note) => <Note key={note.id} note={note} />)}
            </div>
          </>
        )}

        {next && (
          <button type="button" className="button mt-16" disabled={loading} onClick={() => load(category, next)}>
            {loading ? 'Loading…' : 'Show older confessions'}
          </button>
        )}
      </section>
    </main>
  );
}
