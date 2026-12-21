<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./readme-banner-dark.png">
    <img alt="OpenDataRoom" src="./readme-banner.png">
  </picture>
</p>

# OpenDataRoom

**The document-sharing app your AI employee runs.** It sends the deck, watches
who reads it — page by page — and messages you when it matters: *"Sequoia just
opened the Series B deck. They spent four minutes and stopped on page 7."*
An open-source alternative to DocSend, operated by your agent end to end (and
perfectly usable by hand in the dashboard).

## What it does

- **Agent-operated** — a clean JSON API with OpenAPI discovery: your agent
  uploads the deck, mints a link with the right gates, sends it, and reports
  back who read what. You ask "did Jane open it?" in chat; it answers with the
  numbers.
- **Visit notifications** — flip *notify* on a link and every visit lands with
  your agent as a task, so the "Sequoia just opened it" message reaches you on
  your usual channel while the reader is still on the page.
- **Trackable links** — every link carries its own gates and its own
  analytics. Name one per recipient ("Sequoia — Jane") and engagement stays
  attributable.
- **Gates** — email capture (on by default), allow/deny lists per email or
  domain, passcode, an NDA/agreement checkbox, expiry, and an on/off switch
  that keeps the analytics when you turn a link off.
- **Page-by-page analytics** — average reading time per page, visit duration,
  completion, downloads. See the exact page where readers stop.
- **Watermarking** — tile the viewer's email across every page as a visible
  deterrent.
- **Data rooms** — bundle documents into folders behind one link, with a
  branded cover (your logo, company name and accent color).
- **Visitors** — everything one email address has viewed, across all links.

## Stack

- [Hono](https://hono.dev) API + [React](https://react.dev) dashboard, built
  with [Vite](https://vite.dev) and [Tailwind CSS](https://tailwindcss.com)
- SQLite for links, visits and page-level timings; object storage for the
  files
- PDF page counts read server-side with [unpdf](https://github.com/unjs/unpdf);
  the viewer renders pages client-side with
  [PDF.js](https://mozilla.github.io/pdf.js/)

## Develop

```bash
pnpm install
pnpm dev        # UI on :5173, API on :8790
pnpm test       # gate logic (email/passcode/expiry) unit tests
pnpm typecheck
```

## Deploy with Clawnify

[![Deploy with Clawnify](https://app.clawnify.com/deploy-badge.svg)](https://app.clawnify.com/deploy?repo=clawnify/OpenDataRoom)

Part of the [Clawnify v1 library](https://www.clawnify.com/v1/data-room?utm_source=github&utm_medium=readme&utm_campaign=OpenDataRoom): working internal apps you add to your workspace and adapt to your business.

One click provisions the app with its database and storage, wires it to your
AI employee, and serves it on your own URL. From then on you just say "send
the deck to jane@fund.vc" — the agent shares it, watches the read, and tells
you how it went.

<!-- clawnify:access:start -->
## Sign-in and access

On [Clawnify](https://clawnify.com), sign-in, access and roles are run by the platform, not written into this app: they are the code where one mistake exposes your data.

- **One sign-in for every app.** Your team signs in to Clawnify once. This app has no login page, password reset or user table of its own.
- **Private by default.** Only your workspace's members and agents can open it. Every other request is refused before it reaches the app's code. Owners can require two-factor sign-in.
- **People and roles.** Each request carries the verified person (`user(c)` from `@clawnify/app`), and `members(env)` (0.4.20 and later) lists the workspace with names, photos and roles. `hasRole(c, "admin")` keeps an action to admins on Team plans and above.
- **Public only where declared.** As shipped, `clawnify.json` opens these paths to anyone under `api.public_routes`: `/view/*` (GET), `/api/view/**` (GET, POST). Everything else stays private.

Running this app outside Clawnify? There is no sign-in in the code, so put your own in front of it. [How access works](https://docs.clawnify.com/concepts/apps/#who-can-open-your-app)
<!-- clawnify:access:end -->

## License

[MIT](LICENSE)
