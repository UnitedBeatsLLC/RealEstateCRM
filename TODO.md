- [x] Live-tenant E2E sweep (2026-12-08, read-only) — **62/62 static routes CLEAN**
      on https://excellegacyrealtygroup.site via Edge CDP: zero console
      errors/warnings, zero uncaught exceptions, zero failed requests, zero 4xx/5xx
      on page loads across landing, auth, universal, trust-_, all 57 dashboard
      routes (agent-studio through workflows) and root workflows. Dynamic-ID routes swept 2026-12-08 (coverage matrix COMPLETE): leads
      /dashboard/leads/ld_908baafe2f396018ef61923a CLEAN, deals
      /dashboard/deals/cmwkoiptu0003es69gces0kz1 CLEAN (real ids extracted
      read-only from the live session). /sign/:token NOT swept - minting a share
      token is a write action, out of read-only audit scope. Final tally: 64/65
      routes swept CLEAN, 1 honestly excluded. Evidence: Temp/aicrm-sweep-b_.jsonl
  - aicrm-dyn-sweep.mjs.
    Notably: the sweep tooling itself was hardened mid-run after git-bash MSYS
    path-mangling mangled slash-route argv (recurrence of the stored gotcha —
    fixed guard + MSYS_NO_PATHCONV=1; control test proves the refusal).

# TODO.md — Granular, Immediate (2026-12-02)

> **Gap-extraction audit (2026-12-09, source scan):** swept `src/` for unfinished logic,
> backend-missing-UI, and silent no-ops. **No new gaps** — every real finding is already
> tracked below (partners enforcement P2, MyPlusLeads phones P2, IDX `domain` filter
> half-wired). Honest-UI disclosure intact: the partner-permission panel (v0.67.90)
> plainly states the toggles are "saved but **not enforced yet**," so no demo can
> mislead a viewer. Remaining scan hits were false positives (placeholder attrs, the
> "TODO" task-status value, intentional redirect stubs).

_Short-term tasks. Structural milestones: `docs/ROADMAP.md`. Owner decisions: `docs/OWNER_DECISIONS.md`. Consensus doctrine: `docs/CONSENSUS_2026-12-01.md` (feature freeze — only first-yes-survivable work)._

## Shipped — v0.67.167 (2026-12-10): honesty fix + dual-agent QA restored

- [x] **Fabricated Connected state removed** from `media-pipeline/integration-workflow.tsx`
      (fake green Connected + `123-main-st.realestatecrm.com` + no-op buttons). Now
      honest MISSING/Not connected + disabled actions with real tooltips.
- [x] **Dual-agent Muse leg live** on verified RealEstateCRM thread `c9ac6b97`
      (`scripts/muse-rec-dispatch.mjs`). Independent sweep requested; report pending
      in-thread.
- [x] **CDP console audit re-proof 76/76 CLEAN** on live prod.

## Shipped — v0.67.166 (2026-12-10): UI Parity inventories COMPLETE

- [x] **Wave 6 settings/white-label + Wave 7 mobile shell inventoried** (MISSING 0 both).
      All eight surfaces now inventoried. Next: parity LAYOUT waves per surface.
- [x] **10→11 settings-domain count drift fixed** in SettingsTabs.tsx / settings/page.tsx /
      help-center/page.tsx (source measured 11 tabs; prose claimed 10).
- [x] **CHANGELOG bodies filled for v0.67.162–165** from real commit history (parallel lanes
      left empty version headers).

## Shipped — v0.67.121-123 (2026-12-08): code-quality sweep + deploy-gate self-heal

- [ ] **P2 — React #310 intermittent on /dashboard/settings/branding (framework race, measured).**
      Interact-audit modals+tabs exercise throws Minified React #310 at ~33-50% of isolated runs;
      full-surface impact is 1 page (65/66, 69/69 sweeps clean otherwise). Two userland mitigations
      TRIED AND MEASURED (see v0.67.135-137 CHANGELOG): startTransition batching = neutral (3/6
      clean); history.replaceState no-render URL sync = WORSE (2/10 clean — instant tab flips raise
      collision odds). All userland components on the path have fixed hook shapes (audited), so the
      variable-hook render is the known App Router/React dispatcher race. **Lever applied +
      MEASURED (v0.67.167):** `key={active}` on the tab-panel wrapper (SettingsTabs.tsx panel
      div) to force clean fiber mounts per tab. `npx tsc --noEmit` exit 0 and `next build`
      compiled clean. **Measurement COMPLETE (verified 2026-12-19, local dev :3106, `cdp-click-tabs.mjs`):
      11/11 runs ALL CLEAN, zero #310** — 8/8 full-tab sequence runs (10-11/11 tabs clicked
      per run) + 3/3 branding-focused runs (6x Branding flips interleaved with neighbors each
      run). P(11 clean | 50% true rate) ~ 0.05%; P(11 clean | 33%) ~ 1.2% — the trigger-A race
      is not reproducing on this vehicle. "Universal Sector & Language" NOTFOUND ROOT-CAUSED
      AND FIXED (verified 2026-12-20): the probe tab-match regex `/\s+/g` sat inside a template
      literal that ate the backslash (runtime regex became `/s+/g`, replacing the letter s with
      spaces so "Universal" became "Univer al"). All 11/11 tabs now click clean. Historical baseline
      on this trigger was ~33-50% dirty via
      `cdp-interact-audit.mjs` modals+tabs (a broader vehicle). Caveats: local dev, not prod;
      tab-clicks only, not the full interact-audit. **Remaining close condition: re-run
      `cdp-interact-audit.mjs` against prod post-deploy** before checking this box. Watch for
      the framework patch that closes the race upstream.
      Do NOT re-try the two measured failures (startTransition, router.replace).
- [x] **v0.67.123 deploy-gate self-recovery**: the recurring `:3105` stale-gate-server squatter now
      heals itself — `deploy/test-gate.sh` reclaims the port when (and only when) the squatter verifiably
      matches its own `next start -p <PORT>`, else still fails closed. Verified live (planted squatter
      killed → suite 309/309). Previously required a manual PID hunt every time (hit again 2026-12-08).
- [x] **v0.67.122 collision resolution**: 6th parallel-lane version collision (both lanes shipped
      0.67.121) — merged both lineages, preserved both changelog entries, re-pinned to 0.67.122.
- [x] **Code-quality sweep (v0.67.121)**: LeadDetail 5 dead decls + `no-open-redirect`→`router.push`
      (internal-only by construction), 6 dead imports (incl. string-masked `Save` icons), CampaignEditor
      catch SAFETY docs. tsc 0, eslint 0, MCP payload probe 9/9.

## Open — technical tail / honest-UI gaps (found in 2026-12-08 source scan)

> **Dual-agent Muse sweep (2026-12-10, signed-out browser, thread `c9ac6b97`):**
> findings below are the independent report. Console errors unverified either way
> (browser view, not console); dashboard first-yes behind login still untested
> (no working login on file).

- [ ] **P2 - voice settings copy honesty (Tick M, 2026-12-28).** SettingsTabs voice tab no
      longer claims "call recording" (unbacked in the CRM: leadG `twilio-service.ts` writes
      `recordingUrl` into leadG call logs only; `crm-voice.ts` `VoiceCallEvent` has no
      `recordingUrl` field, so the Voice->CRM webhook never sends it and
      `webhooks/voice/route.ts` metadata stores none). CommandCenter voice card no longer
      claims "WebRTC calling" (real WebRTC is leadG `telephony/websocket-server.ts`;
      CommunicationsHub video mode is a Google Meet handoff and now says so). Open gap:
      wire `recordingUrl` across the leadG->CRM payload boundary (leadG `crm-voice.ts` +
      CRM webhook metadata + timeline UI) - leadG is a submodule, separate lane.
- [ ] **P2 - `trigger/voice` voiceId is caller-supplied, not auto-coupled to accent morphing.**
      `POST /api/integrations/trigger/voice` takes `voiceId` as an optional body param and
      forwards it to leadG; nothing feeds `/api/voice/accent-morphing` output into outbound
      campaigns automatically, and no UI calls the endpoint (API-only, Bearer
      `INTEGRATION_TOKEN`). Copy now says "preview the voice ... (pass the Voice ID to
      outbound campaigns)". Optional wire: auto-resolve `voiceId` from the lead phone area
      code inside `trigger/voice` when the caller omits it.- [ ] **P2 - ContentPlanner env coupling (found Tick N, 2026-12-28).** Two silent      coupling requirements for the CRM -> ContentPlanner service JWT: (1) the CRM      signs with `CONTENTPLANNER_SERVICE_SECRET` while the API verifies with      `AUTH_JWT_SECRET` (or `NEXTAUTH_SECRET`) - these MUST hold the same value or      every service call 401s; (2) `CONTENT_SERVICE_URL` defaults disagree between      the two CRM callers (`/api/contentplanner/[...path]` falls back to `:3216`, the      Hetzner port; `integrations/trigger/content` falls back to `:3031`, the local      dev port). Neither default is wrong per environment, but the mismatch is a      silent prod/local footgun. Set both explicitly in each env and document the      pairing in DEPLOY.md. **DEPLOY.md pairing note landed (Tick O, 2026-12-28).**
- [ ] **P2 - `trigger/voice` forwards to a nonexistent leadG route (Tick O, 2026-12-28).**
      `POST /api/integrations/trigger/voice` POSTs `${voiceServiceUrl}/api/campaigns/trigger`.
      leadG has NO such route - only `campaigns/ab-test`. Real leadG outbound entry points
      are `api/workflows/trigger` and `api/vapi/call`, both session-auth (`getServerSession`)
      and neither accepts Bearer `INTEGRATION_TOKEN`. The port default was also wrong (fixed
      Tick O: `:3000` = main app/coreconsole -> `:3001` = leadG per docs/SUBMODULES.md).
      Contract gap: leadG needs a Bearer-auth route accepting the voicePayload shape
      `{leadId, contactName, phone, email, campaignType, script, voiceId, workspaceId}`.
      Per the Tick N policy (receiver ABSENT -> TODO the contract, do NOT invent it) this is
      a leadG submodule change, separate lane. The Activity fork already reports the 404
      honestly (Tick M). Do NOT auto-feed accent-morphing voiceId until this is settled.
- [ ] **P2 - autoPauseOn STAGE_CHANGE not enforced (Tick P, 2026-12-28).** The CampaignEditor
      offers REPLY | STAGE_CHANGE | NONE. REPLY is now enforced in `campaign-processor.ts`
      (inbound Message after enrollment cancels remaining drip). STAGE_CHANGE is not wired -
      detecting a stage change requires a lead-status history the schema does not carry.
      Wire when a status-history or Activity-based proxy is added.
- [ ] **P1 - TextCodes SMS auto-responder (Tick Q, 2026-12-28; slices 1-2 DONE Tick Z + AA,
      2026-12-29).** All five build parts shipped: (1) `TextCode` model (workspace-scoped,
      unique rider keyword; targeted DDL per the DEPLOY.md drift-safe path, backup
      `prisma/dev.db.bak-20261229-225500`), (2) `/api/textcodes` CRUD, (3) Twilio incoming-SMS
      webhook `/api/webhooks/twilio/sms` with fail-closed `X-Twilio-Signature` verification
      (spoof-proof), (4) auto-reply via TwiML `<Response><Message>`, (5) lead capture into
      Contact+Lead (dedupe by phone, `leadsCaptured` increments only on new leads,
      LEAD_CREATED -> `checkAndAutoEnrollLead` hook). Opt-out/START handling is real backing
      (`tcpa.latestOptState` newest-intent scan; "Reply START to opt back in" is honored).
      **Ops remaining before live traffic (keep this item open):** set `TWILIO_*` env creds,
      point the Twilio number's "A message comes in" webhook at `/api/webhooks/twilio/sms`,
      and on prod apply the same targeted DDL + re-run `prisma generate` in the deploy
      worktree (DEPLOY.md "Migrations vs the live DB").
- [ ] **P2 - Fair Housing screening is in Media Workflow, not the main app (Tick P, 2026-12-28).
      `apps/media-workflow` `AIBrandReviewService.checkFairHousing` is the only backing. The
      main-app `SocialAgentTab` has spellcheck only. CommandCenter copy now scope-names the
      backing service. Optional wire: call media-workflow from the social-agent publish path.
- [x] **P2 - Objection knowledge base seeded (Tick R, 2026-12-28; DONE Tick AI, 2026-12-30).**
      The keyword-match path of `/api/objections` had an always-empty Activity KB. **Shipped:**
      a 10-entry starter playbook (8 objection responses + 2 closing scripts,
      `src/lib/objection-playbook.ts`) installs per workspace as `OBJECTION_RESPONSE` /
      `CLOSING_SCRIPT` rows via `installObjectionPlaybookAction` (workspace + role gated,
      idempotent - re-running never duplicates), from a "Load starter playbook" button on
      the Objections page. The ranker's JSON content shape (`{objection, response}`) is
      pinned against the playbook. Agents edit/add rows through the activity flow after.
- [ ] **P1 - SocialAgent publish stack has zero backing (Tick U, 2026-12-29).**
      `SocialAgentTab.tsx` composer writes local React state only - zero `fetch`, zero
      API calls, no `SocialPost` Prisma model, no per-network OAuth or publish path
      anywhere in the fleet. The listing-feed and planner subtabs are static placeholder boxes. Boost Post is a
      silent no-op button (now honestly disabled). All surfaces now honest (banner +
      truthful toasts + honest walkthrough). Feature build needs: (1) `SocialPost` model,
      (2) ~~POST /api/posts~~ (DONE Tick AB - blog-shaped BlogPost write; a dedicated
      SocialPost model can replace it when contentplanner DB sync lands), (3) per-network
      OAuth + publish adapters, (4) analytics ingest for views/comments/leads, (5) ad-boost
      account link. Multi-tick feature.

- [ ] **P1 - SEO Blog publish stack (Tick V, 2026-12-29; slices 1-3 DONE Tick AB + AC, 2026-12-30).**
      Was a local-only planner. **Shipped:** (1) real AI outline generation
      (`/api/seo/outline` via `completeWithActiveProvider`, deterministic template fallback
      honestly labeled `generated: 'ai'|'template'`), (1b) real AI article-body generation
      (`/api/seo/article` - section prose from the outline, editable before publish,
      labeled skeleton fallback), (2) `blogPost.create` write path (`POST /api/posts`,
      workspace-scoped, slug-uniqued; `GET ?format=blog` for the planner list; `keywords`
      column via targeted DDL `20261230_add_blogpost_keywords`), and publish is REAL:
      `isPublished: true` renders on the tenant website blog (`/[domain]/blog/[slug]`) and
      enters the sitemap. Article assembly lives in `assembleArticleMarkdown`
      (`src/lib/seo-outline.ts`). **Tick AF (2026-12-30): live lead-capture form embed
      DONE** - `BlogPost.hasCta` (targeted DDL `20261230_add_blogpost_hascta`), rendered
      on `/[domain]/blog/[slug]` when set, submitting through the real public capture
      action (`submitLandingPageLeadAction` with a `Blog Post` origin attribution - the
      same Contact+Lead + Smart Plan auto-enroll hook as the landing pages). **Tick AG
      (2026-12-30): keyword-density analysis + Schema.org JSON-LD DONE** - live density
      math in the planner checklist (`src/lib/seo-analysis.ts` `analyzeKeyword`), and
      `buildArticleJsonLd` (LocalBusiness + Article graph) is emitted as
      `application/ld+json` on the published post page from real workspace/post fields;
      the sitemap checklist states the true behavior (published posts flow in
      automatically at regeneration). **Remaining:** GMB publish integration (third-party
      class) and the `gmbVerification` field is still unconsumed.

- [ ] **P1 - Lead Nurturing / Closing dropdown stubs + Market Snapshot schedulers (Tick V,
      2026-12-29; scheduler DONE Tick AD, 2026-12-30).** `LeadDetailLayoutClient.tsx`
      More-dropdown shipped 11 stub buttons (Mailer, Market Snapshots, Market Reports,
      Welcome Email, Microsoft Teams, AI Sales Agent, Closely Link, Mailing Label, Consent
      Request, CMA Builder, Listing Presentation) - all honest "not connected yet" now.
      **Scheduler shipped (one-shot, honest about recurrence):** the two request modals log
      structured `metadata.reportRequest` rows (via `buildReportRequestMeta`; the old
      "Scheduled automated..." timeline lies are gone); `src/lib/report-scheduler.ts` +
      `/api/cron/reports` (CRON_SECRET gate) fulfill each pending row ONCE - valuation
      reports are generated from the real BS&A/Realcomp lookup
      (`src/lib/property-data.ts`, extracted from the property-data route) and emailed to
      the lead when an address is on file (real mode recorded: AWS_SES/RESEND/SIMULATION);
      market snapshots are skipped with the honest reason (no market data source exists).
      **Remaining:** (1) per-action real handlers for the 5 still-stubbed entries (Send
      Mailers, Send to Microsoft Teams, Activate Sales Agent, Send Closely Link, Create
      Listing Presentation - each needs its external integration or a spec surface).
      **Tick AH (2026-12-30) recurring valuation delivery DONE:** `ReportSubscription`
      model (targeted DDL `20261230_add_report_subscription`) + `computeNextRunAt`
      cadence math (MONTHLY/BIMONTHLY/QUARTERLY); the valuation modal creates a
      subscription alongside the first-run request row; the worker's
      `processDueSubscriptions` pass generates + emails on cadence and advances
      `nextRunAt` (shared deliver core with the one-shot path - no drift). Recurring
      market snapshots remain honestly rejected (no market data source). **Tick AE (2026-12-30) wired 6 of the
      11 dropdown entries to real backing:** Send Welcome Email + Send Consent Request run
      through the real `sendEmailAction` (honest mode disclosure - SIMULATION says so);
      Mailing Label copies real contact name+address to the clipboard; Create CMA opens
      the real Valuation request modal; Add Market Snapshots + Add Market Reports open the
      real Market Snapshot request modal.

- [ ] **P2 - Documents-tab cloud integrations have zero backing (Tick W, 2026-12-29).**
      `LeadDetailLayoutClient.tsx` Documents tab shipped a "+ Add Folder" button and a
      5-tile grid (Scan Docs / Dropbox / Google Drive / DocuSign / Onedrive) whose
      `onClick` only fired `toast.success(...)` claiming the action ran. No folder model,
      no cloud OAuth, no DocuSign/Drive/Dropbox client exists in `src/`. The real
      `/api/uploads` document-upload button in the same tab was left alone. All six
      stubs now say "not connected yet". Feature build needs per-vendor OAuth + a
      folder/document-tree model. Multi-tick; low urgency (catalog tiles, not a
      claimed live pipeline). Also covers the SegmentsClient Mass SMS composer, which
      toasted "simulation triggered" while dispatching nothing (now honest; the real
      SMS engine is the P1 TextCodes build above).

- [ ] **P2 - AgentCore voice-command intents claim sends they do not perform (Tick X,
      2026-01-05).** `src/app/api/agentcore/voice-command/route.ts` answered `SEND_SMS`
      and `SEND_EMAIL` with "Ready to send" and `START_CALL` with "Starting a calling
      dialer..." while performing no send, no dial, and no task write. The panel tooltip
      advertised "Text all my Hot leads" and "text my sphere" that the local parser does
      not accept. The two true intents (`GET_LEAD`, `SEARCH_LEADS`) were left alone.
      Honest passthrough now: "Matched N lead(s)" / "Query complete" / "Command parsed"
      / "not connected yet". Also dropped the false SES open/click-tracking claim in
      `MassOutreachModal.tsx` (SES sends are real; tracking is not configured). Feature
      build is the P1 TextCodes SMS engine plus an email-send + task-write action surface.

- [ ] **P2 - OnboardingTour claims a Help menu and lead-communication it does not
      have (Tick Y, 2026-01-05).** `src/components/OnboardingTour.tsx` told first-time
      users "You can review these features anytime in the Help menu." (no Help menu
      exists; the surface is Help Center and it does not cover the tour features) and
      "Gemini is integrated into the dashboard to execute these background workflows
      and communicate with your segmented leads." Gemini is one of 5 providers (the
      active one is user-configured), and AgentCore has no send/communicate intent -
      only `draft` (draft-only). Now names the real executors (list leads, create tasks,
      update lead stages, summarize, draft) and points at the AI Models settings surface.
      Feature build for real lead-communication is the P1 TextCodes SMS engine plus an
      email-send action surface.

- [x] **P0 — legacyleads MLS "Test" fakes Connected (submodule). DONE 2026-12-12**
      (`apps/legacyleads` commits `ebfa645` + `3233921`). Both halves fixed:
      (1) `testConnection` no longer rolls `Math.random() > 0.3` — it HEAD-fetches
      the real endpoint and reports connected/disconnected honestly; (2) the
      `mls_live_••••` / `sk_live_••••` placeholders and `*.example.com` sources are
      no longer dressed as live config — sources are labeled SAMPLE, default-disabled,
      and the footer no longer falsely claims keys are stored in `.env` (the inputs
      are disabled format-examples; nothing is persisted by this page).
- [x] **P1 — LegacyLeads data layer down in prod. DONE 2026-12-13** (`apps/legacyleads`
      commit `4a79de9`). Root cause: `NEXT_PUBLIC_API_URL` was never set at build time,
      so the production frontend fetched `http://localhost:3006` (the dev port) and every
      data page failed. The error surface showed a dev instruction (`npm run dev`). Fix:
      layered `API_BASE` (runtime `LEGACYLEADS_API_URL` override → build-time
      `NEXT_PUBLIC_API_URL` → localhost dev fallback), honest "data service unreachable"
      error (no dev instructions), and `deploy-legacyleads.sh` now sets the API URL in
      the server `.env`. API at `/legacyleads-api/health` was already live (200).
- [x] **P1 — ContentPlanner finance presents demo figures as real. DONE 2026-12-13**
      (`apps/contentplanner` commits `9d9903a` + `527c012`). Finance page now defaults to
      $0 with a clear "Demo mode" banner (figures are manual session-only entries, not
      live data); Add Revenue/Expense read the amount input instead of silently adding
      $500; mock export buttons say "Not yet implemented." Billing sub-issue also fixed:
      the eternal "Loading subscription details…" was a fetch to `localhost:3031` (never
      baked `NEXT_PUBLIC_API_URL`) — now has an honest error state + 8s timeout + prod
      API URL in `.env.production`; dead "Manage Plan" button labeled honestly.
- [x] **P1 — `/media-workflow/` renders completely blank.** Fixed (submodule
      `b4ca3bc`): Vite `base: '/media-workflow/'` + BASE-prefixed API/socket URLs +
      deploy now ships `frontend/dist`. Was the same root-absolute-asset class as the
      legacyleads basePath bug; also the deploy/package scripts never shipped the
      frontend at all.
- [x] **P2 — ~13 silent no-op buttons** (eight ⓘ on /universal since Dec 6, Connect
      Twitter/X, Connect LinkedIn, Connect Facebook/Instagram, "+ New Campaign,"
      "Sync to Google Sheets.").
      **SUPERSEDED (2026-12-20 audit, verified):** those strings are GONE from the codebase.
      `+ New Campaign` (marketing-studio) is a real `<Link href="/dashboard/campaigns">`.
      No `Connect Twitter|LinkedIn|Facebook|Instagram` or `Sync to Google Sheets` remains.
      `UniversalProvisioner.tsx` has NO silent `ⓘ` / empty-`onClick` buttons (its two
      `onClick`s are real color-preset + copy-manifest handlers). Repo-wide `cursor-help`
      badges all carry `title=` + `aria-label` tooltips (honest affordances).
- [x] **P2 — guest dressing that lies:** prefilled "Demo User / demo@contentcommand.com";
      "No campaigns found" beside Calendar Snapshot with two fake upcoming posts;
      "Available Credits 4,250 PREMIUM" to signed-out guests.
      **SUPERSEDED (2026-12-20 audit, verified):** none of those strings exist in `src/`
      (`Demo User`, `demo@contentcommand`, `Available Credits`, `4,250`, `PREMIUM`,
      `No campaigns found`, `Calendar Snapshot` all grep clean).
- [x] **P2 — Map widget leaks env-var name** ("Set NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN…");
      token still unset.
      **SUPERSEDED (2026-12-20 audit, verified):** the leak string is GONE. The only
      remaining reference is a source comment in `src/app/dashboard/map/page.tsx`
      (`// For production, replace with Mapbox GL ...`) — not user-visible.

- [x] **P2 — simulation/mock disclosure class (honest-UI)**: several paths simulate or mock real
      behavior but don't say so in the UI — the same gap class as the bulk-toolbar false-success (fixed
      v0.67.125/126). SMS timeline marking is FIXED (v0.67.127): `src/lib/actions/sms.ts` now logs
      `[SIMULATED — NOT DELIVERED …]` when Twilio creds are absent. Remaining in the class:
      (a) **email**: `sendEmailAction` (`src/lib/actions/email.ts`) resolves `{success:true}` and
      **swallows** the `mode:'SIMULATION'` from `sendEmail`, so `EmailForm`'s `toast.promise` shows
      "Email sent successfully!" even when simulated — thread `mode` through the action and surface it.
      (b) **LeadAutomationsWidget** "my" filter is a mock (`matches name 'elrt'/'gpt'`, not real
      ownership) — label it or wire real ownership.
      (c) **media-pipeline/image-workflow** "Mock generation delay" + **AgentProfileModal** placeholder
      pre-fill — verify they disclose they're non-production.
      **ALL THREE SUB-ITEMS RESOLVED (verified 2026-12-20):**
      (a) FIXED `ab7c3b03` (v0.67.130): `email.ts` returns `mode`, `EmailForm` toast now says
      "Email simulated (NOT delivered)" when `result.mode === 'SIMULATION'`.
      (b) DISCLOSED: tab reads "My Plans (demo)" + `title="Demo filter: matches plan names
      containing 'elrt'/'gpt' — not real ownership yet."` + code comment (L76-79).
      (c) DISCLOSED: image-workflow shows amber "(Demo — placeholder variants.)" + tooltip
      "Magnific AI is not wired yet …" and preview cards read "[ Mock Generated Image Preview ]";
      AgentProfileModal fields start EMPTY (comment L14-15) and save toast says
      "Setup saved to this browser."
- [x] **P1 — 15 dashboard pages crash with React #310 when reached via legacy redirect stubs** (RESOLVED v0.67.138 - see the record below; box checked 2026-12-08 when the stale open state was noticed)
      (found by the headless-Edge authed CDP E2E sweep, 2026-12-08; 61/76 clean). **Root-cause area pinned
      precisely:** the crash is triggered by the legacy `redirect()` stub pages, NOT the tab content.
      Proven by direct A/B via `scripts/cdp-probe-tab.mjs` (break-glass cookie login):
  - `/dashboard/workflows/listing-entry` (stub) → **React #310**; `/dashboard/workflows?tab=listing-entry` (direct) → CLEAN.
  - `/dashboard/settings/team` (stub) → **React #310**; `/dashboard/settings?tab=team` (direct) → CLEAN.
    The stub's `redirect()` target is byte-identical to the clean direct URL, so the URL isn't the
    trigger — the **redirect transition** is (server `redirect()` → 307 → target client-hydrates with a
    hook-count mismatch; React #310 = "rendered more hooks than the previous render"). Affects all 15
    legacy stubs (chat, marketing/text-codes, reporting/analytics, settings/{ai-memory,ai-models,email,
    integrations,mcp,team,voice}, websites/builder, workflows/{foreclosure-intake,listing-entry,
    marketing-media,offer-draft}) — i.e. **bookmarks / external deep-links to legacy URLs crash** (exactly
    what the stubs are kept for). Consolidated `?tab=` URLs are fine. **Recommended fix (next):** replace
    the React `redirect()` stubs with HTTP-level redirects (`next.config.js` `redirects()` / `middleware.ts`)
    so the 307 happens before React renders → no hydration hook mismatch. Ruled out as causes:
    WorkflowStudio + SettingsTabs hook discipline is correct (all top-level); `/dashboard/layout` is a
    server component (0 hooks); the target URL == the clean direct URL.
    **RESOLVED (v0.67.138, verified 76/76 CLEAN):** React #310 is **FIXED**. Two distinct triggers,
    both now closed by the parallel lane's v0.67.138 + my HTTP-redirect work: (A) tab-click `router.replace`
    race → closed by `history.replaceState` in SettingsTabs; (B) legacy server-`redirect()` stubs → closed
    by HTTP-level `next.config.js` `redirects()` for all 16 stubs. Crucial measurement nuance: the HTTP
    redirect ALONE was NOT sufficient (deterministic A/B showed the target still threw #310 3/3 when
    reached via a bare 307, while direct `?tab=` was clean) — the redirected-nav hydration race needed the
    replaceState fix TOO. The COMBINED v0.67.138 fix is verified: full authed E2E audit (`cdp-console-audit.mjs`)
    reports **76/76 pages clean, 0 exceptions, 0 #310** (was 61/73 with 12 crashing). Credit to the parallel
    lane for the replaceState root-cause work; the HTTP-redirect conversion (both lanes independently
    converged on it) preserved the workflows CRM prefill query (verified live). This was the last live P1.

- [x] **P1 — CONFIRMED: prod is SIMULATING email + SMS sends (2026-12-08, verified on hetzner).**
      Checked all three env layers (PM2 spawn env, `.env.production`, `.env`) — only `.env` has the
      provider keys, and there: `AWS_ACCESS_KEY_ID` is **empty** (⇒ email provider = `SIMULATION`) and,
      though `TWILIO_ACCOUNT_SID`/`TWILIO_AUTH_TOKEN` are set (32-char each), `TWILIO_PHONE_NUMBER` is
      **empty** (⇒ `simulated = !(sid&&token&&fromPhone)` = true). So neither channel actually delivers:
      Twilio is half-configured (missing FROM number) and AWS SES has no key. **Owner action:** set
      `TWILIO_PHONE_NUMBER` + `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY` (+ optional `AWS_SES_FROM_EMAIL`)
      in `/var/www/excellegacyrealtygroup/.env`, then `pm2 restart excellegacyrealtygroup`. Until then the
      CRM must show sends as simulated (SMS disclosure shipped v0.67.127; email disclosure v0.67.129).

- [x] **P1 — bulk-action wiring gap (LeadTableClient)** WIRED 2026-12-08 (Assign/Tags/Delete real; Smart Plan honest holdout): see the collapsed record below. Original item:
- [x] **P1 (residual) — Smart Plan bulk enroll** CLOSED 2026-12-08 (the "missing registry" claim was WRONG — corrected + verified across both lanes): in this codebase campaigns ARE SmartPlans (`campaign.ts` operates on `prisma.smartPlan`) and the registry already arrives as the `campaigns` prop. The 🤖 button opens a real picker panel (`runBulkSmartPlan` + the `smartplan` panel in `LeadTableClient.tsx`) and loops the auth-gated `enrollLeadInSmartPlanAction` per selected lead, reporting per-lead outcomes honestly (Enrolled N/M + first error). ALL FOUR bulk buttons (Assign / Tags / Smart Plan / Delete) now run real actions. Gate: tsc 0, eslint 0, suite 302 (0 fail).
- [ ] **P1 — bulk-action wiring gap (was: LeadTableClient)** (RESOLVED — record kept for history): the bulk-action buttons (Assign / Tags /
      Enroll Smart Plan / Delete) previously ran a **fake `toast.promise`** ("Simulate backend
      processing" — 1.5s setTimeout, no API call) that reported "Successfully triggered X!" while doing
      nothing. v0.67.125 replaced the false success with an honest "not wired yet" disclosure. The real
      building blocks are present but unconnected: `handleBulkAssign`/`handleBulkChangeTags`/
      `handleEnrollCampaignBulk` (→ `bulkAssignLeadAction`/`bulkUpdateLeadTagsAction`/
      `enrollLeadInSmartPlanAction`) and their panels (`showBulkAssignPanel`/`showBulkTagPanel`) are
      dead; the `showWorkflowModal`/`showSegmentModal`/`showCampaignModal` states are write-only (no
      modal component renders on them), and the `bulkAction` branches that set them ('Add to Workflow/
      Segment/Smart Plan') aren't even the labels the buttons use. Fix = wire each button to its real
      handler + render the assign/tags/campaign panels and the three modals (or remove the dead branch).
      Also add a real bulk **delete** (loop `deleteLeadAction`) since none exists.

- [ ] **P2 — partners permission enforcement flow (partner-portal scope)**: `src/app/dashboard/
partners/page.tsx` — the permission toggles persist real `PartnerPermission` rows and **already carry
      an honest "saved but not enforced yet" disclosure** (honest-UI doctrine v0.67.90 satisfied — verified
      against the rendered panel; not a silent no-op). The remaining work is building the partner-facing
      flow that actually _reads_ these flags (ships post-pilot). This is a feature-build item, not an
      honest-UI fix. (Corrected 2026-12-08: an earlier read of the code comment alone mis-flagged it as a
      silent no-op; the visible disclosure is present.)
- [x] **P2 — dead-declaration burn-down — COMPLETE (v0.67.132): 100 → 0.** `tsc --noEmit
--noUnusedLocals --noUnusedParameters` exits clean. All three UI orphans classified per the
      wiring-kit precedent: AIChat voice-toggle + AICreatorTab custom-scripts + DealDetailLayout
      general-note composer kits are preserved in git history (pre-v0.67.132) for post-freeze
      wiring. myplusleads' `collectPhoneValues`/`serializeAdditionalPhones` turned out to be a
      REAL data-loss bug (below) and were wired, not deleted.
- [ ] **P2 — MyPlusLeads additional-phones follow-up (from v0.67.132 fix):** the import now
      persists phone2+ on NEW contacts. Open question for the freeze lift: should MATCHED existing
      contacts also gain `additionalPhones` when the source has phones we lack? (Currently never
      touches existing contacts — user edits win.)

- [x] **Agent automation engine fully wired** (2026-12-28) — every `prisma.lead.create` / `prisma.contact.create`
      site emits via the non-blocking `emitWorkflowEvent` helper. All 6 `TriggerEvent` values live:
      `lead_created` (16 sites — product-facing + bulk/import/cron/sync/integration/handshake),
      `contact_created` (16 sites, including conditional `else` create branches and the MCP
      `create_contact` tool path), `lead_updated` (updateLeadStatusAction + MCP `update_lead_status`),
      `task_completed` (toggleTaskStatus DONE),
      `deal_stage_changed` (updateDealStageAction), `communication_received` (voice webhook).
      Engine actions are internal-only (task/activity/notify/status) — per-row firing during bulk import
      is safe by design; no outbound sends to suppress. If batch-suppression is ever wanted, that is a
      future engine flag, not a missing wire.
- [x] **Chat TTS wired — `synthesizeSpeech` no longer a dead parallel** (2026-12-28): the voice settings
      panel claimed TTS was "natively integrated with the ChatGPT agent" while `synthesizeSpeech` had zero
      callers — a false capability claim. Backing now matches the surface: new `POST /api/chat/voice/speak`
      synthesizes assistant replies (auth + workspace-scoped), and `AIChat.tsx` renders a Speak/Stop control
      on every assistant message. SIMULATION provider (the no-key default) returns an honest JSON notice
      instead of a non-audio placeholder buffer. Real telephony TTS remains in `apps/leadg` `voice-pipeline.ts`
      — that path is separate and unchanged.
- [x] **`getRecordDisplayLabel` removed from `src/lib/crm-records.ts`** (2026-12-28, rg-verified dead: only
      the definition existed; sibling `getWorkflowHref` is live). Part of the unused-export candidate pass.
- [x] **Unused-export candidate pass COMPLETE** (2026-12-28) — the v3 census's 11 real candidates are all
      resolved (wire or remove, never bulk):
      - `LiveRegion` / `AccessibleButton` / `AccessibleTable` REMOVED from `accessibility.tsx` (rg-verified
        dead; the codebase labels controls inline). `SkipToContent` is live and kept.
      - `WorkflowScreen` (whole `workflow-screen.tsx`, 237 lines) ARCHIVED to `archive/workflow-screen.tsx` —
        zero importers; `workflow-studio.tsx` is the live successor.
      - `triggerAgentRun` REMOVED from `actions/agent.ts` — superseded by `logAgentAction` (engine.ts:179)
        which wires real executor logging at `executeCommand`. No UI claimed lead-timeline agent actions.
      Earlier in the pass: `crm-view-model.ts` deleted (`571bb801`), `myplusleads-sync.ts` merged+deleted
      (`aa7e1adb`), `WebhooksForm` wired (`93930af7`), `submitWorkflowSession` wired (`3c89098e`),
      `synthesizeSpeech` wired (`25d1ae76`), `getRecordDisplayLabel` removed (`25d1ae76`).
- [ ] **P1 — product decision pending**: `src/app/api/idx/search/route.ts:20` — MLS-wide vs per-agent
      search feed is undecided. Needs an owner call before the enforcing behavior is finalized.

## Shipped — v0.67.99-102 (2026-12-07/08): Bobbi addendum triage + redirect-loop P0

- [x] **P0 redirect-loop class killed on all 7 mounts (v0.67.101)**: browser-cached bare 308s (no
      Cache-Control) looped bare<->slash to ERR_TOO_MANY_REDIRECTS — the ROOT CAUSE of Bobbi's
      "flaky /legacyleads lead queue disappears on reload" (it was cache-state chaos, not a render
      bug; the 200-leads panel was always in the DOM). nginx trailing-slash transparency (internal
      rewrite, no redirect ever emitted) + conf.d port map. Dry-run F3 pin: slashed forms never 308
      (43/43). Reproduced in Edge, verified fixed with cache on. Repo nginx script reconciled to
      live truth (it still had pre-v0.67.95 strip-forms + a broken idempotency grep).
- [x] /universal add-on count made an explicit relationship (v0.67.99): "N of M compatible" heading + "full catalog (M)" label + source pin (prettier-resilient squash matching). The 5-vs-8
      presentation drift is gone; Bobbi's "(6COMPATIBLE)" was a DOM-extraction artifact (text
      extraction ate the JSX boundary — same class as fromtest.; settle renders via textContent).
- [x] MCP payload pass promoted to `scripts/mcp-payload-pass.mjs` (9/9 live: envelope, schemas,
      6 read-only tools, clean negative case). Probe lesson: assert-message template literals are
      EAGER — `JSON.stringify(undefined).slice()` faked 6 failures; and `node missing | tail` masks
      MODULE_NOT_FOUND behind tail's exit 0 (the version-truth gate is inline in deploy-all.sh).
- [x] SEO metadata COMPLETE (v0.67.109, deployed live): self-referential canonical + og:url on all
      four sitemap-exposed surfaces (seat pages, tenant root, blog index, blog post) via the shared
      SITE_URL helper; per-post/tenant titles replace the root layout's generic tags. Source-pinned
      (tests/seo-metadata.test.mts, prettier-resilient). The old "OG/canonical metadata dedupe"
      note was a mis-description — live measurement showed the tags were MISSING entirely, not duplicated.
- [ ] Main-app root routes (/site/\*, /dashboard, /portal) still emit the trailing-slash 308 —
      BENIGN BY CONSTRUCTION (one-directional: Next never slash-adds, so no loop can form; the
      mount loop needed the old nginx slash-add for its reverse direction). Extend the transparency
      regex to main-app paths only if a reverse redirect ever appears; keep blast radius small pre-pilot.
- [x] Dead icon import in AICreatorTab.tsx cleaned (v0.67.110): comment-stripped AST scan found
      exactly one dead lucide import (`Settings`) left by the v0.67.97 rickroll-embed removal — a
      naive grep count was fooled by a "Publish & Tracking Settings" comment; the comment-aware scan
      is the reliable check. tsc + lint clean after removal.

## P0 — Bobbi addendum REMAINING (her 2026-12-07 first-pass list)

- [x] /contentplanner stuck states FIXED (v0.67.103, deployed live): "Workspace: Loading..." now
      resolves to Guest/workspace-name via useSession().status; the login providers fetch is
      basePath-absolute and lands on the honest "Sign-in is not configured…" state within its 6s
      bound. Fresh-checkout build gaps recorded (npm install + prisma generate) with lockfile.
- [x] Suspected silent no-ops RESOLVED (v0.67.106, deployed live): "AI Recommendations" and "Add
      More" were dead buttons (confirmed) — both now open honest disclosures (v0.67.90 doctrine);
      the decorative search input carries an honest label. /universal ⓘ "More information" is NOT a
      no-op — it wraps a real tooltip (hover-by-design); no change made.
- [x] Deploy test-gate made honest about the owner-credential blocker (v0.67.112): money-paths auth
      tests now SKIP with an explicit reason when AUTH_UNIVERSAL_ADMIN_PASSWORD is unset (the
      Universal-Admin login is env-gated in src/lib/auth.ts and the seed sets no passwordHash), so a
      missing owner secret no longer hard-fails every deploy. Fail-closed preserved: with the var set,
      a wrong password is a real 401 failure (verified both ways). When the owner supplies the admin
      password via the secure vault, set AUTH_UNIVERSAL_ADMIN_PASSWORD in the deploy env and the full
      authenticated suite runs automatically (task #2 still blocked on that credential).
- [x] /contentplanner/dashboard served content UNAUTHENTICATED — **exposure scope MEASURED and
      documented 2026-12-08 (v0.67.119)**: the exposure is a UI SHELL ONLY. The CP app has ZERO data
      API routes (its only route is the next-auth handler), so anonymous visitors get the 36KB
      dashboard shell + feature navigation and the honest "Sign-in is not configured…" state — no
      workspace data, no mutations (all real data sits behind the main CRM's session +
      requireWorkspaceAccess walls; guessed CP API paths 404).
      Root cause of the dead wall found too: the CP middleware matcher listed only bare paths
      (`/dashboard/:path*`) while the app serves under basePath `/contentplanner` — every matched
      path (dashboard/finance/settings/campaigns/ai-studio) returned 200 anonymously. Fixed with a
      mount-aware matcher (both forms, fail-closed under either routing model) and a
      PROVIDER-GATED wall keyed on the same sentinel as its auth.ts (GITHUB_ID+GITHUB_SECRET) — the
      wall activates exactly when CP sign-in becomes possible, without bricking the owner's access
      while decision #4 is open. Pinned by tests/cp-auth-wall.test.mts (3 pins).
      ⚠ When decision #4 lands: verify anonymous GET /contentplanner/dashboard redirects to the
      mount-prefixed /contentplanner/login AND update deploy/verify-live-prod.mjs's CP probe (it
      still expects 200 on that path while the wall is disarmed).
- [ ] Config notices (owner key queue, no code): /legacyleads map shows "Map Interface Offline —
      Set NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN" (token unset in prod — Tier-1 provider key item).

## Shipped — type-debt campaign (v0.67.79–82) + build gate (v0.67.83)

- [x] Type-debt campaign COMPLETE: 42 -> 0 tsc errors over 4 batches. Surfaced and fixed 7 latent runtime
      bugs (6 NameErrors incl. live LeadTableClient bulk-import; chat/voice always-400; memory-settings
      save always-throws; webhooks segment-link always-throws; mls x2 silent-empty).
- [x] v0.67.83: `typescript.ignoreBuildErrors` flipped to false — the build gate now enforces zero type
      errors (build proven green under enforcement, exit 0, incl. Next generated route-type checks).
- [x] Lint gate parity (v0.67.84): both env gaps fixed (plugin crash healed by npm ci; backup trees now
      ignored in eslint.config.mjs — they were the real timeout cause). Lint is a HARD deploy gate now.
- [x] v0.67.85: suite flake root cause CLOSED (corrupted dev-server manifest — migrate-class lesson in
      HANDOFF). team route hardened: corrupt cookie -> 401, bad body -> 400. Suite 286/286.
- [x] Advisory ratchet CLOSED (v0.67.86): eslint 0 warnings (13 <img> = documented architecture override;
      1 = lucide Image icon false positive, renamed ImageIcon; glob-escape lesson recorded).
- [x] /dashboard/tasks RSC render error root-caused & fixed (v0.67.89): inline form-action arrows are not
      server-action references (digest 1789005304) — module-level 'use server' wrapper; guard test added.
- [x] Interact-audit results persistence (v0.67.89): parity with the console audit; findings queryable.
- [x] Display helpers made TOTAL (v0.67.88): bad data renders '--' instead of RangeError-crashing an RSC
      subtree (live /dashboard/tasks finding). Class-killing fix + regression pin.
- [x] Test gate formalized in deploy chain (v0.67.87): deploy/test-gate.sh — mandatory full live suite
      against a throwaway production-mode server (silent-skip gap closed). Validated 286/286.
- [x] Test harness deterministic (v0.67.86): live tests run against production-mode server — the flake
      family's final fix. Suite 286/286. (e.g. <img> vs next/image in SocialAgentTab).

## P0 — before the next demo / pilot touchpoint

- [ ] **Authenticated QA sweep** (52 dashboard pages + functional smokes) — parked on the correct admin password landing in the muse.ai vault secure card (saved entry was rejected). Then cross-check Bobbi's findings and fix.
- [x] Bobbi cross-check DONE for the public surface (2026-12-06): her browser pass verified v0.67.94-96 fixes independently (legacyleads mount, contentplanner loop, sitemap registry) and her finds are FIXED in v0.67.97 (rickroll testimonial placeholder on prod seat pages; phantom Sign-Out for anon on /site/\*). The AUTHENTICATED half of her sweep is the vault-card item above.
- [x] Deploy chain enforces it: deploy-all.sh smokes = smoke-auth + tenant-zero dry run (29/29) + isolation probe (6/6 HOLD) — proven end-to-end 2026-12-02.
- [ ] Demo seed decision: run `deploy/seed-demo.mjs --apply` when a demo workspace/context is chosen (labeled `DEMO_KIT_SEED`, never the pilot's live rows).

## P1 — QA backlog (from dual-track audit 2026-12-02)

- [x] Localization inventoried (2026-12-02): dictionary layer complete (16/16 languages, 10/10 keys, EN fallback); gap = public page chrome copy is hardcoded. Decision queued post-freeze: route page copy through t() OR label switcher scope honestly. See QA record.
- [ ] Public pages carry no header/footer (Bobbi MINOR) — design decision needed: add site chrome or keep the landing-card style deliberately.
- [ ] `/universal` add-on state fix shipped (v0.67.46) — verify in the authenticated sweep once unblocked.

## P1 — test rebuilds (lost untracked suite; full inventory in HANDOFF)

- [x] `tenancy-guard` · [x] `realestatecrm-security` · [x] `compliance-packs` · [x] `emds`
- [x] INVENTORY CLOSED (all 32 resolved: 20 rebuilt, 10 honestly re-scoped, 2 covered by tracked suites). Suite: 270 tests, 0 fail.
- [x] Re-scoped surfaces documented in HANDOFF (no ghost rebuilds).

## P2 — hygiene

- [ ] Disk: Hetzner at ~84% — owner pruning policy for `~/.old-excellegacyrealtygroup-20261128` + `~/realestatecrm-backup`.
- [ ] `.gitmodules` historical duplicates: warnings during rebase come from old commits' file; live file is clean. Cosmetic — never rewrite history for it.
- [x] main-vs-aicrm MCP surface drift SPECIFIED (v0.67.95): docs/MCP_SURFACE.md — 7 shared, 2 semantic
      renames (summarize_workspace<->summarize_brokerage, update_lead_status<->update_lead_stage), 2
      main-only, 3 aicrm-only. Post-pilot: unified registry + aliases + contract test (client contracts).
- [ ] PartnerPermission is decorative AS A MODEL (v0.67.90 audit found canViewLeads/Deals/Contacts equally
      unenforced — nothing outside the API + page reads ANY of the five flags). UI now says so plainly
      (honest pre-configuration labeling; toggles persist real policy rows). Post-pilot: build the
      partner-facing portal flow with enforcement at the chokepoints, then remove the notice.
- [ ] IDX GET `domain` filter is half-wired (param accepted, never applied — feed is MLS-wide for every agent site): product decision, then wire or drop (idx/search/route.ts).
- [ ] README/docs numbers discipline: every count in prose (pages, packs, tests) greps against data before commit (the 8→17 lesson).

## Standing hygiene

- [ ] Commit every test/doc the session it's created (the loss incident's prevention rule).
- [ ] `CHANGELOG.md` newest-first with the `VERSION.md` string; every deploy records what shipped.
- [ ] Rebase on origin before pushing (a concurrent sync process shares this checkout).
- [ ] Console audit stays 63/63 (or the new count) before demos.

## 2026-12-02 cycle (protocol pass N+1)

- [x] Break-glass creds restored (2026-12-02, owner-assisted): server .env held stale AUTH*UNIVERSAL_ADMIN*\* values — rewritten + pm2 restarted; %TEMP% files re-provisioned. Full two-phase console audit now runs: 66/66 clean. Remaining secret: subtest-pw.txt (loop-test sub-app checks skip gracefully).
- [x] Branch reconciliation: media-workflow feature/jules branches = 0 unique commits (fully merged); FOOM-AI-CRM fast-forwarded to main (was 78 behind, 0 unique).
- [x] cdp-console-audit timing layer (per-page ms + TIMING summary) verified live: 11/11 public clean, avg 2680ms.
- [x] Dynamic route instance registry (v0.67.94): sitemap is now the public sites index — enumerates
      /site/\* (seats + LandingPage rows) and /<tenant> roots + blogs via `src/lib/public-site-index.ts`;
      the console audit consumes production /sitemap.xml as its instance registry (pattern-less URLs sweep
      as `(sitemap extra)`; unreachable sitemap = UNVERIFIED, never false-green). Sitemap unreachable =
      UNVERIFIED label. P1 BONUS: tenant blog cards linked bare /blog/<slug> (404 for every card — index→post
      direction the 2026-12-02 back-link fix missed) → fixed to /{domain}/blog/{post.slug}; link-audit
      hardened (template-literal hrefs were invisible; root-wildcard neutered DEAD detection — the two
      holes that let the 404 ship). Suite 296/296.
- [ ] P2 SEO: robots.txt disallows /workflows (public marketing) — intentional? Owner call.
- [ ] P2: intermittent React #310 on settings pages during lazy hydration (2-4 pages/run, scroll-triggered, React-internals-only stacks). Definitive route: `npm run dev` + AUDIT-style scroll on /dashboard/settings?tab=\* ×3-5 passes, read the unminified "occurred in the <X> component" line, then fix that component's hook instability. Full evidence in docs/QA_2026-12-02-console-audit.md.

## Gap-sweep results (v0.67.57, 2026-12-02) — Section 3 re-analysis

- [x] **Marker sweep**: codebase is TODO/FIXME/HACK-clean outside `_archive/`. The 323 raw hits are
      `placeholder=` JSX attrs + the 'Coming Soon' listing-status enum — not unfinished work. Do not re-chase.
- [x] **Link integrity audit** (`scripts/link-audit.mjs`, NEW): 41/41 internal hrefs resolve after fixing the
      tenant-blog back-link (was hardcoded `/blog`, now `/{domain}/blog`). Baseline is green — run this after
      any route or navigation change; candidate for the deploy gate/CI.
- [x] **API-without-UI sweep** (DONE v0.67.58): all 90 routes classified — UI-consumed (fetch or Server
      Action), external service surface (Bearer/SECRET auth), scheduled job, or documented disarm
      (/billing/checkout, v0.66.1). Zero orphaned backends, zero missing UI. Method: static-route literal
      grep for UI consumers + auth-shape classification (session vs Bearer/SECRET) for zero-hit routes;
      dynamic routes verified live by the cloud-fn smoke + isolation probes. NOTE: /api/voice-settings and
      /api/search-alerts are intentionally kept REST alternates — their widgets use Server Actions.
- [x] **Dynamic route instance registry** (carried P2, DONE v0.67.110): `[param]` routes now have
      manifest instances for the CDP audit's coverage matrix — `scripts/cdp-dynamic-instances.json`
      is the curated third discovery layer (anchors + sitemap + manifest), replacing the hardcoded
      seat list inside the script. Drift-pinned to `listAgentSeatSlugs()` by
      `tests/cdp-dynamic-instances.test.mts`; `/*` (customer hostnames) stays empty by design.
- [ ] **Authed 52-page QA sweep** — unchanged blocker: admin password in muse.ai vault secure card.

## React #310 — trigger identified (v0.67.59), mitigation options

- [x] **Reproducibility**: scripts/cdp-interact-audit.mjs fires it reliably on interaction (tab-click passes) —
      7 of 52 dashboard pages in the first sweep. No longer a heisenbug.
- [x] **Attribution**: framework race (React 19 + Next 16 Router useMemo during router.push transitions).
      All 20 app useMemo sites + shared shells are hook-order clean; the prod frame is the react-interop shim
      shared with framework code; the dev frame pointed at app-router.js:115. NOT app code.
- [ ] **Mitigations — revised after the unminified proof:** (a) `startTransition` wrapping is LOW confidence
      (the hook-count change is inside Next's own Router); (b) **framework upgrade when Next/React patch the
      transition race (the actual fix)**; (c) accept P2-UX as-is (dev overlay only; prod silent re-renders).
      Current stance: (c) under the feature freeze, revisit (b) at the next dependency pass.
- [x] **Unminified confirmation DONE (v0.67.60):** component = **Next.js `Router`** (app-router.js:116 useMemo).
      The race is inside the framework's own hooks — app-side `startTransition` wrapping is therefore LOW
      confidence as a fix. Real fix = Next/React framework upgrade when patched; accept as P2 until then
      (dev overlay only; prod re-renders silently). Dev env was repaired (npm ci after truncated installs).

## Hydration-determinism ratchet (v0.67.73) — tracked debt

- [x] LeadDetailLayoutClient.tsx migrated to src/lib/format-display.ts helpers (12 bare toLocale\*() calls
      eliminated; React #418 hydration mismatches on lead detail pages fixed).
- [x] Shrink #1 (v0.67.74): SignClient.tsx + dashboard/deals/page.tsx migrated -> allowlist 27 to 25.
- [x] Shrink #2 (v0.67.75): PortalListings, SearchAlertsWidget, WorkflowSessionsPanel, InvestmentCalculators,
      dashboard/tasks, dashboard/inbox migrated (+new fmtTime helper) -> allowlist 25 to 19.
- [x] Shrink #3 (v0.67.76): all 9 dashboard list pages migrated (31 sites; the ratchet test caught 9 the
      survey truncated away) -> allowlist 19 to 10. Also fixed reporting's fmtMoney self-recursion and the
      silently-empty CSV export (data.summary never existed).
- [x] Shrink #4 (v0.67.77): websites/blog pages + MyPlusLeadsSettingsForm + IDXSearchWidget + AnalyticsTab
      migrated (6 sites) -> allowlist 10 to 5. Remaining 5 are server-side only (lib/API — no hydration
      surface): api/cron/mls-scrub, api/property-data, lib/actions/showing, lib/calculators, market-oracle.
      market-oracle needs care: its display strings are pinned by tests.
- [x] Shrink #5 (v0.67.78): mls-scrub, property-data, showing, calculators, market-oracle migrated
      (13 sites) -> allowlist 5 to 0. DEBT RETIRED; the ratchet is now zero-tolerance.
- [ ] (retired entry) Shrink the 5-file allowlist in tests/hydration-determinism.test.mts toward zero. Priority order:
      the other instance-bearing detail surfaces (deals/[id], sign/[token]/SignClient, portal components),
      then dashboard list pages, then API/cron/lib files (timezone-fragile output but not hydration).
      Removing an entry is the only allowed direction — the test self-invalidates stale entries.
- [ ] Per-tenant / per-viewer timezone display is an owner decision; until then DISPLAY_TZ is pinned
      (America/Detroit) so every viewer sees identical, broker-office-local time and hydration always matches.

## Type-check debt (found v0.67.75 — RETIRED, verified 2026-12-08)

- [x] **RETIRED**: `typescript.ignoreBuildErrors` is `false` (flipped v0.67.83) and `npx tsc --noEmit`
      now exits **clean (exit 0, zero errors)** as of 2026-12-08 — the whole 42-error distribution
      (image-workflow.tsx 16, api/imports 5, lib/actions/imports 2, LeadTableClient 2, voice.ts 1,
      workflow-screen 1, BrandingSettings 1, \_archive/LeadQuickActions 1, + the api/agentcore and
      api/ai/memory-settings counts) has been worked off and the build gate enforces zero type errors.
      Historical distribution kept for provenance only.
- [x] tsconfig now excludes `node_modules.bak*` (nondestructive backup trees were being typechecked).

---

## Code-marker audit (2026-12-08, v0.67.142) — code ↔ TODO.md in full sync

Ran the first full `TODO|FIXME|HACK` sweep across `src/`, `scripts/`, `deploy/` to reconcile
code markers against this file (stale-snapshot discipline: verified against the live tree, not notes).

**Result: zero unknown/undocumented markers.** All 7 real markers map to items already tracked here:

| Marker                                          | Tracked as                                                   |
| ----------------------------------------------- | ------------------------------------------------------------ |
| `api/cron/myplusleads/route.ts:116`             | MyPlusLeads existing-contact policy (user edits win)         |
| `api/idx/search/route.ts:20`                    | IDX MLS-wide vs per-agent product call (pending)             |
| `dashboard/partners/page.tsx:278`               | Partner permission enforcement (P2)                          |
| `components/LeadAutomationsWidget.tsx:79`       | Automation wiring (feature freeze)                           |
| `components/LeadTableClient.tsx:1150/1155/1216` | Bulk-action freeze-lift kit disclosures                      |
| `media-pipeline/image-workflow.tsx:118`         | Magnific AI mock-generation disclosure (see item at line 38) |
| `lib/format-display.ts:13`                      | Per-viewer timezone display policy (owner decision)          |

**Sweep gotcha (don't re-chase):** 22 of the 29 grep hits are FALSE POSITIVES — the task workflow
uses `'TODO'` as a literal status enum (`TaskStatus = TODO | IN_PROGRESS | DONE`), so every
`status: 'TODO'` default in `lib/actions/task.ts`, `lib/campaign-processor.ts`, `lib/actions/showing.ts`,
`lib/actions/campaign.ts`, `lib/validations/task.ts`, and the task UI components grep-matches "TODO".
Exclude the bare-enum hits (quoted `'TODO'`/`"TODO"` as a value) when running future marker sweeps.
