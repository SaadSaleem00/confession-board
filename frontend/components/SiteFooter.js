'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';

const WALLS = [
  { id: 'pink', name: 'Pink', color: '#f2bfbd' },
  { id: 'mint', name: 'Mint', color: '#b3dac6' },
  { id: 'butter', name: 'Butter', color: '#f3d678' },
  { id: 'blue', name: 'Blue', color: '#afd0e5' },
];

// Settings live as data attributes on <html>, where the CSS reads them.
function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-wall', 'data-lettering'] });
  return () => observer.disconnect();
}

function useSetting(key, fallback) {
  const value = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset[key] || fallback,
    () => fallback,
  );
  const save = (next) => {
    document.documentElement.dataset[key] = next;
    try {
      localStorage.setItem(key, next);
    } catch {
      // Storage is blocked, so the choice lasts until the page is closed.
    }
  };
  return [value, save];
}

export default function SiteFooter() {
  const [wall, setWall] = useSetting('wall', 'pink');
  const [lettering, setLettering] = useSetting('lettering', 'handwritten');

  return (
    <footer className="mt-24">
      <div className="skirting">
        <div className="page flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-7">
          <div role="group" aria-label="Repaint the wall" className="flex items-center gap-4">
            <span className="font-semibold">Repaint the wall</span>
            <span className="flex gap-3">
              {WALLS.map(({ id, name, color }) => (
                <button
                  key={id}
                  type="button"
                  className="swatch"
                  style={{ background: color }}
                  aria-label={name}
                  aria-pressed={wall === id}
                  onClick={() => setWall(id)}
                />
              ))}
            </span>
          </div>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input
              type="checkbox"
              className="h-6 w-6 accent-white"
              checked={lettering === 'plain'}
              onChange={(e) => setLettering(e.target.checked ? 'plain' : 'handwritten')}
            />
            Plain lettering, easier to read
          </label>
          <Link href="/privacy" className="flex min-h-11 items-center font-semibold underline underline-offset-4">Privacy</Link>
        </div>
      </div>
      <div className="floor" aria-hidden="true" />
    </footer>
  );
}
