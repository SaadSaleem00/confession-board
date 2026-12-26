'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Note from './Note';

export default function SingleNote({ note }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-4xl [&_.note]:[--text-size:clamp(1.9rem,1.2rem+2.6vw,3.1rem)]">
      <Note note={note} alone onDeleted={() => router.push('/')} />
      <button type="button" className="link mt-6 min-h-11 font-semibold" onClick={copyLink}>
        {copied ? 'Link copied' : 'Copy link'}
      </button>
    </div>
  );
}
