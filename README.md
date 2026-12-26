# Confession Board

An anonymous confession platform where people can share what's on their mind, without attaching their name to it. Posts get a generated identity such as `SilentFox42`, and AI checks each one for moderation and detects its mood.

> **Status: work in progress.** The core platform is built, and development is ongoing.

**Built with:** Next.js, React, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage), and Groq.

## Features

- Anonymous posting with generated usernames
- AI moderation and mood detection
- Sign-in with Google or GitHub, with sessions in httpOnly cookies
- Public profiles with a bio and avatar
- Categories, plus four color themes
- Rate limiting, input sanitizing, and upload validation

## Architecture

```mermaid
flowchart LR
    Browser["Browser"] --> App["Next.js app and API routes"]
    App --> Auth["Supabase Auth: Google and GitHub"]
    App --> DB[("Supabase Postgres")]
    App --> Storage["Supabase Storage"]
    App --> Groq["Groq: moderation and mood"]
```
