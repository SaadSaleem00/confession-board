# Confession Board

An anonymous confession platform where people can share what's on their mind, without attaching their name to it. Posts get a generated identity such as `SilentFox42`, and AI checks each one for moderation and detects its mood.

> **Status: work in progress.** The core platform is built, and development is ongoing.

**Built with:** Next.js, React, Tailwind CSS, Node.js, Express, PostgreSQL, and Supabase.

## Features

- Anonymous posting with generated usernames
- AI moderation and mood detection
- Accounts with JWT authentication and password reset by email
- Public profiles with a bio and avatar
- Categories, plus four color themes
- Rate limiting, input sanitizing, and upload validation

## Architecture

```mermaid
flowchart LR
    Browser["Next.js frontend"] -->|"REST + JWT"| API["Express API"]
    API --> DB[("Supabase Postgres")]
    API --> Storage["Supabase Storage"]
    API --> Groq["Groq: moderation and mood"]
    API --> Resend["Resend: reset emails"]
```
