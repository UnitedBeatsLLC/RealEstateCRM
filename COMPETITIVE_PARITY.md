# Competitive Parity Catalog

> **SUPERSEDED MECHANISM — Dec 18 2026, 22:41 (Robert's FINAL ruling, One UI by Default).**
> The two-tier Standard/Advanced switch this document describes is **removed**. There is no
> `src/lib/featureParity.ts`, no `src/lib/ui-mode.ts`, and no `FeatureModeToggle` in the
> sidebar — verified absent from the tree on 2026-12-19. Nothing is hidden behind an Advanced
> gate; one interface holds every capability. Retained below as historical record under
> Procedure #4 (contradictions propagate visibly; nothing is silently overwritten).
> **The competitor-element catalog itself remains the homework** — fill the competitor columns
> from real product evidence; that work is still live and valid.

> Grounded in the real `src/lib/featureParity.ts` `FEATURE_REGISTRY` (the live
> `FeatureModeToggle` in the dashboard sidebar reads exactly this). **Competitor
> columns are intentionally blank** — this catalog will not invent what a competitor
> ships. Fill those columns from real product evidence (their site, a trial, a sales
> call) and the competitive story becomes data-backed.
>
> This is the "identify each element of each competing product" work: the framework +
> our own mapping is real and complete; the competitor cells are the homework.

## The Model (owner directive)

> "The customer should say: this product does what [the competitor's] product does,
> and also has all of this extra stuff. We're going to be able to do competitor
> parity... flip a switch and show we do much more."

Two tiers, one switch (the **FeatureModeToggle** in the sidebar):

- **Standard (default)** — the competitor-matched real-estate-CRM surface. Shown **by
  default**, so a demo reads as "this does what yours does" with zero friction.
- **Advanced ("much more")** — our beyond-competition capabilities. **Hidden by
  default**, revealed when the operator flips the switch: "…and here's the rest."

`UI_FEATURE_MODE=parity` (internal default) or `=enhanced` sets the starting state; the
live toggle (Standard ↔ Advanced) flips it in-session with no rebuild.

## Tier 1 — Standard (Competitor-Matched) — shown by default

These are the expected CRM primitives. A competitor has equivalents; we match them.

| Feature (our label) | Route | Us | Competitor A | Competitor B | Competitor C |
|---|---|---|---|---|---|
| Command Center | `/dashboard` | ✅ | | | |
| Leads & Contacts | `/dashboard/leads` | ✅ | | | |
| Tasks | `/dashboard/tasks` | ✅ | | | |
| Deals Pipeline | `/dashboard/deals` | ✅ | | | |
| Contracts | `/dashboard/contracts` | ✅ | | | |
| Unified Inbox | `/dashboard/inbox` | ✅ | | | |
| Drip Campaigns | `/dashboard/campaigns` | ✅ | | | |
| Listings | `/dashboard/listings` | ✅ | | | |
| Lead Map | `/dashboard/map` | ✅ | | | |
| Reporting & Analytics | `/dashboard/reporting` | ✅ | | | |
| Social Connections | `/dashboard/social` | ✅ | | | |
| Data Imports | `/dashboard/imports` | ✅ | | | |
| Audit Trail | `/dashboard/audit` | ✅ | | | |
| Data Quality | `/dashboard/data-quality` | ✅ | | | |

## Tier 2 — Advanced ("And we do much more") — behind the switch

The differentiators. Most real-estate CRMs do **not** ship these; this is the "walk
away saying 'and also all of this extra stuff'" set.

| Feature (our label) | Route | Us | Competitor A | Competitor B | Competitor C |
|---|---|---|---|---|---|
| TSF Master Bundle | `/trust-services` | ✅ | | | |
| Trust Funding Course | `/trust-course` | ✅ | | | |
| Marketing Studio | `/dashboard/marketing-studio` | ✅ | | | |
| AI Content Generation | `/dashboard/agent-websites?tab=ai-creator` | ✅ | | | |
| Media Studio | `/dashboard/workflows?tab=marketing-media` | ✅ | | | |
| SMS Text Codes | `/dashboard/marketing?tab=text-codes` | ✅ | | | |
| Canva Designs | `/dashboard/canva` | ✅ | | | |
| Objection Handling | `/dashboard/objections` | ✅ | | | |
| Foreclosures (intake) | `/dashboard/workflows?tab=foreclosure-intake` | ✅ | | | |
| Property Data | `/dashboard/property-data` | ✅ | | | |
| Investment Calculators | `/dashboard/calculators` | ✅ | | | |
| Leaderboard | `/dashboard/leaderboard` | ✅ | | | |
| Workflows | `/dashboard/workflows` | ✅ | | | |
| Agent Studio | `/dashboard/agent-studio` | ✅ | | | |
| AI Memory | `/dashboard/settings/ai-memory` | ✅ | | | |
| AI Models | `/dashboard/settings/ai-models` | ✅ | | | |
| MCP (agent control plane) | `/dashboard/settings/mcp` | ✅ | | | |

> Every route above is a real route in the app (verified by the sitemap registry +
> `FEATURE_REGISTRY`); the ✅ marks our capability. The competitor columns stay empty
> until filled with real evidence — that is deliberate honesty, not an omission.

## The Demo Script (flipping the switch)

1. Land the customer on `/dashboard` in **Standard** mode: they see a complete,
   familiar CRM (Tier 1) — "this does what [competitor] does."
2. Flip the **FeatureModeToggle** in the sidebar to **Advanced**. The nav instantly
   reveals Tier 2 — the seventeen beyond-competition capabilities (each badged
   `✦ advanced`). "…and this is the rest."
3. The switch is a real UI control (`FeatureModeToggle`), so the reveal is live and
   tangible — not a slide, not a screenshot.

## Open work (needs owner input)

- **Fill the competitor columns.** Name the 2–3 products we're positioning against
  (e.g. Follow Up Boss, kvCORE, Sierra Interactive) and I'll map each competitor's
  real feature set into the columns from public evidence.
- **Validate the tier split.** The baseline/enhanced line is currently the registry's
  default classification. If a feature should flip tiers for competitive reasons
  (e.g. a competitor has something we classified "enhanced"), say so and I'll move it.
- **Reconcile the competitor set (BLOCKER on the bullet above).** Three tracked docs
  pin different sets, all dated 2026-12-09, and they cannot all be the baseline.
  Recorded here so the ruling is made on the facts; nothing is chosen by the agent.

  | Source | Set | Attribution on the pin |
  |--------|-----|------------------------|
  | `docs/PARITY.md` "Target competitor set" | 7: Follow Up Boss, kvCORE, GoHighLevel, HubSpot, BoomTown, Wise Agent, LionDesk | "all seven, per Robert 2026-12-09" |
  | `docs/UI_PARITY.md` "Competitor set" | 8: Follow Up Boss, kvCORE, Sierra Interactive, Wise Agent, LionDesk, Real Geeks, CINC, BoomTown | "pinned 2026-12-09 - owner may adjust"; HubSpot + Salesforce listed as "Adjacent (enterprise comparisons)" |
  | this file, "Fill the competitor columns" | 2-3 named; examples given: Follow Up Boss, kvCORE, Sierra Interactive | open ask, not a pin |

  - **In all three (5 products):** Follow Up Boss, kvCORE, BoomTown, Wise Agent, LionDesk.
  - **Only in `docs/PARITY.md` (2):** GoHighLevel, HubSpot (HubSpot demoted to "adjacent"
    in `docs/UI_PARITY.md`, which also drops GoHighLevel entirely).
  - **Only in `docs/UI_PARITY.md` (3):** Sierra Interactive, Real Geeks, CINC.
  - **Structural mismatch:** the tables in this catalog have exactly 3 competitor columns
    (A/B/C), sized for the "2-3 products" ask. A ruling that keeps either 7-8 product set
    needs wider tables, or a named primary 3 for the columns plus a longer reference set.
  - `docs/UI_PARITY_INVENTORY.md` (RETIRED, banner present) lists the same 8 as
    `docs/UI_PARITY.md`; it is historical and is not a fourth pin.

  **VERIFY (needs Robert):** which source is canonical. `docs/PARITY.md` claims direct
  owner attribution ("per Robert 2026-12-09"); `docs/UI_PARITY.md` says "owner may adjust"
  and names three products `docs/PARITY.md` omits. Both cannot be the baseline. The agent
  does not pick. Competitor cells stay blank until this is ruled AND real product evidence
  (their site, a trial, a sales call) is gathered - the honesty rule still applies to every
  cell regardless of which set wins.
