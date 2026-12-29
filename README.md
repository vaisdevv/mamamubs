# Mama MUBS

Private campaign site repository. Start at [the library](docs/INDEX.md) and [developer setup](docs/SETUP-REQUIRED.md). No hosted resources are required locally.

Use Node 24.x from 24.13 onwards, Git and pnpm 12.31.0. In a clean checkout run

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm start
~~~

Open http://127.0.0.1:3000. Local mode binds to loopback. The SQL migration runs in disposable PGlite on the first write or staff request. Data resets with the process. Use /staff and a labelled local role. Never enter real personal information. Use pnpm dev for development and rerun pnpm assets after editing browser code.

Install Chromium with pnpm exec playwright install chromium, then run pnpm verify for the local release checks. See [test scope](docs/delivery/test-report.md) and [open decisions](docs/registers/questions.md). Do not deploy a local build.

## Vercel

Leave system environment variables enabled. The build and server use the Vercel target when `APP_MODE` is absent. A conflicting mode or preview and demo settings in Production stop the build. Keep local settings on loopback.

If required service settings are missing, Vercel Production serves the public pre-campaign site including the quiz and Campus pairs. The build lists the missing names. Staff access, chat messages, broadcasts and writes stay closed. See [hosted setup](docs/SETUP-REQUIRED.md#5-configure-providers-and-variables) for the full configuration. Verify the homepage and `/api/state` after each deployment. When the response includes `publicOnly: true`, connected services are unavailable.

## Supabase

Only NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY belong in the client configuration. The original checkout has these in an ignored local file. Clones need no keys for local tests. See [setup](docs/SETUP-REQUIRED.md) for the three migrations, isolated environments, remaining server settings and TOTP enrolment. [Staff session design](docs/security/roles.md) explains the server and browser helpers. Public pages do not query a database on arrival.

## Community rehearsal

Open /chat to enter as a guest. Try a reference, emoji, Q&A or Campus pairs. From a second browser session visit /staff as a local manager. Use Inbox to moderate or Live studio to preview a camera and start a rehearsal. Select Install app in the footer to see the home-screen options. See [community operations](docs/operations/community.md) for real deployment requirements and [the design](docs/architecture/adr/11.md) for load assumptions.
