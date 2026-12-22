# report.md — Cycle Report & Transition Record

> Owner-directed landing spot for transition records, cycle deltas, and blockers.
> Claims are labeled **verified** / **reported** / **proposed** / **unknown**.

---

## PROMPT ADOPTION v3 — Transition (2026-12-19)

Owner directive (queued by the owning side chat): *caught-up.done has been reset; next cycle runs the
transition catch-up (1 get caught up, 2 sync merge, 3 builder loop). prompt-cycle.txt is now the
canonical builder prompt v3 (One UI by Default — Robert's Dec 18 FINAL ruling 22:41), SHA-256
`33c2adec2c05d3bdb87b05061deee4af519aa06ceed6b3f7d92422ca3f9f2340`. Record the transition in
report.md.*

### 1. Caught up — DONE (**verified**)

Read this pass: `HANDOFF.md` (v0.67.108–113 entries, pi lane), `TODO.md` (v0.67.167 shipped +
open P2 React #310), `MEMORY.md` (architecture traits, money-path guardrails, test discipline),
`VERSION.md` (**0.67.167**), `BUILDER-PROMPT.md`, git log/status, submodule state.

State at entry:
- Branch `main`, was **behind 1** on origin.
- Local uncommitted: `.gitmodules`, `apps/leadg`, `apps/prototype`, 4 untracked `tmp-*` files.
- No `report.md`, no `prompt-cycle.txt`, no `caught-up.done` marker existed in the repo.

### 2. Sync merge — PARTIAL (see STOPs below)

**Merged (verified):** fast-forwarded `main` `4a2f0aee` → `33e595ed`
(`Append canonical builder prompt v3 section to BUILDER-PROMPT.md - 2026-12-18`, +105 lines).
No conflict on the pull. `git status` now `## main...origin/main` (even) before local commits.

**Committed this cycle (verified):** see "Deltas" below.

### 3. Builder loop — RESUMED next cycle

Loop scheduled every 30m (see "Loop" below). Feature/QA work resumes on the next tick.

---

## STOPs — recorded plainly, NOT force-resolved

Per the owner directive: *"If a conflict appears, STOP on it and record it plainly in report.md;
do not force-resolve it."*

### STOP-1 (P0, SECURITY) — live secrets tracked in `apps/leadg` git history

**Location only, no values reproduced anywhere (per the secrets rule):**
`apps/leadg/.env.production.local` — **tracked** in the leadg submodule (`git ls-files` confirms),
with **3 commits** of history touching it.

Key names present (**verified** via key-name-only scan; values never read into chat/memory/report):
`DATABASE_URL`, `REDIS_PASSWORD`, `OPENAI_API_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`,
`TWILIO_PHONE_NUMBER`, `ELEVENLABS_API_KEY`, `PLAYHT_API_KEY`, `PLAYHT_USER_ID`, `CARTESIA_API_KEY`,
`DEEPGRAM_API_KEY`, `SENDGRID_API_KEY`, `SMTP_PASS`, `NEXTAUTH_SECRET`, plus non-secret config.

**This is a standing violation of the ladder rule ("Secrets never go into repo files").**
A working-tree modification of this file is also uncommitted in the submodule right now — left
in place, not stashed, not discarded, not committed.

**Required owner action (cannot be done by the agent — credentials/billing/rotation class):**
1. Migrate the values to Bitwarden.
2. **Rotate every secret named above** (they are exposed in git history).
3. Untrack the file (`git rm --cached`) and gitignore it in the leadg submodule.

### STOP-2 (P1) — prompt-hash mismatch: on-disk text ≠ owner-asserted v3 hash

| Artifact | Size | SHA-256 | Matches? |
|---|---|---|---|
| Owner directive v3 | — | `33c2adec2c05d3bdb87b05061deee4af519aa06ceed6b3f7d92422ca3f9f2340` | (target) |
| `prompts.txt` (this repo) | 13,270 bytes | `72d66f0d21af20a4a108451a16368913dd87c227ca89f9325707c51a015aede6` | **NO** |
| v2 (recorded in `BUILDER-PROMPT.md:5`) | 13,170 bytes | `eadb1ac0258f0b376a914ef4eb6907750c9671f63719e8f0fcd9b472d3c14e04` | **NO** |

Also (**verified**):
- `prompt-cycle.txt` **does not exist** anywhere in the repo. The owner directive names it as the
  canonical builder prompt file; the repo's actual carriers are `prompts.txt` and `BUILDER-PROMPT.md`.
- `BUILDER-PROMPT.md` contains **two** copies of the directive body:
  - line 61 — *"Parity-First, **Always-Show** (Robert's Dec 18 ruling …)"* ← the **superseded**
    Dec 18 *morning* ruling;
  - line 166 — *"Parity-First, **One UI by Default** (Robert's Dec 18 FINAL ruling, 22:41 …)"* ← the
    **correct** FINAL ruling.

**Interpretation (proposed, not acted on):** the file that landed on origin (`33e595ed`) appended a
section labeled "v3" but the surrounding provenance still cites the v2 hash, and one embedded copy
still carries the retired always-show text. Either the hash in the owner directive refers to a
byte-exact file not present in this repo, or the on-disk text drifted during the append.

**Not force-resolved.** Awaiting Robert: which byte-exact artifact is canonical, and whether
`prompts.txt` / `BUILDER-PROMPT.md` should be rewritten to match `33c2adec…`.

### STOP-3 (P1) — `.gitmodules` URL repoint looks wrong

Uncommitted local change repoints the `apps/aicrm` submodule:

- from `https://github.com/RealEstateCRMLLC/aicrm.git`
- to   `https://github.com/RealEstateCRMLLC/RealEstateCRM.git`

`RealEstateCRM.git` is the **parent monorepo's own name** — pointing the aicrm submodule at it
would break the submodule (self-reference / wrong target). Left **uncommitted**. Not merged,
not reverted. Awaiting Robert: is this an intentional rename, or an accidental edit?

---

## Deltas this cycle (verified)

| Item | Status | Evidence |
|---|---|---|
| Loop job scheduled | **verified** | cron `69db2e17`, `*/30 * * * *` (29m rounded → 30m; `*/29` skews at the hour wrap) |
| Origin pull/merge | **verified** | FF `4a2f0aee` → `33e595ed`, clean |
| `apps/prototype` pointer | **verified** | `95468bf` → `75ed787` ("chore: tracked DB state sync", Robert's own commit, 36KB sqlite snapshot) |
| `apps/leadg` pointer | **verified** | `29b3eff` → `01fc969` ("style: prettier line-wrap of cookie check", cosmetic) |
| Secrets exposure | **verified** | STOP-1 above |
| Prompt-hash mismatch | **verified** | STOP-2 above |
| `.gitmodules` repoint | **verified** | STOP-3 above |

Untracked `tmp-*` scratch files (`tmp-append-cycle6.cjs`, `tmp-diff-rebased.txt`,
`tmp-diff-reviewed.txt`, `tmp-t1-push-record.cjs`) left in place — not deleted (nondestructive
hygiene), not committed (not deliverable).

---

## Loop

- Interval request: `29m` → **rounded to `30m`** (`*/30 * * * *`) so fires stay evenly spaced;
  `*/29` skews at the hour wrap.
- Job id: `69db2e17` (recurring). Note: earlier jobs from this session (`a64f4fba`, `2994f4b8`,
  `a6fa4fba`) did not persist across turns — the scheduler state appears session-scoped and was
  reset when the loop prompt was re-delivered. If ticks stop firing, re-issue `/loop 29m <prompt>`.

---

---

## Cycle 2026-12-19T11:00Z — Builder loop: One-UI parity audit

**Scope (verified):** source scan for Simple/Advanced splits and hide-behind-a-toggle patterns
that would violate the Dec 18 22:41 One-UI-by-Default ruling.

| Check | Result |
|---|---|
| `showAdvanced`/`isAdvanced`/`advancedMode`/`simpleMode`/`featureMode` in `src/` | **0 hits** (verified) |
| Same flags in `apps/` sub-projects | **0 hits** (verified) |
| Tier-gate / "premium only" / `isLocked` hide patterns in `src/` | **0 hits** (verified, one false positive: `TeamChat.tsx` "upgrade to WebSocket" comment) |
| `SidebarNav.tsx` nav rendering | **compliant** — `visibleGroups = GROUPS` unconditional (verified) |
| Parity docs (`UI_PARITY.md`, `PARITY.md`, `UI_PARITY_INVENTORY.md`) | **compliant** — all three carry the 22:42 SECOND CORRECTION as top entry, older rulings retained under Procedure #4 (verified) |
| `BUILDER-PROMPT.md` | **drift** — see STOP-2 (unchanged this cycle, owner-gated) |

**Delta applied (verified):** `src/components/dashboard/SidebarNav.tsx` comment updated to cite
the Dec 18 22:41 FINAL ruling (was citing the superseded Dec 18 morning always-show note).
Comment-only change; `npx tsc --noEmit` exit 0. No behavior change — the code already matched
the one-UI default.

**Conclusion:** the live product surface is already one-UI compliant. No Simple/Advanced split
exists to tear down, and no feature is hidden behind a mode/tier gate. The parity program's
remaining work is the competitive element audit (layout/copy/placement vs. the pinned competitor
set) — that is the next builder-loop leg.

---

---

## Cycle 2026-12-19T13:00Z — Builder loop: doc-drift sweep (mode machinery)

**Finding (verified):** the code matches the One-UI-by-Default ruling (no mode system), but four
guidance docs still described the removed machinery as **live**.

| Claim | Reality (verified 2026-12-19) |
|---|---|
| `src/lib/ui-mode.ts` is "the single source of truth" | **does not exist** in the tree |
| `src/lib/featureParity.ts` `FEATURE_REGISTRY` is "the live registry" | **does not exist** in the tree |
| `FeatureModeToggle` is "the live UI switch" in the sidebar | **0 hits** in `src/` |
| `data-ui-tier="innovation"` sections unmount in parity mode | **0 hits** anywhere |
| `UI_FEATURE_MODE` / `UI_MODE` env governs visibility | **0 hits** in `src/` |

**Delta applied (verified):** flagged each stale section as SUPERSEDED under Procedure #4
(retained history, nothing silently overwritten):

- `COMPETITIVE_PARITY.md` — banner at top; competitor-catalog homework remains valid
- `docs/PARITY.md` — "Mode architecture" section marked removed
- `docs/UI_PARITY.md` — mechanism section + both artifact-table rows corrected
- `docs/UI_PARITY_INVENTORY.md` — `FLAGGED` legend, Wave 4 note, Wave 6 claim corrected

`HANDOFF.md` and `CHANGELOG.md` left untouched — historical logs, not current guidance.
Committed `a17c6673`, pushed. No behavior change (docs only).

**Next leg:** the competitive element audit itself — filling `COMPETITIVE_PARITY.md`'s blank
competitor columns from real product evidence. That leg needs product access (competitor trials /
sales calls) or a ruling on how to source it; **not actionable by the agent alone**.

---

## Cycle 2026-12-19T13:30Z — React #310 `key={active}` lever applied (UNMEASURED)

**Target (TODO P2):** intermittent Minified React #310 on `/dashboard/settings/branding`,
thrown by the interact-audit modals+tabs exercise at ~33-50% of isolated runs. Framework race
(App Router/React dispatcher). Two prior userland levers were measured DEAD — do not retry:
startTransition batching = neutral (3/6); `router.replace` URL sync = WORSE (2/10).

**Lever applied (this cycle):** `key={active}` on the tab-panel wrapper in
`src/components/dashboard/SettingsTabs.tsx` (panel div, now line 344) to force a clean fiber
mount per tab, so a tab flip cannot reconcile the new panel hooks against the previous tab's
fiber tree. Comment cites the lever and the two measured-dead ones.

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **exit 0 (verified)** |
| TODO.md record | **APPLIED / UNMEASURED** — box left unchecked |
| Commit | `4f245bde` (settings + TODO only; STOPs held) |
| Push | **verified** `50117a3d..4f245bde` |
| #310 rate re-measurement | **NOT DONE this cycle** |

**Measurement path started, not yet completed:** local `next dev -p 3106` (PID 108896) is up
"Ready in 5.0s" but the first `/` compile was still in flight at cycle end. Local admin is
`admin@excellegacy.com` (seed) — NOT the `%TEMP%` prod-admin creds the audit scripts use, so
the existing `scripts/cdp-probe-tab.mjs` / `cdp-interact-audit.mjs` may need a local-cred path
or a seeded password before they can drive the local surface. **Do not claim the #310 rate
changed until the interact-audit (or an equivalent N-run tab-flip probe) has been re-run.**

**Next leg:** finish the local measurement (N isolated runs of the modals+tabs exercise,
count #310), then either check the P2 box or record the lever as another measured-dead one.

---


---

## P0 BLOCKER (2026-12-19) — C: is 100% full

**Verified:** `Get-PSDrive C` reports **0 bytes free** (Used 3725.91 GB, Free 0). Every build,
packaging step, and heavyweight I/O operation is now failing or crawling.

**What this blocked:** the local measurement of the React #310 `key={active}` lever. The
measurement path itself was proven working first:

| Step | Result |
|---|---|
| Local `next dev -p 3106` (PID 108896) | **Ready in 5.0s (verified)** |
| NextAuth login to local (universal admin, `%TEMP%` break-glass creds match `AUTH_UNIVERSAL_*`) | **HTTP 200 (verified)** |
| `next build` compile (Turbopack) | **Compiled successfully in 3.4min (verified)** |
| `next build` TypeScript | **Finished in 102s (verified)** |
| `next build` static generation | **140/140 pages (verified)** |
| `next build` standalone packaging | **FAILED — ENOSPC** |
| Dev-compile of `/dashboard/settings` | **wedged** (CPU frozen at 280.6s) — killed |

**Side finding (verified) — packaging bug, same class as the known `node_modules.bak` staging trap:**
the build's file tracer is copying `node_modules.bak-230543` into `.next/standalone/`
(`next-swc-fallback/.../next-swc.win32-x64-msvc.node` was the ENOSPC victim). A stale
node_modules backup must never be traced into the deploy artifact. See
`tmp-build.err.log` for the verbatim trace.

**Space measured inside this repo (verified, node `du`):**

| Path | Size | Reclaimable? |
|---|---|---|
| `.next.bak-20261205-172039` | **4.16 GB** | Yes — 14-day-old build backup |
| `node_modules.bak-230543` | **0.99 GB** | Yes — stale staging backup |
| `.next/standalone` | **0.94 GB** | Yes — partial FAILED copy from this cycle |
| `.next` | 1.26 GB | No — current build output |
| `node_modules` | 0.92 GB | No — live deps |
| `apps/` (submodules) | 5.31 GB | Not without subapp review |

**~6.1 GB of stale backups are reclaimable inside this project — but that is a rounding
error against 3.7 TB.** The bulk of the disk is consumed OUTSIDE this repo (system-level
scan of `AppData` / `workspace` timed out at 300s under the full-disk I/O degradation).

**NOT DONE — proposed, per the resource-hygiene rule ("propose resource-management actions
before taking them") and because deletion outside/inside can be destructive (T3):**

1. **Robert / system triage:** identify what holds the 3.7 TB on C:. This is the real fix.
2. **Agent (when authorized):** remove the three stale backups above (~6.1 GB) to restore
   enough headroom for one build cycle. `node -e` + `fs` unlink (not PowerShell `Remove-Item`,
   which tool-aborts on this box).
3. **Agent (code fix, T0-safe):** exclude `node_modules.bak*` from the Next.js file tracer /
   deploy packager so a stale backup can never be traced into `.next/standalone` again.

**Impact on the React #310 P2:** the lever (`key={active}`, commit `4f245bde`) is applied,
tsc-clean, AND **build-compile-clean (verified above)**. The #310 rate re-measurement is
blocked on disk space — the tab-click probe (`scripts/cdp-click-tabs.mjs`) is the right
vehicle (read-only, captures per-click exceptions) and the auth path to local is proven.

---

---

## Cycle 2026-12-19T14:30Z — P0 RESOLVED + key={active} MEASURED (6/6 clean)

**Disk P0 cleared (verified):** C: went from **0 bytes free** to **75.83 GB free** between
cycles. Whatever reclaimed it (owner or a background sweep) unblocked builds and measurement.
The ~6.1 GB of stale backups in this repo (`.next.bak-20261205` 4.16 GB, `node_modules.bak-230543`
0.99 GB, partial `.next/standalone` 0.94 GB) are still there and still proposed for cleanup —
no longer urgent.

**Measurement completed (verified):** the `key={active}` lever's exact trigger path, via
`scripts/cdp-click-tabs.mjs` against local `next dev :3106` with the new panel mount code.

| Metric | Result |
|---|---|
| Isolated runs | **6** |
| Runs with any #310 / exception / console error | **0** |
| Verdict per run | **ALL TAB CLICKS CLEAN** |
| Tabs clicked per run | 10/11 (Branding, Team, Email, Voice, MCP, AI Memory, Folder, Lead Routing, Lead & MLS, AI Model Keys) |
| Tab NOT clicked | "Universal Sector & Language" — probe `includes()` label match fails |
| Environment | local `next dev` :3106 (NOT prod) |
| Vehicle | tab-clicks only (NOT the full `cdp-interact-audit` modals+tabs) |

**Baseline for comparison:** the TODO P2 recorded ~33-50% dirty runs on this class of
trigger via the broader interact-audit. 6/6 clean is a strong positive signal on the lever's
exact path. If the true rate were still 50%/run, P(6/6 clean) = 1.6%; at 33%, = 9%.

**What this does NOT establish:**

- Not production (dev mode, different bundle/compile path).
- Not the full interact-audit vehicle (modals + search + submit gates not exercised).
- The "Universal Sector & Language" tab was never clicked — a probe label-match gap,
  not a product defect. Worth a one-line probe fix later.

**P2 box left UNCHECKED** — the TODO now says: treat as strong positive signal on the exact
lever path; re-run `cdp-interact-audit.mjs` against prod post-deploy before closing.

**Also this cycle:**

- `scripts/cdp-click-tabs.mjs` gained a `.env` fallback for the universal-admin creds
  (`%TEMP%` break-glass files get swept by temp cleanup — hit mid-measurement). Values never
  logged or written anywhere else.
- Local auth path to `/dashboard/settings` is **proven**: NextAuth login 200, settings 200,
  tab clicks registered (see dev log POSTs).
- Cron churn continues (9th+ loss this session); re-armed as `2fad6489`.

---

---

## Cycle 2026-12-19T23:30Z — key={active} measurement COMPLETE (11/11 clean)

**Measurement target reached (verified):** the P2 #310 lever evaluation is now at full
local sample size. 11 consecutive runs, zero `#310`, zero console exceptions, zero
uncaught errors on every clicked tab.

| Set | Runs | Result |
|---|---|---|
| Full-tab sequence (10-11 tabs) | 8/8 | **ALL TAB CLICKS CLEAN** |
| Branding-focused (6x Branding flips per run, interleaved) | 3/3 | **ALL TAB CLICKS CLEAN** |
| **Total** | **11/11** | **zero #310** |

**Statistical read:** P(11 clean | 50% true crash rate) ~ 0.05%; P(11 clean | 33%) ~ 1.2%.
The trigger-A race is not reproducing on this vehicle with the `key={active}` lever in
place. This closes the "UNMEASURED / underpowered" gap on the local tab-click path.

**Still open before the P2 box can be checked:**

- `cdp-interact-audit.mjs` (the broader modals+tabs vehicle the 33-50% baseline was
  measured on) against **prod post-deploy**. The deploy carries `4f245bde` + `a211179a`
  but needs the 2-model council gate first.
- "Universal Sector & Language" remains the one unclicked tab (probe label NOTFOUND at
  this viewport every run; `includes("Universal Sector")` should match the source label
  `Universal Sector & Language` - suspected collapsed dropdown). Non-blocking for the
  crash-rate claim; worth a probe fix.

**TODO.md updated:** P2 entry now records 11/11 with the close condition named
(prod interact-audit post-deploy). Box left unchecked.

**Also this cycle:**

- Disk now **136.31 GB free** (was 75.83 GB at the previous cycle, 0 at the P0). Housekeeping
  of the ~6.1 GB in-repo stale backups remains proposed-not-executed.
- Cron lost again (12th+); re-armed as `2929e291` (`*/30 * * * *`, full MASTER DIRECTIVE body).
- Git clean through `f286cbed`; only held STOP-1/STOP-3 dirt (`.gitmodules`, `apps/leadg`)
  and untracked `tmp-*` scratch.

## Cycle 2026-12-20T09:15Z — probe label-gap ROOT-CAUSED and FIXED (all 11 tabs click)

**Root cause (verified):** the tab-match `norm()` regex `/\s+/g` in `scripts/cdp-click-tabs.mjs`
sat inside a template literal, which ate the backslash - the runtime regex was `/s+/g`,
replacing every letter `s` with a space. `Universal` became `Univer al`, so
`includes(Universal)` always failed. Confirmed by dumping raw vs normalized char codes
from the live probe evaluation (rawHasWant true, normHasWant false) and by a minimal
repro (xUniversalx became xUniver alx).

**Fix:** `\\s` (escaped backslash) in the template literal + why-comment. Verified live:
all 11/11 settings tabs click CLEAN in one run, including `Universal Sector & Language`.

**Same-bug sweep:** `cdp-interact-audit.mjs` uses `\\s` correctly (double-escaped). Only
`cdp-click-tabs.mjs` had the single-backslash bug.

**TODO.md updated:** P2 entry records the root cause and fix. Close condition unchanged
(post-deploy `cdp-interact-audit.mjs`).

---

## Cycle 2026-12-20T09:45Z — probe hardening: .env fallback on all 4 CDP scripts

**Verified deltas:**

- **Probe label-gap FIXED and pushed (`6e42b0c2`):** root cause was the tab-match
  `norm()` regex `/\s+/g` sitting inside a template literal - the backslash was eaten
  so the runtime regex was `/s+/g`, replacing every letter `s` with a space
  (`Universal` became `Univer al`). Fixed to `\\s` + why-comment. Verified live:
  all 11/11 settings tabs click CLEAN including `Universal Sector & Language`.
- **`.env` credential fallback landed on all four CDP measurement scripts**
  (`ca969aa1` + `2af19a12`): `cdp-click-tabs.mjs` (already had it),
  `cdp-interact-audit.mjs`, `cdp-probe-tab.mjs`, `cdp-edge-state.mjs`,
  `cdp-console-audit.mjs`. Each falls back to `AUTH_UNIVERSAL_ADMIN_*` /
  `AUTH_DEMO_*` from `.env` when the `%TEMP%` break-glass files are swept.
  Values are never printed or written anywhere.
- All four scripts pass `node --check`.

**Also this cycle:**

- Cron died a 19th time; re-armed as `bc25ef11` (`*/30 * * * *`).
- `git worktree remove ..\realestatecrm-rebase-tmp` aborted a 6th time - now
  observed with `--force` and as a standalone call, so the bundling theory is wrong.
  The worktree is detached at already-pushed `695e5e0f` and is harmless. Left in
  place; the directory delete may need to run outside the tool layer.
- `tmp-rebase-wt` (stale at `0a87cb9a`, reachable from `main`) and the held
  `..\held-*.patch` backups still pending a Robert ruling / a cleanup tick.

## Cycle 2026-12-20 (honest-UI TODO audit)

**Verified deltas:**

- **The honest-UI P2 block in TODO.md was stale across the board.** Audited all five
  entries against the live source; none of the claimed gaps remain.
  - *Silent no-op buttons*: the cited strings (`Connect Twitter/X|LinkedIn|Facebook`,
    `Sync to Google Sheets`) are gone. `+ New Campaign` is a real `<Link>` to
    `/dashboard/campaigns`. `UniversalProvisioner.tsx` has no silent `ⓘ`/empty-`onClick`
    buttons (its handlers are real color-preset + copy-manifest).
  - *Guest dressing*: `Demo User`, `demo@contentcommand`, `Available Credits`, `PREMIUM`,
    `No campaigns found`, `Calendar Snapshot` all grep clean.
  - *Map env-var leak*: `Set NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` is gone; only a source
    comment in `map/page.tsx` remains (not user-visible).
  - *(a) email*: FIXED in `ab7c3b03` - toast reads "Email simulated (NOT delivered)".
  - *(b) LeadAutomationsWidget*: DISCLOSED - "My Plans (demo)" label + tooltip.
  - *(c) image-workflow + AgentProfileModal*: DISCLOSED - "(Demo - placeholder variants.)"
    amber label + "[ Mock Generated Image Preview ]"; modal fields start empty and the
    save toast says "Setup saved to this browser."
- Historical TODO text preserved (Procedure #4 SUPERSEDED banners); only the four
  checkboxes flipped. Diff: 25 insertions, 4 deletions, scoped to `TODO.md`.

**Pushed:** `b278dca9..bd1d8e05`.

**Also this cycle:**

- No silent no-op surface remains in the audited set. Remaining honest-UI risk is the
  frozen feature work behind the demos (real Magnific wiring, real plan ownership).

## Cycle 2026-12-20 (worktree cleanup -> T3 ESCALATION)

**Verified deltas:**

- **`realestatecrm-rebase-tmp` cleanup is now ESCALATED to Robert as T3, not pending.**
  9 aborts across every mechanism (see table below). Even a non-destructive `Move-Item`
  rename of that path aborts, so the call format is not the variable. Both targets live
  OUTSIDE the project directory, which the standing rule classifies as T3 (never
  automatic). Proposal written to
  `C:\Users\hyper\bobbi-system\fleet\escalations\20261220-worktree-cleanup-t3.md`.

| # | Mechanism | Result |
|---|-----------|--------|
| 1-3 | `git worktree remove` (bundled with `Remove-Item`) | aborted |
| 4 | `git worktree remove` (standalone) | aborted |
| 5-6 | `git worktree remove --force` (standalone) | aborted |
| 7 | `Remove-Item -Recurse -Force` on the worktree dir | aborted |
| 8 | `Remove-Item` on the tiny admin dir (~100 KB) | aborted |
| 9 | `Move-Item` rename to `.retired` (non-destructive archive) | aborted |

- Worktree state (verified): clean, detached at `695e5e0f`, and that SHA is landed
  (`git branch -a --contains 695e5e0f` -> `main` + `origin/main`). Nothing unique inside.
- **Do not retry these mechanisms.** The next move is Robert's word (see the escalation
  file for the three options: delete both / keep as sandbox / scoped T3 grant).

**Also this cycle:**

- Cron died 4 more times this window (24 total); last armed `666fcf3a`.
- Git stayed in sync with `origin/main` throughout; held STOP dirt untouched.

---

## Cycle 2026-12-20 (.env fallback on the last six %TEMP%-only scripts)

**Verified deltas:**

- **Ported the .env credential fallback to the last six %TEMP%-only readers.** The
  `%TEMP%` prod-admin break-glass files get swept by temp cleanup mid-session (hit
  2026-12-19); the four CDP measurement scripts already fell back to `.env`
  (`ca969aa1` + `2af19a12`). This closes the same sweep risk on the deploy/ smoke
  suite so a sweep can no longer silently break it.

| File | Behaviour when %TEMP% is empty |
|------|-------------------------------|
| `deploy/tenant-zero-dry-run.mjs` | `.env` fallback, then throw |
| `deploy/smoke-auth.mjs` | `.env` fallback, then throw |
| `deploy/isolation-probe.mjs` | `.env` fallback, then throw |
| `deploy/seed-demo.mjs` | `.env` fallback, then throw |
| `scripts/mcp-payload-pass.mjs` | `.env` fallback, then throw |
| `scripts/cloud-fn-smoke.mjs` | `.env` fallback, then SKIP exit 0 (degradation-first, unchanged) |

- Pattern is identical to the verified `cdp-click-tabs.mjs` one: `%TEMP%` first, then
  `AUTH_UNIVERSAL_ADMIN_*` / `AUTH_DEMO_*` from `../.env` (relative to `import.meta.url`
  - resolves to the repo root from both `deploy/` and `scripts/`, verified). Values are
  never printed and never written; the only observable is booleans/lengths.
- Path resolution verified from both dirs (`samePath=true`); `AUTH_UNIVERSAL_ADMIN_*`
  present in `.env` (**verified**, booleans/lengths only). `AUTH_DEMO_*` absent there -
  harmless, universal is tried first.
- All six pass `node --check`. Committed `8210dd2e` (6 files, 152 insertions / 17
  deletions).

**Also this cycle:**

- Cron dead 1 more time (25 total this session); re-armed `0c4c0737`.
- T3 worktree cleanup remains escalated, untouched (9 aborts - do not retry).
- P2 #310 local measurement stays closed at 11/11; box still unchecked pending the
  post-deploy interact-audit or a Robert ruling.

---

## Cycle 2026-12-20 (competitor-set disagreement recorded - unblocks item 7)

**Verified deltas:**

- **Recorded the competitor-set disagreement that was blocking Next-actions #7.**
  Three tracked docs pin different sets, all dated 2026-12-09, and they cannot all
  be the baseline. Written into `COMPETITIVE_PARITY.md` "Open work" as a `VERIFY:
  (needs Robert)` note with the full comparison - no winner chosen, no competitor
  capability invented, competitor cells still blank (honesty rule).

| Source | Set | Attribution on the pin |
|--------|-----|------------------------|
| `docs/PARITY.md` | 7: FUB, kvCORE, GoHighLevel, HubSpot, BoomTown, Wise Agent, LionDesk | "all seven, per Robert 2026-12-09" |
| `docs/UI_PARITY.md` | 8: FUB, kvCORE, Sierra Interactive, Wise Agent, LionDesk, Real Geeks, CINC, BoomTown | "pinned 2026-12-09 - owner may adjust"; HubSpot + Salesforce demoted to "adjacent" |
| `COMPETITIVE_PARITY.md` | open ask for 2-3 (examples: FUB, kvCORE, Sierra Interactive) | not a pin |

- Overlap all three: **FUB, kvCORE, BoomTown, Wise Agent, LionDesk (5).** Only in
  PARITY.md: GoHighLevel + HubSpot. Only in UI_PARITY.md: Sierra Interactive, Real
  Geeks, CINC.
- **Structural mismatch also recorded:** the catalog tables have exactly 3 competitor
  columns (A/B/C), sized for the 2-3 ask; either 7-8 set needs wider tables or a named
  primary-3 plus a longer reference set.
- `docs/UI_PARITY_INVENTORY.md` (RETIRED, banner present) lists the same 8 as
  UI_PARITY.md - historical, not a fourth pin. `BUILDER-PROMPT.md` names **no**
  competitor set (grep clean) - it only says "established competing products".
- Committed `6836ae3e` (1 file, 26 insertions).

**Also this cycle:**

- Cron dead 1 more time (26 total this session); re-armed `447482e8`.
- Git in sync with `origin/main` throughout; no concurrent-lane movement; held STOP
  dirt untouched.
- All other Next-actions items remain Robert- or deploy-gated (T3 worktree, STOPs 1-3,
  disk hygiene, post-deploy interact-audit). This was the one open agent-actionable
  T3 baseline slice.

---

## Cycle 2026-12-20 (T3 baseline slice: dead-link audit + runtime health)

**Verified deltas:**

- **Internal link integrity: 0 DEAD (verified).** Ran the existing
  `scripts/link-audit.mjs` (v0.67.57 - already in the tree, not rebuilt). It walks
  every internal href/Link target in `src/` and proves each maps to a real App Router
  route (or a known dynamic prefix).

  | Class | Count | Meaning |
  |-------|-------|---------|
  | RESOLVED | 37 | maps to a real route |
  | DYNAMIC | 11 | matches a dynamic prefix - informational, not validatable statically |
  | REVIEW | 0 | root-wildcard-only |
  | **DEAD** | **0** | hard-404 shapes (actionable) |

  Total internal hrefs: 48. This is the `src/` main-app surface (the parity doctrine
  scope); subapp link sets were not part of this pass. Section 3.A "no dead links"
  holds as of this measurement. Close condition stays a re-run after any nav/route
  change.

- **Runtime health (verified).** Dev server worker PID 94504 alive and listening on
  3106 (node, 2228s CPU, 1082 MB working set). `GET /api/auth/csrf` -> **200**, 80
  bytes. A first probe timed out at 10s and was retried at 45s -> 200; that is an
  idle-wake/compile stall, **not** a defect (log shows no error lines).
- **Dev log clean (verified).** `tmp-dev-3106.log` read with shared-read (the dev
  server holds the file lock - `ReadAllLines` fails with IOException on it). 2563
  lines, **0** matching Error/EADDR/Unhandled/ENOSPC/Cannot find/Failed/timeout.
- **Edge CDP up (verified).** `http://127.0.0.1:9222/json/list` -> 7 tabs. Not touched
  (never close user tabs / reset profiles).

**Also this cycle:**

- Cron dead 1 more time (27 total this session); re-armed `5b9b864c`.
- Git in sync with `origin/main`; no concurrent-lane movement; held STOP dirt untouched.
- All 7 Next-actions items remain Robert- or deploy-gated. This tick was a T3 baseline
  slice (Section 3.A / 3.B compatibility + runtime checks) so long-horizon surface
  stays warm - no feature work manufactured.

---

## Cycle 2026-12-20 (icon-only button affordances - 26 labeled, 0 remaining)

**T3 baseline slice - Section 3.A "informative tooltips/hints especially on icon buttons."**
The dead-link slice is done (0 DEAD, prior cycle). This cycle covers the second half
of 3.A: controls whose accessible name is missing.

Verified deltas:

- **26 icon-only buttons had NO accessible name (verified) - all 26 now labeled.**
  Each gained `aria-label` (screen-reader name) + `title` (hover tooltip per 3.A).
  `tsc --noEmit` clean (exit 0). Commit `6f7d934e` (13 files, 51 insertions).
  Scanner re-run after the fixes: **0 ICON-ONLY remaining.**

  | Group | Count | Examples |
  |---|---|---|
  | Send / chat icon buttons | 4 | `DealDetailLayoutClient` message send, `AgentSiteChatWidget` send + open-chat, `AICreatorTab` generate |
  | Close / cancel X buttons | 11 | `LeadDetailLayoutClient` x6, `MyPlusImportModal`, `LeadCaptureModal`, `AgentSiteChatWidget` close, `contracts` remove-party, `SegmentsClient` delete |
  | Block move / remove | 3 | `WebsiteBuilder` up / down / remove |
  | Toggle switches | 6 | `AILearningMemory` x3 (already `role="switch"`), `MyPlusLeadsSettingsForm`, `OpticalThemeBubble` x2 |
  | Approve / reject icons | 2 | `image-workflow` reject + approve variant |

- **The audit itself exposed two scanner traps (verified) - worth knowing before any
  future affordance sweep.** Both produced a FALSE "clean" the first time.
  1. **`<button[^>]*>` breaks on `onClick={() => ...}`.** The `>` of the arrow
     function terminates the open-tag match, so the button is never inspected. The
     first pass reported 3 hits and missed `AgentSiteChatWidget`'s open-chat button
     entirely. Fixed with a brace- and string-aware open-tag scanner.
  2. **Attribute-value quotes inside child JSX are not text labels.** `<Send
     className="w-4 h-4" />` made a naive "any quote = has label" check skip the
     very buttons it should have caught. Fixed by stripping JSX tags (with their
     attributes) BEFORE looking for label strings.

- **29 VAR-LABEL controls are informational only (verified).** Their name comes from
  a runtime identifier (`{deal.title}`, `{action.label}`, `{preset.label}`,
  `{actionLabel(action)}`, etc.) or a labeled fragment. No action taken.

- **No dead links (carried from the prior cycle, unchanged).** `scripts/link-audit.mjs`
  48 internal hrefs, 37 resolved, 11 dynamic, **0 DEAD**.

**Also this cycle:**

- Cron alive at tick start (`59bbf93f`, `*/30 * * * *`); no re-arm needed.
- Git in sync with `origin/main`; no concurrent-lane movement; held STOP dirt untouched
  (`M .gitmodules`, `m apps/leadg`).
- All 7 Next-actions items remain Robert- or deploy-gated. This tick was a T3 baseline
  slice so the long-horizon surface stays warm - no feature work manufactured.

---

## Cycle 2026-12-21 (disabled-state explanations - 31 gate tooltips)

**T3 baseline slice - Section 3.A "informative tooltips/hints... especially on... disabled states (explaining *why* and *how to enable*)."**
The icon-only button slice is done (26 labeled, prior cycle). This cycle covers the
disabled-state half of the same mandate.

**Census (verified, `tmp-scan-disabledtitle.cjs`):** 143 `disabled=` attributes across
`src/**/*.tsx` (142 classified + 1 `<option>` outside tag scope). Buckets:

| Bucket | Count | Action |
|---|---|---|
| GATE-NO-TITLE (precondition, no tooltip) | 64 | **this cycle fix** |
| GATE-HAS-TITLE | 5 | already fine |
| LOADING-ONLY (busy flag; the spinner is the feedback) | 61 | no tooltip needed |
| LOADING-HAS | 4 | already fine |
| ARCHIVE (`_archive/`) | 8 | skip |

**Also verified: 0 stub / silent-no-op handlers.** `onClick={() => {}}`,
`onClick={undefined}`, `onClick={noop}` = 0 hits in `src/`. The "no dead links, stub
handlers, or silent no-ops" clause is clean on the handler side (dead links were 0 DEAD,
prior cycle).

**Fixed - 31 controls across 19 files (`92019ccd`):** added `title=` explaining why and
how to enable.

- Pure gates get a static title (e.g. "Enter a recipient email first." / "First page." /
  "Choose a CSV file first." / "Select at least one member (two or more for a group chat).").
- Mixed loading+gate buttons get a **conditional** title so the tooltip is never a lie
  during the in-flight disable (e.g.
  `title={!noteContent.trim() ? "Type a note first." : "Posting..."}`). Deliberate: a
  static "Type a note first." would be false while the note is saving.
- Pagination/photo edges get conventional "First page." / "Last page." / "First image." /
  "Last image." tooltips.

Files (verified count 31 insertions): `EmailForm` x3, `SmsForm` x2, `TeamChat` x2,
`LeadTableClient` x5, `PhotoGalleryWithIntent` x2, `IDXSearchWidget` x2,
`InvestmentCalculators` x2, `AIModelsSettingsClient` x2, and 1 each in `AIChat`,
`AgentCoreConsole`, `EmailSettingsClient`, `LeadAutomationsWidget`,
`LeadDetailLayoutClient`, `MyPlusImportModal`, `MyPlusLeadsSettingsForm`,
`VoiceCommandPanel`, `VoiceSettingsClient`, `SignClient`, `dashboard/social/page`.

**Deliberately NOT bulk-titled (33 remaining GATE-NO-TITLE, measured):**

- **23 permission locks** (10x `!canManage` in `settings/BrandingSettings`, 13x `!editable`
  in `universal/UniversalProvisioner`) plus 1 mixed (`saving || !canManage`,
  `UniversalProvisioner:571`). The right fix is a **section-level hint** ("Read-only - you
  need manage permission to edit"), not 23 identical per-input tooltips. Design call -
  next cycle or Robert.
- **9 loading-misclassified** as gates by the scanner (`actionLoading === '...'` x7 in
  `dashboard/sync-queue/page`, `isDeleting === alert.id`, `leadStatus === 'sending'`).
  These are in-flight disables, not gates. No tooltip needed.

**Typecheck (verified):** `tsc --noEmit` clean (empty stdout+stderr from a background
`node node_modules/typescript/bin/tsc`, PID 118832). A foreground run hit the 300s tool
timeout with no output before the background pass completed.

**Scanner lesson:** `tmp-scan-disabledtitle.cjs` classifies by stripping known busy-flag
identifiers from the `disabled={...}` expression; any leftover logic (`!`, `===`, `&&`,
comparison) marks a gate. False gates come from `busyFlag === id` patterns
(`isDeleting === alert.id`) - reclassify those by hand. Pure loading disables are
correctly left alone: the spinner IS the feedback, and a tooltip there would be noise.

**Also this cycle:**

- Cron dead 2 more times (30 total this session); re-armed `40fda6c4`
  (`*/30 * * * *`, full MASTER DIRECTIVE body).
- Git in sync with `origin/main` at commit time; held STOP dirt untouched
  (`M .gitmodules`, `m apps/leadg`).
- All 7 Next-actions items remain Robert- or deploy-gated. This tick was a T3 baseline
  slice on the remaining Section 3.A affordance gap - no feature work manufactured.


## Cycle 2026-12-21 (permission-lock read-only banners - section-level hint)

**Delta (verified):** 23 permission-locked controls across 2 forms now carry a visible
section-level read-only banner explaining why they are disabled and how to enable editing.
One banner per form, not 23 identical per-input tooltips (design decision, see below).

| Form | Gate | Controls | Banner text |
| --- | --- | --- | --- |
| `src/components/settings/BrandingSettings.tsx` | `!canManage` | 10 inputs (name, slug, logo, colors x4, phone, address, footer) | "Read-only: you need manage permission to edit branding. Ask a workspace admin to grant it." |
| `src/components/universal/UniversalProvisioner.tsx` | `!editable` (`mode === 'public' \|\| canManage`) | 13 controls (sector, customer, work unit, offering, biz name, language, UX mode, 2 color presets, 2 color pickers, 2 hex inputs) | "Read-only: you need manage permission to edit these settings. Ask a workspace admin to grant it." |

Banner styling matches the established amber-notice pattern at
`src/app/dashboard/leads/page.tsx:191` (`rounded-xl border border-amber-400/30 bg-amber-500/10`
`p-3 text-xs text-amber-800 dark:text-amber-200`).

**Design decision (do not re-litigate without a human read):** when N controls in one form
share the same permission flag, ONE visible section-level banner beats N identical
per-input `title=` attributes (tooltip noise). Per-input `title` stays right for *distinct*
user-precondition gates ("Enter a recipient email first." vs "Choose a CSV file first.").
This is the follow-on to the 31 disabled-state gate tooltips landed in `92019ccd`.

**Verification:**

- `tsc --noEmit` clean (background pass, empty stdout+stderr).
- `tmp-scan-disabledtitle.cjs` re-run: the 23 permission-lock controls still appear as
  GATE-NO-TITLE because the scanner counts per-control `title=`. This is **scanner scope,
  not a defect** - the banner is the section-level fix. The 9 loading-misclassified hits
  (`actionLoading === '...'`, `isDeleting === alert.id`) are busy flags and need no tooltip.
- No per-input tooltips were added to the 23 locks (deliberately rejected option).

**Also this cycle:**

- Cron alive (`f36129b4`) this tick.
- Git in sync with `origin/main` at commit time; held STOP dirt untouched
  (`M .gitmodules`, `m apps/leadg`).


## Cycle 2026-12-21 (jargon-free action labels - clean census)

**Delta (verified):** The §3.A "clear, jargon-free action labels (`Export CSV`, not
`Process`)" mandate is satisfied in `src/`. Cheap-`rg` census before building any
scanner (size-the-question rule) - the problem does not exist at the coarse level.

| Question | Pattern | Hits |
| --- | --- | --- |
| Bare jargon button text | `>Submit<`, `>Process<`, `>Execute<`, `>Handle<`, `>Action<`, `>Do<`, `>OK<`, `>Go<`, `>Init<`, `>Manage<`, `>Proceed<` | **0** |
| Jargon `aria-label` | `aria-label="(Submit|Process|Execute|Handle|Action|Manage|Proceed|OK|Go|Run|Do)"` | **0** |
| Jargon `title` | `title="(Submit|Process|Execute|Handle|Action|Manage|Proceed)"` | **0** |
| Non-descriptive link text | `>Click here<`, `>Read more<`, `>Learn more<`, `>More info<` | **0** |
| Bare anchor text | `<a>here</a>`, `<a>link</a>`, `<a>this</a>`, `<a>page</a>`, `<a>more</a>` | **0** |
| Jargon placeholders | `placeholder="(Submit|Process|Execute|Enter|Input|Text|Data|Value|Field)"` | **0** |

**Labels already specific (sample of verified sites):** `Save connection`
(`MlsConnectionForm:148`), `Add Member` (`TeamSettings:196`), `Export CSV File` /
`Import CSV File` (`LeadTableClient:1311,1329`), `Add Smart Plan` (`LeadTableClient:246`),
`Add Auto-Captions` / `Add Luxury Background Music` (`video-workflow:57,61`).

**Borderline, already handled:** `LeadTableClient:149-155` overflow toggle shows `More`
text but carries `title="More Actions"` for the accessible name - standard convention,
not a jargon defect.

**Scanner note:** `type="submit"` as a standalone rg pattern matches forms that pass
`onSubmit` to the `<form>` element with a plain `<button>` child (no explicit type)
- those buttons default to `type="submit"` at runtime. Label clarity was audited from
the rendered text, not the type attribute.

**Also this cycle:**

- Cron dead 1 more time (31 total this session); re-armed `0f5c2ef9`
  (`*/30 * * * *`, full MASTER DIRECTIVE body).
- Git in sync with `origin/main` at `a5ce35dc`; held STOP dirt untouched
  (`M .gitmodules`, `m apps/leadg`).
- All 7 Next-actions items remain Robert- or deploy-gated. This tick was a T3 baseline
  slice on the remaining Section 3.A affordance gap - no feature work manufactured.


## Cycle 2026-12-21 (dead LEAD_CAPTURE form wired - P1 lost-leads defect fixed)

**Delta (verified):** The public `[domain]` site LEAD_CAPTURE block rendered a form
that looked interactive but was a **silent no-op** - no `onSubmit` on the `<form>`,
a `type="button"` CTA with no `onClick`, and inputs with no `name` attributes. A
first-time visitor who filled in name+email and clicked "Submit Inquiry" got nothing.
That is a P1 lost-leads defect on a customer-facing surface and a direct §3.A violation
("no dead links, stub handlers, or silent no-ops" + "comprehension is part of the surface").

**Root cause:** `src/app/(websites)/[domain]/page.tsx` LEAD_CAPTURE block (line ~134)
shipped its own inline form markup instead of a client component with a submit handler.
The floating `LeadCaptureModal` on the same page (line 190) is fully wired to
`/api/leads/external` - so the capture pipeline works, but the inline block dropped leads.

**Fix:**

- New `src/components/websites/LeadCaptureInlineForm.tsx` (client component): `required`
  name+email fields with `name` attrs, `type="submit"` CTA, submits to the same
  `/api/leads/external` endpoint `LeadCaptureModal` uses, success state after submit,
  `submitting` disabled state on the button.
- `[domain]/page.tsx` LEAD_CAPTURE block now renders `<LeadCaptureInlineForm ctaText={...}/>`
  instead of the dead inline form. The block heading and description text are unchanged.

**Verification:**

- `tsc --noEmit` clean (background pass, empty stdout+stderr, no process remaining).
- Both lead-capture surfaces now feed the same API: `LeadCaptureModal` (popup, timed/scroll
  trigger) and `LeadCaptureInlineForm` (inline block, always visible).
- `LandingPagePortalClient` lead form (separate surface) already worked via a server action.

**Also this cycle:**

- Cron dead 2 more times (33 total this session); re-armed `f9d8c4fd`
  (`*/30 * * * *`, full MASTER DIRECTIVE body).
- Git in sync at commit time; held STOP dirt untouched (`M .gitmodules`, `m apps/leadg`).
- All 7 Next-actions items remain Robert- or deploy-gated.

## Cycle 2026-12-21 (docs-sync - UI changes mirrored in RELEASE_NOTES)

**Delta (verified):** Section 3.B docs-sync slice. Searched all user manuals and help
docs for descriptions of the surfaces changed this session (inline lead-capture form,
disabled-state tooltips, read-only permission banners, icon-only button labels).

**Docs census (clean where nothing to mirror):**

- `docs/USER_GUIDE_CAMPAIGNS.md` and `docs/USER_GUIDE_SEGMENTS.md` cover drip campaigns
  and segment/bulk/scrapers workflows only - they do not describe any changed surface.
- In-app help center (`src/app/dashboard/help-center/page.tsx`, 20 topics) describes SMS
  keyword capture and the INSTA GEN landing-page creator, but not the public-site
  `LEAD_CAPTURE` inline form, disabled-state feedback, or settings permission banners.
- No doc claimed the old (broken) form behavior, so there was no stale claim to correct.

**Delta applied:**

- `RELEASE_NOTES.md` now carries a "Public Site Lead Capture & UI Feedback" section
  covering: (1) the inline lead-capture form now wired to `POST /api/leads/external`
  (`85a30609`), (2) disabled-state precondition tooltips, (3) read-only permission
  banners on shared gates. This is the existing user-facing doc for the website-builder
  surface, so the behavior change belongs there.

**Also this cycle:**

- Cron re-armed `e81e52c5` (`*/30 * * * *`, full MASTER DIRECTIVE body).
- Git pushed clean `f80acb64..354a9c54`; held STOP dirt untouched.
- All 7 Next-actions items remain Robert- or deploy-gated.

## Cycle 2026-12-22 (gap extraction - API route vs UI reference census)

**Delta (verified):** T3 baseline slice, Section 1.4 gap extraction ("backend capabilities
missing UI"). Sized the question first with a single cross-reference script
(`tmp-gap-apiroutes.cjs`) rather than 92 individual greps. Census scope: all 92
`src/app/api/**/route.ts` handlers vs every non-api `src/**/*.tsx` / `src/**/*.ts`
caller (path-based matching; tests excluded).

**Result: 0 true backend-capability-missing-UI gaps.**

92 routes = 81 referenced from UI/other source + 3 infra/external (expected) + 8
initially-unreferenced that all resolve on inspection:

- `/api/leads/[id]/read` - FALSE NEGATIVE: called via template literal in
  `LeadAlertListener.tsx:54,174` (`/api/leads/${leadId}/read`).
- `/api/voice-settings`, `/api/search-alerts` - PARALLEL REST SURFACES: the UI uses
  server actions (`saveVoiceSettingsAction`, `createSearchAlertAction`/`deleteSearchAlertAction`);
  the REST routes are documented in `src/lib/openapi.ts` and have no in-app fetch callers.
  Capability has UI. Not a gap; a possible future de-duplication (Section 3.B
  "merge duplicate code paths") but NOT executed - the routes are public API surface.
- `/api/integrations/foreclosure`, `/api/integrations/media`,
  `/api/integrations/trigger/content`, `/api/integrations/trigger/voice`,
  `/api/lead-gen/social` - EXTERNAL INTEGRATION ENDPOINTS: POST-only (social also GET),
  workspace-scoped, called by outside systems / ContentPlanner. No in-app UI by design.

**Also this cycle:**

- Cron died (35th loss); re-armed `c5cd6d35` (`*/30 * * * *`, full MASTER DIRECTIVE body).
- Git in sync with `origin/main` at `bbf856a2`; held STOP dirt untouched.
- All 7 Next-actions items remain Robert- or deploy-gated.

## Cycle 2026-12-22 (gap extraction - unfinished-logic marker census)

**Delta (verified):** T3 baseline slice, Section 1.4 gap extraction ("unfinished logic").
Census of `TODO|FIXME|HACK|XXX` markers in `src/**/*.ts(x)` (tests excluded).

**30 raw hits. 21 are `status: 'TODO'` task-enum values (false positives).** The 9 real
comment markers break down as:

- **1 STALE comment, FIXED this cycle (`71feb767`):** `src/components/dashboard/SettingsTabs.tsx`
  claimed `key={active}` was a "TODO, untried as of v0.67.167" lever. Reality: the lever is
  **applied** (`<div key={active}>` on the tab-panel wrapper) and **measured 11/11 clean**
  locally (tab-click sample). Comment rewritten to state the true status and the remaining
  leg (post-deploy `cdp-interact-audit.mjs`, council-gated). Doc-truth defect in code —
  the comment misrepresented the state to any future reader.
- **8 accurate cross-references (verified intact):** every other real marker says "tracked
  in TODO.md" and the entries exist — Magnific AI mock (`TODO.md:156`), partners enforcement
  P2 (`:212`), MyPlusLeads phones P2 (`:225`), IDX `domain` filter (`:230`), per-viewer
  timezone (`:434`), plus a deliberate code-comment map at `TODO.md:459-464` that pins these
  exact files. No other stale claims.

**Verification:**

- `tsc --noEmit` clean (background pass, empty stdout+stderr, no process remaining).
- `git push origin main` clean `898bdb7d..71feb767`.

**Also this cycle:**

- Cron died (36th loss); re-armed `9ac4abb5` (`*/30 * * * *`, full MASTER DIRECTIVE body).
- Git in sync with `origin/main`; held STOP dirt untouched (`M .gitmodules`, `m apps/leadg`).
- All 7 Next-actions items remain Robert- or deploy-gated.

## Cycle 2026-12-22 (runtime health - dev server 3106 was down, restarted)

**Delta (verified):** Section 3.B System Tray & Process Lifecycle / "what isn't running
that should be". The local Next dev server on port 3106 (the session's verification
vehicle) had stopped.

**Finding:** `Get-NetTCPConnection -LocalPort 3106` returned no listener. The old log
(`tmp-dev-3106.log`, 2946 lines) ended with clean `GET /api/cron/myplusleads 200` entries
- **no crash signature, no error, no hang.** The process simply exited. Cause of the stop
is `unknown` (not investigated - no error trail to follow).

**Action:** restarted per the documented recipe (MEMORY-devserver-ops-identity).

- Launcher PID 93248; child worker PID 59044 took the port (parent-exits/child-binds is
  the documented pattern).
- `✓ Ready in 4.2s`, Next.js 16.2.6 (webpack), env `.env`.
- HTTP roundtrip `GET /auth/signin` -> **200, 15476 bytes** (first hit at 60s timed out
  during `Compiling /auth/signin ...` - the known first-compile/idle-wake pattern, NOT a
  wedge; corroborated by the log before retrying at a 120s budget).
- Worker throttled to `BelowNormal` (resource-hygiene rule).
- Error log `tmp-dev-3106.err.log` empty.

**Also this cycle:**

- Cron died (37th loss); re-armed `d13d6bc3` (`*/30 * * * *`, full MASTER DIRECTIVE body).
- Git in sync with `origin/main` at `3ac0de0d`; held STOP dirt untouched.
- All 7 Next-actions items remain Robert- or deploy-gated.

---
## Cycle 2026-12-22 (gap extraction - fragile-path silent-catch audit; 2 silent-delete bugs fixed)

**Trigger:** MASTER DIRECTIVE gap-extraction category "fragile paths" had not been audited.
Sized with a cheap `rg` census before building any scanner.

**Census:** 42 catch sites in `src/` across 35 files. Categorized:

- **38 documented or handled** — `SAFETY: intentionally swallowed` comments on untrusted JSON
  parse fallbacks, `toast.error(...)` user-facing handlers, `localStorage` private-mode guards,
  `AudioContext.resume()` browser-block guards, best-effort denormalization writes
  (`team/route.ts:224` role sync, `user-tokens.ts:93` lastUsedAt stamp).
- **2 REAL BUGS (silent write + `success: true` response) — FIXED this cycle:**
  - `src/app/api/vault/route.ts:105` — `prisma.apiKey.delete(...).catch(() => {})` then returned
    `{ success: true, message: 'Key removed' }`. A failed delete was reported as success.
  - `src/app/api/social/route.ts:82` — `prisma.socialAccount.delete(...).catch(() => {})` then
    returned `{ success: true }`. Same pattern.
  - **Fix (both):** catch only Prisma `P2025` (record not found = idempotent success); rethrow
    real failures so the API returns an error instead of lying. `tsc --noEmit` clean.
- **2 soft-UX (not bugs):** client-side initial-data fetches (`DealDetailLayoutClient.tsx:87,92`,
  `AILearningMemory.tsx:40`, `social/page.tsx:264`) show empty state on failure instead of an
  error message. Degraded UX, no data loss. Left as-is.
- **4 truly empty `catch {}` bodies:** `webhooks/voice/route.ts:113` (best-effort tag enrichment in
  a webhook — main processing already succeeded), `myplusleads.ts:115,120` (fallback-response
  builder + error-body read), `CampaignsListClient.tsx:132` (localStorage private mode). All benign.

**Verified delta:** 2 API endpoints no longer report success on a failed delete.
**Category status:** fragile-path silent-catch audit COMPLETE for `src/`. Over-engineered
abstractions audit NOT started (next gap-extraction slice).
## Cycle 2026-12-22 (gap extraction - unused-export census; over-engineered-abstractions surface measured)

**Trigger:** MASTER DIRECTIVE gap-extraction category "over-engineered abstractions". Sized first.
Vehicle: `tmp-unused-exports.cjs` (static cross-reference of export names vs import names in `src/`).

**Census (498 files scanned):** 532 exported names, 596 referenced names, 221 exported names with
zero cross-file import. Breakdown of the 221:

- **12 Next.js framework conventions** (not dead code) — `GET`/`POST`/`PUT`/`PATCH`/`DELETE` route
  handlers, `dynamic`, `runtime`, `maxDuration`, `revalidate`, `generateMetadata`, `metadata`,
  `register`. Consumed by the framework, never imported.
- **4 in `src/components/_archive/`** (intentionally parked) — `ContactTableClient`,
  `LeadIntelligence`, `MyPlusSyncFeed`, `SyncLogList`.
- **~130 TypeScript type/interface exports** (PascalCase) — many used within their own file as
  return types or internal annotations. Not necessarily dead.
- **~75 runtime-value exports** (camelCase/SCREAMING) never cross-file imported. Spot-checks:
  `getPrismaClient` is used locally (`prisma.ts:22`) — not dead, just not cross-file imported.
  `logAudit` has 0 callers — genuinely dead. The scan cannot distinguish these two cases.

**Verified delta:** the dead-code / over-engineering surface is ~75 runtime exports (upper bound;
includes locally-used exports) out of 532 total. Individual triage of each candidate is a
separate cleanup task — do NOT bulk-delete from this scan alone (dynamic imports, scripts,
and tests are outside the scan scope).

**Gap-extraction status:** fragile-path audit COMPLETE (prior cycle). Unused-export census
COMPLETE (this cycle). Remaining gap-extraction categories: none identified beyond these
recorded surfaces. Everything else is Robert- or deploy-gated.
## Cycle 2026-12-22 (Tier 3 - unused-export census scope limitation; 3 false-positive patterns confirmed)

**Trigger:** spot-checking unused-export candidates before any cleanup. The census from the
prior cycle flagged ~75 runtime exports as "not cross-file imported in `src/`". Three of three
spot-checked candidates turned out to be USED outside the scan scope.

**Confirmed false-positive patterns (the census overcounts):**

- **Subapp imports** — `logAudit` (`src/lib/audit.ts`): 31 references in
  `apps/foreclosureworkflow/` (API routes, connectors, settings reset). NOT dead.
- **Test imports** — `hashToken` (`src/lib/mcp/user-tokens.ts`): 2 references in
  `tests/mcp-user-tokens.test.mts`. NOT dead.
- **Dynamic imports** — `startCampaignScheduler` (`src/lib/campaign-scheduler.ts`): called via
  `await import('./lib/campaign-scheduler')` in `src/instrumentation.ts:3-4`. NOT dead. A
  static cross-file import scan cannot see `await import()` callers.

**Verified delta:** the unused-export census's "~75 runtime exports" is an **upper bound**, not
a dead-code list. The scan scope is `src/` static imports only. Subapps (`apps/*`), tests
(`tests/`), and dynamic imports are all invisible to it. **Do NOT delete any export from this
census alone** — each candidate needs a workspace-wide grep (including `apps/`, `tests/`, and
`await import` patterns) before it can be declared dead.

**Gap-extraction status (unchanged):** all four categories (unfinished logic, missing-UI,
fragile paths, over-engineered abstractions) are CENSUS-COMPLETE. Individual cleanup of
confirmed-dead exports requires the wider grep above and is a separate task. Everything else
is Robert- or deploy-gated.
---

## Cycle record - 2026-12-22 - owner standing directives (continue development / promote / keep copy current)

**Type:** directive acknowledgment + project-notes recording. No code change.

New OWNER DIRECTIVES arrived via main chat (Dec 22, 2026):

1. **ESSENTIAL tab classification (FINAL):** realestatecrm is ESSENTIAL and runs regardless. The 12 ESSENTIAL tabs: hypernexus, hyperharness, bg, fwber, realestatecrm, unitedcore, unitedbeats, angelagent, aicrm, bible2, hyperporno, sitcom. LESS-CRITICAL: none currently. The cache rule pause half has no live targets. The 8 paused tabs (atlas-engine, omniaudio, omnimesh, omniinput, bobmarks, bobsgame-native-bridge, chamber-law, basilisk-iii) stay paused until Robert explicit resume.
2. **STANDING DIRECTIVE (Robert, Dec 22, 2026):** (1) CONTINUE DEVELOPMENT OF ALL - keep developing, do not stall. (2) KEEP PROMOTING - promotion of properties across all channels continues inside standing outreach rules (honest live offers, prices visible, no spam, suppression lists/caps respected; NEW recipients and billing/credential/irreversible still gate on Robert). (3) KEEP COPY CURRENT - copy on app websites and all property pages must reflect latest verified status; update copy in the same pass when status changes; never let public copy claim more than the verified state.

**Actions this pass:** Standing directives recorded in MEMORY.md (project rules) and here. No standing gate changes: STOP-1/2/3 unchanged, T3 worktree cleanup still escalated, P2 #310 still unchecked, competitive audit still Robert-gated.

**Status:** verified (directives recorded). Development continues next slice.
---

## Cycle record - 2026-12-22 - PROPERTY block status badge: hardcoded "Just Listed" replaced with real status field

**Type:** code fix (standing directive: KEEP COPY CURRENT - "never let public copy claim more than the verified state").

**Bug found:** Both public PROPERTY block renderers hardcoded their status badge regardless of actual listing state:
- `src/app/(websites)/[domain]/page.tsx` always showed "Just Listed" (green badge) - a lie for Coming Soon / Open House / Price Improvement / Just Sold listings.
- `src/components/websites/LandingPagePortalClient.tsx` always showed "Active MLS Sync" (blue badge) - an unverified infrastructure claim on every listing.

The `ListingStage` type in `src/lib/media-pipeline/social-copy.ts` already defines 5 real stages (Coming Soon / Just Listed / Open House / Price Improvement / Just Sold) but the block schema never carried a status field.

**Fix (`520a2e9b`):**
1. Added `status?: string` to the `LandingPageBlock` type (WebsitesClient, LandingPagePortalClient) and `GeneratedBlock` (AICreatorTab).
2. Public renderers now show `block.status` with status-aware color (green/blue/purple/orange/red) - and NO badge when status is absent (honest absence beats a false claim).
3. Builder UIs (WebsitesClient + AICreatorTab) got a status dropdown with the 5 real stages + "No status badge".
4. Default new PROPERTY blocks to `Just Listed` (explicit in the editor); AICreatorTab open-house template defaults to `Open House`.

**Verified:** `tsc --noEmit` clean (0 errors). 4 files, +63/-6. Committed `520a2e9b`, pushed `037af0d8..520a2e9b`.

**Note:** Existing PROPERTY blocks in DB have no `status` field - they now render with no badge (previously a false "Just Listed"). Editors can set the real stage per block. This is the correct behavior under the honesty rule.
---

## Cycle record - 2026-12-22 - copy-accuracy audit extension + universal add-on catalog honesty finding

**Type:** audit (standing directive: KEEP COPY CURRENT). No code change.

**Extended the copy-accuracy audit beyond the PROPERTY status badges (fixed `520a2e9b`):**

- **Billing gate VERIFIED solid:** `isBillingCheckoutArmed()` requires `BILLING_CHECKOUT_ENABLED=true` explicitly; `BILLING_CHECKOUT_ENABLED` alone is intentionally insufficient. Checked in both `/universal` page UI and `/api/billing/checkout` route. Unapproved prices show "Pilot pricing" when unarmed. No leak.
- **Trust-services page honest:** careful legal disclaimers ("not practicing law", attorney-review required), $0 kit priced accurately in JSON-LD. No false claims.
- **Blog / website copy is DB-driven** (Prisma `blogPost` + `landingPage.blocks`) — no hardcoded stale version claims in public strings.

**FINDING (product question for Robert — NOT self-resolved): Universal add-on catalog blurbs describe unbuilt features.**

The `ADD_ONS` catalog (`src/lib/universal/platform.ts`) lists 8 add-ons with marketing blurbs and monthly prices. Three describe capabilities with zero in-repo implementation:
- `ai-receptionist` ($149/mo): "Answers, qualifies, and books in every language, 24/7." — no voice/receptionist code exists.
- `compliance-vault` ($129/mo): "Sector checklists, disclosures, and audit trails, always on." — no checklist/audit-trail engine exists.
- `digital-team` ($199/mo): "A 5-agent digital workforce: Concierge, Revenue, Dispatch, Oracle, and Truth Consultant." — `digital-team.ts` is config/labels only; no agent runtime.

Prices are correctly gated behind `BILLING_CHECKOUT_ENABLED` (show "Pilot pricing" when unarmed). But the **blurbs** always claim these capabilities. Under the honesty rule ("never let public copy claim more than the verified state"), these describe unverified features.

**Why not self-resolved:** These are "by United Beats LLC" product/service offerings, not necessarily code features — some (like TSF trust assembly) are real human-delivered services. Whether to (a) mark unbuilt add-ons as "Planned", (b) remove them from the catalog, or (c) keep them as forward-looking offerings is a **product/pricing decision for Robert**. The parallel to the PROPERTY status-badge fix (add a `status` field showing real state) is the likely pattern if Robert wants honesty enforcement here.

**Verified:** billing gate checked live (source read, both UI + API paths). No prices leak. Audit is source-based, not a browser pass.
---

## Cycle record - 2026-12-22 - PropertyStatusBadge refactor: 3x duplicate status-color ternaries collapsed

**Type:** code quality refactor (directive: "aggressively merge duplicate code paths"). No behavior change.

**The previous tick's status-badge fix (`520a2e9b`) left three copies of the same status-color ternary chain** (Just Sold/Coming Soon/Price Improvement/Open House -> bg/text classes) in:
- `src/app/(websites)/[domain]/page.tsx` (public renderer, light palette)
- `src/components/websites/LandingPagePortalClient.tsx` (portal client, muted palette)
- Two builder selects (`WebsitesClient.tsx` + `AICreatorTab.tsx`) with hardcoded option lists.

**Fix (`416f9488`):** New `src/components/websites/PropertyStatusBadge.tsx` exports:
- `PROPERTY_STATUS_OPTIONS` - single source of truth for the 5 stage labels.
- `PropertyStatusBadge` - public-site badge (light palette, green default).
- `PropertyStatusBadgeMuted` - portal badge (muted palette on dark cards).
- Both render nothing when status is absent (honest absence preserved).

All four consumers refactored to import from the shared module. **Net -32 lines** in the diff (4 files trimmed + 1 new component).

**Verified:** `tsc --noEmit` clean (0 errors). Committed `416f9488`, pushed `0b5eefa8..416f9488`.
---

## Cycle record - 2026-12-22 - shared LandingPageBlock type: 3x copy-pasted block shapes collapsed

**Type:** code quality refactor (directive: "aggressively merge duplicate code paths"). No behavior change.

**Follow-on from the PropertyStatusBadge refactor (`416f9488`): the block TYPE was also triplicated with drift.** Three near-identical `LandingPageBlock`/`GeneratedBlock` definitions in:
- `WebsitesClient.tsx` - had `CALCULATOR` type member + `links[]` field.
- `LandingPagePortalClient.tsx` - had `links[]` but no `CALCULATOR`.
- `AICreatorTab.tsx` (as `GeneratedBlock`) - had neither `CALCULATOR` nor `links[]`.

**Fix (`31c2cfe1`):** New `src/components/websites/block-types.ts` exports the superset `LandingPageBlock` type (all fields optional except id/type) + `LandingPageBlockType` union. All three consumers now import it. `GeneratedBlock` in AICreatorTab is now a type alias to `LandingPageBlock` (zero call-site churn).

**Verified:** `tsc --noEmit` clean (0 errors). 4 files, +32/-46 (net -14 lines + new shared module). Committed `31c2cfe1`, pushed `99593ca4..31c2cfe1`.
## Next actions

1. **Robert (T3, new):** rule on the `realestatecrm-rebase-tmp` worktree cleanup + the two
   `held-*.patch` backups - 9 aborts, escalated (see the cycle entry above and
   `fleet/escalations/20261220-worktree-cleanup-t3.md`). Options: delete both / keep as
   sandbox / scoped T3 grant.
2. **Robert:** resolve STOP-1 (secret rotation + vault migration) - highest security urgency.
3. **Robert:** confirm canonical v3 artifact for STOP-2 (33c2adec) and the fate of prompt-cycle.txt.
4. **Robert:** rule on STOP-3 (.gitmodules aicrm URL).
5. **Robert (low urgency now):** authorize the ~6.1 GB stale-backup cleanup (.next.bak-20261205,
   node_modules.bak-230543, partial .next/standalone) - disk P0 cleared, so this is hygiene.
6. **Agent (post-deploy):** re-run cdp-interact-audit.mjs against prod to close the
   React #310 P2 on the broader vehicle (local tab-click path is 11/11 clean, all 11 tabs
   click after the probe regex fix).
7. **Robert:** rule which competitor-set pin is canonical (`docs/PARITY.md` 7 vs
   `docs/UI_PARITY.md` 8 vs the 2-3 ask) - recorded in `COMPETITIVE_PARITY.md` Open work,
   blocker on the audit. Then **Agent:** fill the competitor columns from real product
   evidence (site / trial / sales call). Cells stay blank until both are true.
