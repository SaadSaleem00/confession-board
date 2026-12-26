import Link from 'next/link';
import GoogleButton from '../../components/GoogleButton';

export const dynamic = 'force-dynamic';

// GitHub sign-in only appears once it is switched on in Supabase.
async function isGitHubEnabled() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
      cache: 'no-store',
    });
    return Boolean((await res.json()).external?.github);
  } catch {
    return false;
  }
}

export default async function LoginPage({ searchParams }) {
  const [{ error }, githubEnabled] = await Promise.all([searchParams, isGitHubEnabled()]);

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-text">
            C
          </span>
          <span className="font-display text-lg font-bold tracking-tight">Confession Board</span>
        </Link>
        <h1 className="mt-6 text-2xl font-bold">Welcome</h1>
        <p className="mt-1 text-sm text-text-muted">Log in or create an account in one click.</p>
      </div>

      <div className="card space-y-4 p-6">
        {error && <p className="alert-error">Sign-in didn&apos;t work. Please try again.</p>}
        <GoogleButton />
        {githubEnabled && (
          // A plain link, because this address redirects to GitHub.
          <a href="/auth/github" className="btn-secondary mx-auto flex h-10 w-80 max-w-full">
            Continue with GitHub
          </a>
        )}
        <p className="text-center text-xs text-text-muted">
          You get a random username. Your name and email are never shown to other users.
        </p>
      </div>
    </main>
  );
}
