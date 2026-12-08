Written for: the judges watching your demo video. It's a word-for-word English voiceover with screen directions for whoever is recording.

## Before recording

- Sign in at https://tekorbit-txg0.onrender.com with a Google account, so the two demo cars already exist.
- Open the DMS Simulator once, so the free server is awake.
- Have the PPT open on the impact slide and the closing slide.
- Record at 1440×900 or larger, browser zoom 100%.
- Team names are still placeholders.

At about 150 words a minute, the voiceover runs about 5½ minutes.

---

## 1. Intro (0:00–0:20)

**On screen:** PPT title slide (TekOrbit logo, theme chip, team names).

**Voiceover:**
"Hi, we're Team <TEAM NAME>: <Member 1>, <Member 2> and <Member 3>. This is TekOrbit, a post-purchase loyalty journey orchestrator. It looks after the relationship between a dealer and a car owner for the complete ownership lifecycle after the sale, not just the first few weeks."

## 2. The problem (0:20–0:55)

**On screen:** PPT problem slide. Show the five colliding campaigns in one week, then the three stats: 54% (down from 72%), $164B+, 30 days vs the complete ownership lifecycle.

**Voiceover:**
"After a car is sold, dealers reach owners through separate campaigns: service reminders, warranty offers, insurance, trade-in deals and review requests. Often they all land in the same week. Owners tune out or unsubscribe, and take their car to an independent garage.

According to Cox Automotive's 2025 study, only 54% of owners of cars up to two years old come back to the dealer for service, down from 72% in 2023. US dealers' service and parts business is worth over 164 billion dollars. Tekion's Salesperson AI nurtures a customer for about 30 days after the sale, but the relationship needs to last the complete ownership lifecycle. TekOrbit fills that gap."

## 3. Architecture (0:55–1:15)

**On screen:** PPT architecture slide (DMS → signed webhooks → TekOrbit engine → policy gate → approval → email and in-app notification, plus write-back to the DMS).

**Voiceover:**
"Dealers and customers don't talk every day, so TekOrbit listens to the dealer's DMS. Every event arrives as a signed webhook. The engine decides what each owner needs next, a contact policy checks whether we should contact them, AI drafts the message, and a person approves it."

## 4. DMS Simulator (1:15–1:55)

**On screen:** Website. DMS Simulator in the Tekion palette.
1. Click the **First service due** preset with a name and email.
2. Show the webhook log entry with its signature and status 200.
3. Switch to the TekOrbit dealer console → **Customers**, where the new owner appears with a real photo of the car.

**Voiceover:**
"To prototype Tekion's existing webhook integration, we built a separate DMS Simulator that behaves like Tekion's DMS. Here I sell a car whose first service is due. The simulator sends signed webhooks to TekOrbit: the car was sold, the mileage changed. Seconds later the owner appears in TekOrbit with their car and its service history. When a customer books a visit, TekOrbit writes the appointment back to the DMS, so the DMS stays the source of truth."

## 5. Approvals (1:55–2:35)

**On screen:** Website. Dealer console → **Approvals**.
1. Open a card and point at the "why now" reason and the email preview.
2. Click **Edit**, change a word, then show that approval needs a second person.
3. Approve as the second person; a toast confirms the send.
4. **Overview** → earned-autonomy panel (18 of 20 approvals).

**Voiceover:**
"Every message is drafted by AI from the car's real facts, with a plain reason for why we're sending it now. The dealer can approve, edit or reject it. If someone edits the text, a different staff member must approve it: a four-eyes rule. Once approved, the customer gets both an email and an in-app notification.

Guardrails check every AI draft: no invented prices, no links, no promises we can't keep. Routine reminders earn autonomy. After twenty approvals they send themselves, but anything about money or safety always needs a person."

## 6. Contact policy (2:35–2:50)

**On screen:** Website. **Overview** → **Contact policy** panel, showing messages held back with reasons, plus one approved message marked "scheduled 8:00 AM".

**Voiceover:**
"We never disturb customers at night. A message approved late is held until 8 a.m. in the customer's own time zone. And owners get at most two non-safety messages in thirty days, so nothing feels like spam."

## 7. Digital Garage (2:50–4:05)

**On screen:** Website.
1. Sign in with Google → **My cars**, showing two cars with real photos.
2. Open the Garage and scroll: timeline, warranty, notification bell.
3. Chat: ask "Why do my brakes squeak when I stop slowly?" and show the answer with sources.
4. Type "My brakes feel like they fail when I stop": the P1 "do not drive" message appears.
5. Optional: upload a dashboard-light photo and show the AI triage result.
6. Dealer console → **Safety & Cases**: the P1 case. Click **Acknowledge**; the toast says a repair-visit message is waiting in Approvals.
7. Approve it as the second person.
8. Back in the Garage: notification → **Book a time** → pick a slot → booking confirmed.
9. Simulator: the appointment appears there too.

**Voiceover:**
"Customers sign in with Google, or open the link in their dealer's email, and land in their Digital Garage. Here they see their car, its service timeline, warranty and any open recall.

They can ask the AI about their car by text, photo or audio. It answers from the owner's manual and service bulletins, and shows its sources.

If the message sounds dangerous, like brakes failing, a rule written in code, not the AI, immediately opens a P1 safety case and tells the customer not to drive the car. Other problems become P2 cases.

When the advisor acknowledges the case, TekOrbit drafts a repair-visit invitation. Once a second person approves it, the customer gets it and books a repair slot right from the Garage. The booking also lands in the dealer's DMS."

## 8. Recall (4:05–4:35)

**On screen:** Website.
1. Simulator → **Recall issued**: enter a campaign and pick the affected VINs.
2. Garage of an affected owner: red **Open safety recall** card and the "Book the free recall repair" message.
3. Optional: close a repair order in the simulator with the recall completed; the recall disappears.

**Voiceover:**
"When a manufacturer issues a safety recall, the DMS sends it to TekOrbit. Only the owners of affected cars are told, right away, and they can book the free recall repair in one tap. When the repair order closes in the DMS, the recall closes automatically."

## 9. Business impact (4:35–5:25)

**On screen:** PPT business impact slide.
- **Left (measured in the demo):** messages held back by the policy, revenue at risk, zero night-time sends.
- **Right (sourced stats):** 54% → target toward 72%; 74% vs 44% rebuy; $261 average visit.
- **Small label on the right:** "Pilot targets, not results."

**Voiceover:**
"For Tekion, the impact is direct. Service retention drives the next car sale: Cox found that 74% of owners who service at their dealer are likely to buy there again, against 44% of those who don't. Our goal is to lift dealer retention from today's 54% back toward the 72% it was in 2023, and every recovered visit is worth about 261 dollars on average.

TekOrbit sends fewer, better-timed messages, so fewer customers opt out. Advisors save time because every draft arrives with its facts and reason. Safety is handled by code, and every action is audited. And it plugs into Tekion's existing webhooks, with one engine serving every rooftop in a dealer group. The retention and time-saving numbers are targets we would measure in a pilot."

## 10. Closing (5:25–5:40)

**On screen:** PPT thank-you slide (team name, app link, repo link).

**Voiceover:**
"TekOrbit: one coherent experience for the whole life of the car. Thank you from Team <TEAM NAME>."

---

## Recording tips

- Record each website step separately and cut them together, because the free Render servers can take a few seconds to respond.
- If a step runs long, trim the optional photo upload and the recall auto-close first. That saves about 30 seconds.
- Re-check the Cox, NADA and Tekion figures against the sources before recording.
