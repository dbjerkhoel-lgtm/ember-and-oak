# EMBER & OAK

A fictional food truck, catering, and events showcase built by Hands in the Smoke. The public website connects pickup ordering and catering inquiries to a browser-session Owner Command Center.

**Live demo:** https://ember-and-oak.handsinthesmoke.com

**Fallback:** https://ember-and-oak-hits-demo-3.dbjerkhoel.chatgpt.site

This repository contains the existing food-truck application. A proposed home-goods/interiors remodel is not part of this source. No real orders, bookings, payments, emails, or messages are processed.

## What it does

- Public menu with dish photography, categories, customization, modifiers, quantities, and cart totals.
- Pickup checkout and tracking connected to the same session-local orders.
- Seven-step catering requests, fictional sample details, itemized quotes, simulated approvals, event bookings, and deposits.
- Truck schedule, availability, pickup capacity, and event conflict checks.
- Owner workspaces for daily operations, orders, kitchen tickets, menu management, customers, finances, team permissions, website content, media, settings, and audit history.
- Guided food-order and catering journeys with explicit start, exit, resume, and restart.
- Reset Demo restores the fictional baseline for the current browser session.

All operational records are synthetic. Browser-session storage is intentional: this is a demonstration, not a production commerce, identity, or payment system. Role switching illustrates permissions and is not a substitute for production authentication.

## Technology

TypeScript, React 19, Next.js-compatible App Router components on Vinext/Vite, Tailwind CSS 4 and custom CSS, Lucide icons, and reusable Radix/shadcn UI components. The retained Sites starter includes optional Cloudflare Workers, D1/Drizzle, and connector infrastructure; this demo declares no production D1 or R2 bindings.

## Run locally

Requires Node.js 22.13 or later and npm.

```sh
npm ci
npm run dev
```

Open the loopback URL printed by the server (normally http://127.0.0.1:5173). To select a port:

```sh
npm run dev -- --port 5174
```

Useful routes: `/`, `/menu`, `/order`, `/catering`, `/events`, `/find-us`, `/contact`, `/track-order`, `/track-booking`, and `/admin`.

## Checks and build

```sh
npx tsc --noEmit
npm run lint
npm run build
node scripts/audit-repository.mjs
```

`npm start` previews the built Worker locally using Wrangler; it does not publish. The GitHub repository is a private source backup. Pushing source does not deploy the Sites project. Hosting identity lives in `.openai/hosting.json`; preserve its existing project ID.

## Source map

- `app/demo-context.tsx`: authoritative fictional records, state, calculations, permissions, and operations.
- `app/site-app.tsx`: public pages, Owner Command Center, and guided journeys.
- `app/v2-admin.tsx`: owner editors and connected workspaces.
- `app/globals.css`: visual styling and responsive layouts.
- `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`: metadata and indexing policy.
- `public/`: project imagery and icons.
- `build/`, `scripts/`, `vendor/`: retained runtime/build support and third-party notices.

## Repository hygiene

Never commit credentials or real client/customer data. Keep environment values in ignored `.env*` or `.dev.vars*` files. Dependencies, build output, local Worker state, databases, exports, private data directories, keys, and certificates are ignored. The audit script checks tracked files and reachable commit history for common secret signatures and prohibited file paths; manual review is still required for sensitive data.

Fictional seeded contacts use reserved example domains. Visitor changes stay in browser-session storage, not this repository. Preserve demo disclosures and third-party license notices when modifying the project.
