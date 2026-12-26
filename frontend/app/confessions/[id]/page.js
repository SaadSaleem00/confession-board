import Link from 'next/link';
import { notFound } from 'next/navigation';
import SingleNote from '../../../components/SingleNote';
import { getConfession } from '../../../lib/server/confessions';

// Each note's page is built on its first visit, then reused.
export const revalidate = 60;
export const generateStaticParams = () => [];

export const metadata = {
  title: 'A confession',
  // Keeps confessions out of search results, so a deleted one doesn't linger.
  robots: { index: false },
};

export default async function ConfessionPage({ params }) {
  const note = await getConfession((await params).id);
  if (!note) notFound();

  return (
    <main className="page py-10 sm:py-16">
      <SingleNote note={note} />
      <Link href="/" className="button mt-14">Read the rest of the wall</Link>
    </main>
  );
}
