export const metadata = {
  title: 'Privacy',
  description: 'What Confession Board stores, who else handles it, and how to remove it.',
};

const SECTIONS = [
  ['When you write without logging in', [
    'We store your confession, its category, the pen you picked, its mood, the time, and a made-up name. Nothing on it says who you are, so we also have no way to find it for you later.',
  ]],
  ['When you write while logged in', [
    'We also store which account wrote it, so that you can delete it. Other visitors are never shown this. It does mean the link exists in our database, so log out first if you would rather it did not.',
  ]],
  ['When you make an account', [
    'Google or GitHub tells us your email address, name and profile picture. They are kept with your login and never shown on the site. Your public profile has a random username, plus any bio or picture you add yourself.',
    'We use these details only to log you in. We do not sell them, use them for advertising, or send you marketing.',
  ]],
  ['Your IP address', [
    'To stop spam, we count how often each connection posts. The address is scrambled before it is saved, and old counts are cleared out after about a day. Our hosting companies also keep their own short-term technical logs.',
  ]],
  ['Who else handles it', [
    'Supabase stores the database, logins and pictures, in Ireland. Vercel runs the website. Groq runs the AI that checks each confession, and gets only the text, never your account details. Google provides its login button.',
  ]],
  ['Cookies', [
    'We use cookies only to keep you logged in. Your wall colour and lettering choice are saved in your own browser. There are no advertising or tracking cookies.',
  ]],
  ['Removing things', [
    'If you were logged in when you wrote a confession, you can delete it yourself, and it is removed from our database. Copies of the page can take a minute to catch up.',
  ]],
];

export default function PrivacyPage() {
  return (
    <main className="page py-12 sm:py-16">
      <h1 className="scrawl max-w-2xl -rotate-1 text-4xl sm:text-5xl">What we know about you.</h1>
      <p className="mt-5 max-w-xl text-xl leading-snug">
        As little as we can. Confessions are public, so leave out anything that would give you away.
      </p>
      <div className="mt-10 grid max-w-xl gap-8 text-lg leading-snug">
        {SECTIONS.map(([heading, paragraphs]) => (
          <section key={heading} className="grid gap-2">
            <h2 className="text-xl font-bold">{heading}</h2>
            {paragraphs.map((text) => <p key={text}>{text}</p>)}
          </section>
        ))}
        <section className="grid gap-2">
          <h2 className="text-xl font-bold">Asking us something</h2>
          <p>
            To have your account deleted, or to ask a question, open an issue on{' '}
            <a className="link" href="https://github.com/SaadSaleem00/confession-board/issues">GitHub</a>.
            Issues are public, so give only your username there, never what you wrote.
          </p>
        </section>
        <p className="text-quiet">Last updated 27 December 2026.</p>
      </div>
    </main>
  );
}
