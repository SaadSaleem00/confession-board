# Confession Board

An anonymous confession platform where people can share what's on their mind, without attaching their name to it. Posts get a generated identity such as `SilentFox42`, and AI checks each one for moderation and detects its mood.

> **Status: work in progress.** The core platform is built, but it isn't deployed yet and comments are still to come. See [Roadmap](#roadmap) for what's next.

## Features

**Confessions**
- Post with or without an account, up to 500 characters
- Generated anonymous usernames
- Categories: Relationships, Work, School, Life, Funny
- Feed and single-post pages
- Authors can delete their own posts, and the author's identity is never sent to the browser

**AI**
- Moderation that blocks hate speech, threats, sexual content involving minors, doxxing, and targeted harassment
- Mood detection for each post (happy, sad, angry, funny, neutral)

**Accounts**
- Register and log in with JWT authentication and bcrypt password hashing
- Password reset by email, using single-use links that expire after one hour
- Public profiles with a bio and avatar
- Settings page to edit a profile, change a password, or upload an avatar

**Interface**
- Four themes (light, dark, midnight, warm), with the choice saved and no flash on load

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, Tailwind CSS 4 |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL on Supabase, with Row Level Security |
| File storage | Supabase Storage |
| Authentication | JSON Web Tokens, bcrypt |
| AI | Groq API |
| Email | Resend |

## Architecture

```mermaid
flowchart LR
    Browser["Next.js frontend"] -->|"REST + JWT"| API["Express API"]
    API --> DB[("Supabase Postgres")]
    API --> Storage["Supabase Storage"]
    API --> Groq["Groq: moderation and mood"]
    API --> Resend["Resend: reset emails"]
```

The browser only talks to the Express API. Row Level Security is on with no public policies, so nobody can skip validation, moderation, or rate limits by going to the database directly.

## Security

- **Passwords:** hashed with bcrypt and never returned by the API
- **Privacy:** post authors and user emails stay out of public responses
- **Abuse protection:** per-IP rate limits on posting, login, registration, password reset, and profile changes
- **Input handling:** server-side validation, with HTML stripped from posts and bios
- **File uploads:** size and type limits, plus a check of each file's real image signature
- **Password reset:** the response is the same whether or not an email is registered
- **HTTP:** Helmet security headers, and CORS locked to the frontend's address
- **Errors:** details are logged on the server, and clients get a generic message

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Check that the server is running |
| GET | `/api/test-db` | No | Check the database connection |
| GET | `/api/confessions` | Optional | List confessions |
| GET | `/api/confessions/:id` | Optional | Get one confession |
| POST | `/api/confessions` | Optional | Create a confession |
| DELETE | `/api/confessions/:id` | Author | Delete your own confession |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/auth/me` | Yes | Get the current user |
| POST | `/api/auth/forgot-password` | No | Request a reset link |
| GET | `/api/auth/verify-reset-token` | No | Check a reset link |
| POST | `/api/auth/reset-password` | No | Set a new password |
| GET | `/api/users/:username` | No | Get a public profile |
| PATCH | `/api/users/me` | Yes | Update your profile |
| POST | `/api/users/me/change-password` | Yes | Change your password |
| POST | `/api/users/me/avatar` | Yes | Upload an avatar |

## Project structure

```text
backend/
  db/schema.sql      Database tables, security rules, and storage bucket
  src/
    config/          Supabase, Groq, and Resend clients
    controllers/     Request handling
    middleware/      Authentication and file uploads
    routes/          Endpoints and rate limits
    services/        AI and email
    utils/           Input sanitizing
    server.js        App entry point
frontend/
  app/               Pages
  components/        Shared UI
  lib/               API and authentication helpers
```

## Getting started

You need Node.js and free [Supabase](https://supabase.com), [Groq](https://console.groq.com), and [Resend](https://resend.com) accounts.

**1. Clone the repository**

```bash
git clone https://github.com/SaadSaleem00/confession-board.git
cd confession-board
```

**2. Set up the database**

Create a Supabase project, then run all of `backend/db/schema.sql` in its SQL Editor.

**3. Start the backend**

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Fill in `.env` before running `npm run dev`. The API runs at `http://localhost:5000`.

**4. Start the frontend**

In a second terminal, from the project root:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

**`backend/.env`**

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_KEY` | Your Supabase Secret key (server only) |
| `JWT_SECRET` | A long random string for signing login tokens |
| `JWT_EXPIRES_IN` | Login length, `7d` by default |
| `GROQ_API_KEY` | Groq API key |
| `RESEND_API_KEY` | Resend API key |
| `FRONTEND_URL` | Frontend address, with no trailing slash |
| `PORT` | API port, `5000` by default |
| `TRUST_PROXY_HOPS` | `0` locally, usually `1` when hosted |

**`frontend/.env.local`**

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend address, with no trailing slash |

## Roadmap

**Next up**
- [ ] Connect a production database and test the live Groq integration
- [ ] Comments on confessions
- [ ] Choose to post under your username or anonymously
- [ ] Reactions
- [ ] Account deletion

**Interface**
- [ ] Navbar and footer
- [ ] Search and category filters
- [ ] Pagination
- [ ] Better mobile layouts

**Later**
- [ ] Sign in with GitHub and Google
- [ ] Discussion groups and live text chat
- [ ] More AI features, such as smart sorting
- [ ] Automated tests
- [ ] Public deployment

## License

[MIT](LICENSE)
