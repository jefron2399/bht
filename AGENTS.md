# BHT Hardware

This is a Next.js App Router site with Payload CMS, SQLite, and Tailwind CSS.

## Development

- Install dependencies with `pnpm install`.
- Start the local site and CMS with `pnpm dev`; open `http://localhost:3000`.
- The dev launcher creates an ignored `.env.local` and a local Payload secret if needed.
- Local content is stored in the ignored `bht-local.sqlite` database. It is separate from production.
- Configure SMTP through environment variables only when testing email delivery.

## Payload

- Keep user-facing pages in `src/app/(frontend)/` and collections in `src/collections/`.
- Keep Payload's generated API route files under `src/app/(payload)/` intact.
- Regenerate Payload types and the admin import map with the scripts in `package.json` after config changes.
- Keep production secrets out of source control and client-side code.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
