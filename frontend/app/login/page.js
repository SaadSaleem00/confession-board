import GoogleButton from '../../components/GoogleButton';
import RedirectIfLoggedIn from '../../components/RedirectIfLoggedIn';

export const metadata = { title: 'Log in' };

// GitHub sign-in only appears once it is switched on in Supabase.
async function isGitHubEnabled() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
      next: { revalidate: 30 },
    });
    return Boolean((await res.json()).external?.github);
  } catch {
    return false;
  }
}

export default async function LoginPage({ searchParams }) {
  const [{ error }, githubEnabled] = await Promise.all([searchParams, isGitHubEnabled()]);

  return (
    <main className="page py-12 sm:py-16">
      <RedirectIfLoggedIn />
      <h1 className="scrawl max-w-2xl -rotate-1 text-4xl sm:text-5xl">Come in and lock the door.</h1>
      <p className="mt-5 max-w-md text-xl leading-snug">
        You don&apos;t need an account to write. Having one lets you delete what you wrote.
      </p>

      <div className="slab mt-8 grid max-w-sm gap-4 p-6">
        {error && <p className="notice" role="alert">Sign-in didn&apos;t work. Please try again.</p>}
        <GoogleButton />
        {githubEnabled && (
          <a
            href="/auth/github"
            className="mx-auto flex h-10 w-80 max-w-full items-center justify-center rounded border border-[#dadce0] bg-white font-medium hover:bg-[#f7faff]"
          >
            Continue with GitHub
          </a>
        )}
      </div>

      <p className="mt-6 max-w-md text-quiet">
        You get a random username. Other people never see your real name or email.
      </p>
    </main>
  );
}
