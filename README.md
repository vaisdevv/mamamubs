# Mama MUBS

Private campaign site repository. Start at [the library](docs/INDEX.md) and [developer setup](docs/SETUP-REQUIRED.md). No hosted resources are required locally.

Use Node 24.13 or newer, Git and pnpm 12.31.0. In a clean checkout run

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm start
~~~

Open http://127.0.0.1:3000. Local mode binds to loopback. The SQL migration runs in disposable PGlite on the first write or staff request. Data resets with the process. Use /staff and a labelled local role. Never enter real personal information. Use pnpm dev for development and rerun pnpm assets after editing browser code.

Install Chromium with pnpm exec playwright install chromium, then run pnpm verify for the local release checks. See [test scope](docs/delivery/test-report.md) and [open decisions](docs/registers/questions.md). Do not deploy a local build.
