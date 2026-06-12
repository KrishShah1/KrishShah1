# World Cup 2026 Bracket Pool

A small Next.js app for building and sharing World Cup 2026 brackets with friends.

## How it works

1. **Create a pool** on the home page and you'll get a shareable link/code.
2. **Fill out a bracket**: predict each group's finishing order, pick the 8 best
   third-placed teams, then pick winners through the knockout rounds to crown
   a champion.
3. **Share the pool link** with friends &mdash; everyone who submits a bracket
   shows up on the pool page, and you can view each other's picks.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Storage

Submitted brackets are stored in [Vercel KV](https://vercel.com/docs/storage/vercel-kv)
(Upstash Redis). When deploying to Vercel, add a KV/Upstash Redis store to the
project and the `KV_REST_API_URL` / `KV_REST_API_TOKEN` env vars will be set
automatically.

Without those env vars (e.g. local development), data is kept in memory only
and will be lost when the server restarts.

## Notes on the bracket structure

The Round of 32 pairings are a simplified, fixed bracket (not necessarily the
official FIFA draw, which depends on the actual third-place qualifiers):

- 12 matches: each group winner vs. a runner-up from another group.
- 4 matches: among the 8 best third-placed teams you select and seed.

Winners then advance through the Round of 16, Quarter-finals, Semi-finals,
and Final.
