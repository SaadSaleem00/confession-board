import Wall from '../components/Wall';
import { getPage } from '../lib/server/confessions';

// Built once and reused for 10 seconds, so a crowd of readers costs the same
// as one.
export const revalidate = 10;

export default async function HomePage() {
  return <Wall firstPage={await getPage()} />;
}
