# Hardware Hub — Website

Internal tool for Booksy employees to manage, rent and maintain company equipment. This is the **frontend**: Next.js, shadcn/ui, and a natural-language search box over the inventory.

- **Live demo:** [booksy-ahh.vercel.app](https://booksy-ahh.vercel.app/)
- **API:** [booksy-ahh-api.fly.dev](https://booksy-ahh-api.fly.dev/)
- **Backend repository:** [github.com/MaksMakarskyi/booksy-ahh-api](https://github.com/MaksMakarskyi/booksy-ahh-api)

| | |
| --- | --- |
| **Read this first** | [Stack](#stack-and-why) · [Run it](#quick-start) · [The app](#the-app) · [Semantic search](#semantic-search) |
| **The graded parts** | [Status & trade-offs](#implementation-status-and-trade-offs) · [Wireframe deviations](#deviations-from-the-wireframes) · [AI development log](#the-ai-development-log) · [PROMPTS.md](PROMPTS.md) |

Everything about the data model, the API contract, the seed audit and the embedding pipeline lives in the [backend README](https://github.com/MaksMakarskyi/booksy-ahh-api) — it is not repeated here.

## Stack and why

| Choice | Reason |
| --- | --- |
| **Next.js 16** (App Router) + **React 19** | The task allows any stack I'm more productive in; I picked React over the suggested Vue. App Router gives real routes for each tab, so every screen is linkable and the back button behaves. |
| **TypeScript** | The API's response shapes are transcribed once in `lib/types.ts`; every screen is checked against them. A renamed field is a build error, not a blank cell. |
| **Tailwind v4 + shadcn/ui** (Base UI, `nova`) | Components are copied into the repo as source, so there is no black box: the delete dialog, the sidebar and the toasts are all editable files. Consistent tokens mean no hand-picked colours anywhere. |
| **lucide-react** | One icon set, already the shadcn default. |
| **No data-fetching library** | The whole app is four screens over fourteen API calls. A 35-line `useResource` hook covers it; SWR or React Query would be more configuration than code. |
| **No auth library** | Required by the task — the Go API issues the tokens, so session handling is about a hundred lines in `components/auth-provider.tsx`. |
| **Vercel** | Zero-config for Next.js, and the frontend is fully static (see [Deployment](#deployment)). |

## Quick start

The API must be running first — see the [backend quick start](https://github.com/MaksMakarskyi/booksy-ahh-api#quick-start).

```bash
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:8080
npm run dev
```

Open `http://localhost:3000` and sign in with one of the accounts from the backend's `ADMINS`. **There is no sign-up** — an admin creates every account, which is exactly the requirement.

**Scripts:** `dev` · `build` · `start` · `lint`

## Configuration

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | **yes** | Origin of the Go API. Public by design — it is a hostname, not a secret. Baked in at build time, so changing it on Vercel needs a redeploy. |

The API's `CORS_ORIGINS` must contain this app's origin, and both must be HTTPS in production: an HTTPS page cannot call an HTTP API.

## The app

| Route | Who | What |
| --- | --- | --- |
| `/login` | anyone | Email + password. Rejects any address that is not `@booksy.com` before a request is sent. |
| `/dashboard` | employee · admin | **Hardware list** — every device, with AI search, filters, sorting, and Rent. |
| `/dashboard/rentals` | employee · admin | **My rentals** — what you are holding, with Return. Plain text search here, on purpose. |
| `/dashboard/admin` | **admin** | **Admin panel** — hardware management (add / edit / repair / delete) and accounts (add / remove). |

`/` redirects to `/dashboard`; the dashboard layout bounces anyone without a valid session to `/login`.

**Session.** Login stores the access token in `localStorage` and decodes its claims to render the UI — name, email, role. The signature is never checked in the browser: the API verifies it on every request, so a forged token buys a broken-looking dashboard and nothing else. An expired token is dropped on load, a timer signs you out the moment it lapses, and any `401` clears the session immediately.

**RBAC in the UI is cosmetic and treated as such.** The admin link is hidden and `/dashboard/admin` redirects non-admins, but that is ergonomics — the API rejects the requests regardless.

**Tables.** One `useTableControls` hook drives all three device tables: filter by brand, status and date range, sort by name, brand or date, and clear everything in one click. (The accounts table is a list of people, so it gets a plain search and nothing else.) Filtering and sorting are client-side, matching the backend's deliberate no-pagination trade-off. Blank brands never reach the filter list, and a missing purchase date renders `—` and sorts last rather than pretending to be a date.

**Mutations** re-fetch the list rather than patching state locally, and every one of them reports back with a toast — the server stays the single source of truth for status.

**Destructive actions** need the device name or the account email retyped, with the exact string shown in a copyable block next to the input. Deleting a device says plainly that its whole rental history goes with it.

## Semantic search

The hardware list and the admin hardware table search by meaning through `GET /hardware/search` — *"something to test a mobile app on"* returns the iPhone and the Galaxy. My rentals keeps a plain text filter — that list is short enough to read at a glance, and a semantic query over five rows is theatre.

- **One second after typing stops**, one request goes out. Thirty-three keystrokes cost one call, not thirty-three; a slow response for an abandoned query is discarded.
- **Results replace the rows, then the ordinary filters apply.** Query → filter → display.
- **Sorting switches off while results are shown.** Relevance ranking is the whole point of the feature, and re-sorting by name throws it away, so the sortable headers go inert and the AI's order stands. Clearing the search brings them back.
- **Rows stay live.** The search returns a snapshot; rent something and its row would still claim to be available. `resolveSearchResults` keeps the IDs and ordering from the search but reads each row's current data from the loaded list — no second embedding call, and devices deleted since the search disappear.
- Failures surface as an alert above the table, never as a silently empty list.

## Deviations from the wireframes

The task invites remodelling with justification. What changed and why:

| Wireframe | Here | Why |
| --- | --- | --- |
| **Serial number** column | dropped | No such field exists in the data model, and inventing one would put fake identifiers in front of an operator. |
| "**Date Added**" | **Purchase date** | The task's own spec asks for purchase date, and it is the field an admin can edit. `created_at` is a row-insertion timestamp — a database fact, not a business one. |
| "Rented" / "In Repair" | **In use** / **Repair** | The status vocabulary mirrors the API's enum exactly, so the UI cannot drift from the model it renders. |
| Search bar only | search + **brand / status / date filters + sortable headers** | The task requires sorting and filtering; the toolbar is where they fit. |
| Static user block in the sidebar | **menu** with sign-out | Keeps the footer to one row and puts sign-out where people look for it. |
| Hardware table alone in the admin view | **hardware + accounts** sections | Account management is a task requirement. |
| — | **device details dialog** | Descriptions carry the safety notes from the seed audit ("battery swelling, do not issue"). Clicking a device name shows them instead of hiding them in a column nobody would widen. |

## Architecture

```
app/
  layout.tsx            AuthProvider · Toaster · TooltipProvider
  login/                the only unauthenticated screen
  dashboard/
    layout.tsx          session guard + sidebar shell
    page.tsx            hardware list
    rentals/  admin/    my rentals · admin panel
components/
  auth-provider.tsx     session state, useAuth(), useApi()
  table-controls.tsx    toolbar (incl. the AI search box) + sortable headers
  confirm-delete-dialog.tsx · device-details-dialog.tsx · app-sidebar.tsx
  admin/                hardware + account sections and their form dialogs
  ui/                   shadcn components (generated, lightly edited)
hooks/                  use-resource · use-table-controls · use-semantic-search
lib/                    api · auth · types · format · table-fields
```

- **One API client.** `createApiClient(token, onUnauthorized)` in `lib/api.ts` is the only place that knows about `fetch`, the `{data}` / `{error}` envelope or the bearer header. `useApi()` hands screens a memoised, already-authenticated client.
- **Errors arrive typed.** `ApiError` carries the status and the API's per-field validation errors, so a rejected form marks the offending inputs instead of showing one generic message.
- **Dialogs mount when opened** rather than living hidden with an `open` prop, so their form state starts clean every time — no stale text from the device you looked at a minute ago.
- **Hooks hold logic, components hold markup.** The three hooks carry the app's behaviour; every table is a plain function of what they return.

## Implementation status and trade-offs

### ✅ Fully implemented

- **Login** with company-domain enforcement, session restore, expiry sign-out and no sign-up path.
- **Hardware list** with AI search, filters, sorting and renting.
- **My rentals** with returning.
- **Admin panel**: add / edit / delete hardware, repair ↔ available toggle, create and remove accounts, all behind type-to-confirm where destructive.
- **Role-aware navigation**, toasts on every mutation, loading and empty states, dialogs that trap and restore focus, responsive down to mobile (sidebar collapses to a sheet, tables scroll).

### ⚡ Shortcuts and "hacks"

**1. The token lives in `localStorage`.** Frontend and API are separate origins, so a cookie would need `SameSite=None; Secure` plus credentialed CORS and an API change. **Plainly: any injected script can read it, so an XSS becomes token theft.** Bounded by the 12-hour lifetime. *Fix:* short-lived access token in memory plus a rotating refresh token in an httpOnly cookie.

**2. Every screen is a client component.** No server components, no server-side fetching — the token is in the browser, so the server has nothing to fetch with. The cost is a spinner on first paint instead of server-rendered rows. *Fix:* it disappears with the cookie-based session above.

**3. Filtering and sorting are client-side.** Deliberate, and the mirror of the backend's decision. It holds exactly as long as the full list is one small fetch; the day pagination arrives, both must move to the API together.

**4. Mutations re-fetch the whole list.** Simple and always correct, at the cost of a round trip per action on a list this size.

### ⚠ Partial / missing

- **No automated frontend tests.** The honest gap — see [Testing](#testing).
- **No optimistic UI.** Buttons disable during a request; on a slow connection an action feels slower than it needs to.
- **The AI result count is capped by the API** — five by default — and the UI does not say so. A query matching six devices silently shows five.
- **The device dialog shows the description only.** Status, dates and rental history would all belong there eventually.

### 🔮 Next steps — the 24-hour roadmap

1. **Playwright end-to-end tests** for the three critical journeys — cannot rent a device in repair, cannot reach the admin panel as an employee, rent → appears in My rentals → return.
2. **Move the session to httpOnly cookies** with a refresh flow, which retires shortcuts 1 and 2 together.
3. **Show why a result appeared** — the relevance score, or the matched phrase, so AI search stops being a black box.

## Testing

**There are no automated tests in this repository.** The task's three-critical-tests requirement is met on the backend, where the rules actually live: **126 table-driven end-to-end cases at 73.1% coverage**, including "cannot rent broken hardware" — see the [backend testing section](https://github.com/MaksMakarskyi/booksy-ahh-api#testing).

What I did instead, every time, is drive the real UI against the real API in a browser: rent → My rentals → return, repair ↔ available, add → edit → delete with confirmation, account creation guards, and RBAC checked by minting an employee-role token and confirming the admin tab disappears and the route redirects. The debounce was verified by counting network requests (33 keystrokes → 1 call), and filter-and-sort correctness by reading the resulting row order out of the DOM.

That is enough to catch what I hit, and it is not a substitute for a suite — hence roadmap item 1.

## The AI development log

### Tooling

| Tool | Used for |
| --- | --- |
| **Claude Code** | The main tool. Sketching the app from a written spec, then iterating screen by screen. It also drove a browser to verify its own work, which is how several defects below were caught. |
| **CodeRabbit** | Reviewed commits for bugs and typos. |
| **GitHub Copilot** | Inline completion and mechanical edits. |
| **Figma** | Wireframes, used as inspiration — see [deviations](#deviations-from-the-wireframes). |

### Data strategy

The seed audit is a backend concern and is documented there in full: [data strategy](https://github.com/MaksMakarskyi/booksy-ahh-api#data-strategy--auditing-the-seed). What matters here is that the frontend must render its *consequences* without papering over them — a device quarantined by the audit shows as `Repair` with a muted Rent button rather than being hidden, a purchase date that was nulled rather than guessed renders `—` instead of a plausible-looking date, and the audit notes are readable in the device dialog rather than buried.

### Prompt trail

**[PROMPTS.md](PROMPTS.md)** — every prompt that shaped this app, verbatim and in order.

### The "correction" — three times the AI was wrong

**1. Sorting was still applied during AI search.** When the AI-backed semantic search was introduced and connected to the tables, the user could put the query in the input field and get the top k matches from the API, rated by the cosine similarity between the vector embedding of the query and the hardware devices. However, after the first implementation, the results were strange, with laptops at the top for the "something to test a mobile app on" query. After some debugging, it was determined that the main problem was sorting that was still applied even for the search results. That rearranged the search results by the "name" column sorting rule and thus misled the user. The solution was to disable sorting during the display of search results picked by AI.

## Deployment

Deployed on Vercel: import the repo, set `NEXT_PUBLIC_API_URL` to the API origin, deploy. Every route prerenders as static HTML — there is no server-side data fetching, so there is nothing to configure beyond that one variable.

**Checklist:** 
- `NEXT_PUBLIC_API_URL` points at the HTTPS API 
- the API's `CORS_ORIGINS` lists this exact origin (not `*`) 
- redeploy after changing the variable, since it is inlined at build time.
