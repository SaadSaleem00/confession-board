# Confession Board

**Live site:** https://confession-board-two.vercel.app

An anonymous confession wall, styled after the place people wrote confessions long before the internet: a tiled bathroom wall. Pick a pen, write on the tiles, and leave under a made-up name such as `SilentFox42`. AI checks each post and detects its mood.

> **Status: work in progress.** The core platform is built, and development is ongoing.

**Built with:** Next.js, React, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage), and Groq.

## Features

- Anonymous posting with generated names, in a choice of four pens
- Two-step moderation: a blocked words list, then AI that reads the meaning
- AI mood detection
- Sign-in with Google or GitHub, with sessions in httpOnly cookies
- Public profiles with a bio and avatar
- Category filters, four wall colors, and a plain lettering option for easier reading
- Cached feed with cursor-based paging
- Rate limiting, input sanitizing, and upload validation

## Architecture

```mermaid
flowchart LR
    Browser["Browser"] --> Cache["CDN cache"] --> App["Next.js app and API routes"]
    App --> Auth["Supabase Auth: Google and GitHub"]
    App --> DB[("Supabase Postgres")]
    App --> Storage["Supabase Storage"]
    App --> Groq["Groq: moderation and mood"]
```
