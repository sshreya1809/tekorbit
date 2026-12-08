# TekOrbit: Post-Purchase Loyalty Journey Orchestrator

> ## 🚀 Live demo: try it now, no setup
>
> | | Link |
> |---|---|
> | 🌐 **TekOrbit** (Digital Garage + dealer console) | **https://tekorbit-txg0.onrender.com** |
> | 🏭 **Mock Tekion DMS Simulator** (sends signed webhooks) | **https://dms-simulator-f94x.onrender.com** |
> | ▶️ **Demo video (YouTube)** | **https://www.youtube.com/watch?v=AIrlmdiz-e8** |
> | 📊 **Presentation (Canva)** | **https://canva.link/8lzfsn6g4yw1t5l** |
> | 💻 **Source code** | https://github.com/sshreya1809/tekorbit |
>
> Both apps run on **Render** (free plan; the first request after a quiet spell can take up to a minute to wake).
> Data lives in **Neon** serverless Postgres. Sign in with Google: your first sign-in gets two demo cars.

After a vehicle sale, TekOrbit turns dealer DMS events into **one well-timed, consented message at a time** (welcome,
service due, recall, declined-work follow-up, seasonal add-on, warranty, insurance, trade-in window, review), delivered
by **email and in-app notification**. Routine messages earn the right to send themselves; anything about safety, money
or the relationship goes to an advisor. Customers book a real service slot, ask questions answered from their car's own
documents (with sources), or send a photo or engine sound, and safety issues reach an advisor immediately.
**Synthetic data only.**

## How to try it

1. Open TekOrbit and **Sign in with Google**. A first sign-in gets two demo cars, sold to you by the DMS Simulator.
2. **My cars** → open a car's **Digital Garage**: ask a question, send a photo, book a service. Typing
   *"my brakes feel like they fail when I stop"* opens a P1 safety case.
3. **Switch dealer / customer** (top banner) → **I'm the dealer**: approve drafts in **Approvals**, acknowledge cases
   in **Safety & Cases** (this drafts a repair-visit invitation), see bookings and customers.
4. In the **DMS Simulator**, sell a car, close a repair order or issue a recall, and watch TekOrbit react.

## How it looks

**Start: one journey, seen from both sides.**
![Start screen](docs/screenshots/01-start.png)

**Dealer overview.** Pending approvals, open P1 safety cases, revenue at risk, the next best action, the contact
policy holding messages back (with reasons), and earned-autonomy progress per message type.
![Dealer overview](docs/screenshots/02-overview.png)

**Approvals.** Every AI draft shows *why now*, the facts behind it and the exact email + in-app message. Approve, edit
(four-eyes: someone else must approve an edit), snooze or reject. Quiet hours hold sends until 08:00 customer time.
![Approvals](docs/screenshots/03-approvals.png)

**Safety & Cases.** Recalls and safety replies open P1 cases. *Acknowledge & draft repair visit* creates a
repair-visit invitation in Approvals.
![Safety and cases](docs/screenshots/05-cases.png)

**Customer 360.** One ownership journey per car: real car photo (Wikimedia, credited), key dates, timeline, messages.
![Customers](docs/screenshots/06-customers.png)

**Digital Garage (customer).** Car, open recall, OEM maintenance timeline with estimated cost.
![Digital Garage](docs/screenshots/08-garage.png)

**Book, report a problem, ask the AI.** Real slots from the rooftop's bays and hours (written back to the DMS),
trade-in window, photo/noise triage, and grounded chat with sources.
![Digital Garage booking and help](docs/screenshots/08b-garage-scroll.png)

## Tech stack and deployment

| Layer | Choice |
|---|---|
| App | **Next.js 16** (React 19, Tailwind 4) UI + API on a small custom **Node 24** server, TypeScript |
| Database | **PostgreSQL + pgvector** on **Neon** (serverless Postgres); embedded **PGlite** for local runs |
| AI | **Google Gemini**: drafting, reply classification, photo/sound triage, embeddings, grounded RAG chat |
| Auth | **Sign in with Google** (ID token verified against Google's keys), HttpOnly session cookie |
| Email | SMTP (Brevo / Gmail) with one-click unsubscribe; preview mode locally |
| Integrations | Signed HMAC webhooks from the DMS; signed DMS write-back outbox; NHTSA recall API; Wikimedia photos |
| Hosting | **Render** (Blueprint `render.yaml`): TekOrbit web service + DMS Simulator web service, HTTPS |

## Run locally

```bash
git clone https://github.com/sshreya1809/tekorbit.git && cd tekorbit
node --version          # needs v24+
npm install
npm run init            # writes .env with random secrets (mode 600, gitignored, never printed)
npm run seed            # creates the database and loads 8 synthetic owners, scenarios and the knowledge base
npm run dev             # http://127.0.0.1:8787

# optional: the Mock Tekion DMS Simulator, in a second terminal
cd simulator && npm install && npm run dev
```


No API keys are needed to run locally: `npm run init` creates `.env`, the database is embedded, AI is off and emails
are previewed instead of sent. Settings in `.env` (all optional for a local run):

| Variable | Default | Meaning |
|---|---|---|
| `DATABASE_URL` | empty | Neon (or any Postgres) connection string. Empty: embedded PGlite under `DATA_DIR`. |
| `AI_PROVIDER`, `GEMINI_API_KEY` | `off` | `gemini` enables reply classification, photo/sound triage, embeddings and grounded chat. |
| `EMAIL_MODE` | `preview` | `smtp` sends real email (`SMTP_HOST/PORT/USER/PASS`, `EMAIL_FROM`; Gmail needs an app password). |
| `RECALL_MODE` | `mock` | `live` checks the public NHTSA recall API daily. |
| `DMS_WRITEBACK_URL`, `DMS_WRITEBACK_SECRET` | empty | Where booked appointments are pushed (the Mock Tekion DMS in the demo). |

Open http://127.0.0.1:8787 and choose **I'm the dealer** or **I'm a customer** (local runs use demo identities, no sign-in). To send a signed Tekion-style webhook over HTTP:
`node scripts/send-tekion-event.ts event.json`.

## How it works (backend)

1. **Inbox.** `POST /webhooks/tekion` checks the HMAC signature and timestamp, stores the event once (duplicates
   ignored) and wakes the event worker immediately. Event types: `deal.funded`, `ro.closed`, `vehicle.updated`,
   `ownership.ended`, `recall.issued` (`docs/CONTRACT.md`).
2. **Journey engine** (`lib/server/engine.ts`). Rules turn an owner's state into candidates (D0 welcome ... D8
   seasonal), bundle them into one message, and run the **policy gate** (`policy.ts`): consent per purpose, ownership
   state, one shared cap of 2 non-safety messages per 30 days across departments, cadence, declined-offer memory, and
   quiet hours (08:00-21:00 recipient-local; approved messages are held, never dropped).
3. **Earned autonomy.** Welcome, service-due and review messages auto-send only after 20 advisor approvals of that
   type, never when they mention a price or carry an offer, and pause automatically after 3 complaints or opt-outs in
   30 days. A per-dealer kill switch stops all auto-sending. Recalls, warranty, trade-in and win-back always need an
   advisor. Status: `GET /api/autonomy`.
4. **Delivery** (`channel.ts`, `email.ts`). An outbox: each message is claimed, delivered as an in-app notification and,
   when the customer has a real address, as a branded email with a one-click booking button and a signed unsubscribe.
5. **Booking** (`booking.ts`). Real slots from each rooftop's hours and bays; the database prevents double-booking;
   confirmation email + in-app; the appointment is written back to the DMS through a signed, retried outbox (`dms.ts`).
6. **Recalls** (`recall.ts`). Daily NHTSA check per make/model/year (advisor reviews); VIN-confirmed recalls from the
   DMS send the fixed safety notice immediately and open a P1 case; a repair order closes them.
7. **Knowledge base** (`kb.ts`). Manuals, schedules, bulletins and dealer FAQs are chunked, tagged by make/model/year
   and embedded into pgvector. Garage chat retrieves passages for that exact vehicle and answers only from them, with
   citations; every number is checked against the vehicle's facts and the cited text.
8. **Workers** (`workers.ts`, `scheduler.ts`). Event-driven (kicked after the triggering transaction commits) with a
   10-minute safety sweep; daily recall and retention jobs. Rows are claimed with `FOR UPDATE SKIP LOCKED`, so several
   servers can run side by side.
9. **Audit.** Every decision, automatic or human, goes into a hash-chained, append-only log (`npm run audit`).

## AI (Gemini)

`AI_PROVIDER=gemini` with `GEMINI_API_KEY` (free tier is enough for the demo; synthetic data only). Every call goes
through one gateway (`lib/server/ai.ts`): PII redaction, schema validation, one retry with the rejection reason, a row
in the `ai_calls` ledger, and a rules/template fallback. The model can never lower a safety urgency or clear a safety
flag: critical faults (brake hydraulic, fire, fuel leak, steering) always force P1 and a fixed template.

## Check

```bash
npm test                # unit and behaviour tests (offline: fake model, embedded Postgres)
npm run eval            # scenario checks on a fresh database (+ live Gemini checks when AI_PROVIDER=gemini)
npm run audit           # verify the audit hash chain
npm run typecheck
```

## Layout

| Path | What |
|---|---|
| `server.ts` | Entrypoint: bind check, runtime, Next.js handler, workers |
| `app/` | Pages (staff console, Digital Garage, reply page) and one-line route files |
| `lib/api/` | HTTP layer: auth, rate limits, masking; `staff.ts`, `customer.ts`, `webhooks.ts`, `dev.ts` |
| `lib/server/db.ts`, `schema.ts` | Postgres access (pool, transactions via AsyncLocalStorage, migrations) and schema |
| `lib/server/engine.ts`, `policy.ts` | Journey engine, earned autonomy, approvals; contact policy gate |
| `lib/server/channel.ts`, `email.ts` | Outbox, consent, email rendering and delivery, in-app notifications, unsubscribe |
| `lib/server/booking.ts`, `dms.ts` | Service slots and bookings; DMS write-back outbox |
| `lib/server/recall.ts` | NHTSA and DMS recalls, closure on repair |
| `lib/server/kb.ts`, `kbseed.ts`, `vector.ts` | Knowledge base (RAG with citations), synthetic documents, pgvector store |
| `lib/server/ai.ts`, `providers.ts` | AI gateway and Gemini adapter |
| `lib/server/inbound.ts`, `triage.ts`, `feedback.ts` | Customer messages, photo/sound triage, technician stories |
| `lib/server/workers.ts`, `scheduler.ts` | Event-driven workers and sweeps |
| `lib/server/links.ts`, `audit.ts`, `auth.ts` | Customer capability links, hash-chained audit, staff OIDC and RBAC |
| `test/`, `eval/` | Tests and scenario eval |
| `docs/` | `CONTRACT.md` (events, write-back), `SECURITY.md`, `SHORTCUTS.md` (prototype vs. production) |

## Verified vs. assumed

**Verified on this machine (2026-12-01, embedded Postgres):**
- `tsc --noEmit` and `next build` are clean; 74 tests and 33 scenario checks pass.
- The server listens on 127.0.0.1 only (lsof). The staff API returns 401 without an identity, and analysts are
  refused email previews (403).
- Signed webhooks over HTTP: an accepted event is processed within about 1.5 s, a duplicate is ignored, and a
  tampered signature gets 401.
- Delivery works end to end. A message approved at night is held until 08:00 local and then delivered as an in-app
  notification and a rendered email (the link token is redacted in the stored copy). One-click unsubscribe revokes
  consent, and a tampered token is rejected.
- Booking: slots, bay assignment (no double-booking, including under a concurrent race), confirmation, .ics, and a
  DMS write-back job.
- Recalls: a model-level recall waits for review, a VIN-confirmed one sends immediately, and a repair order closes it.
  Live NHTSA returned real recalls for a 2019 Camry.
- Live Gemini: knowledge-base embeddings into pgvector, vehicle-filtered retrieval, cited chat answers, and the fixed
  safety template with a P1 case.
- The audit chain verifies.

**Not verified yet:**
- Neon (needs your `DATABASE_URL`).
- Real SMTP delivery (needs a Gmail app password).
- DMS write-back to the Mock Tekion DMS, which is not built yet.
- Tekion's real webhook payloads and signing scheme (no partner documentation).
- Model quality beyond the smoke checks above.
- OEM schedules and costs, which are representative, not OEM-sourced.

See `docs/SECURITY.md` before running this anywhere but your own machine.
