import Link from 'next/link';

export const metadata = { title: 'Not found' };

export default function NotFound() {
  return (
    <main className="page py-16">
      <h1 className="scrawl -rotate-1 text-4xl sm:text-5xl">Somebody scrubbed this off.</h1>
      <p className="mt-5 max-w-lg text-xl">
        The page was deleted, or the link is wrong. Everything else is still on the wall.
      </p>
      <Link href="/" className="button mt-8">Back to the wall</Link>
    </main>
  );
}
