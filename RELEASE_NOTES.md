
## Multi-Tenant Features & Website Builder
- **Dynamic Tenant Routing:** Scalable Next.js proxy middleware successfully routes to dynamically generated agent sites using `/(websites)/[domain]/page.tsx`.
- **AI Chat Widget:** Embedded the AI-powered Chat Widget `AgentSiteChatWidget.tsx` onto tenant landing pages. Connects directly to the central CRM LLM backend using `@ai-sdk/react` streams to execute warm transfer lead capture.

## Multi-Tenant Features & Website Builder (Continued)
- **Agent Chat Widget:** Successfully engineered `AgentSiteChatWidget.tsx` integrating `@ai-sdk/react`. This widget allows visitors on the external multi-tenant sites to securely stream chat completions from the internal CRM endpoints.
- **Routing Fixes:** Refactored the `/(websites)/[domain]` page to securely await Next.js 15 routing parameters, preventing hydration faults.

## Property Listing Modules
- **RESO Web API Foundation:** Initiated property module integration testing ensuring CRM readiness for live MLS data normalization. The Next.js production build compiler successfully ingested the `PropertyListing` Prisma schema extensions.

## Public Site Lead Capture & UI Feedback
- **Inline lead-capture form wired (`85a30609`):** the `LEAD_CAPTURE` block on public `/(websites)/[domain]` sites now submits visitor inquiries via `POST /api/leads/external` (same pipeline as the floating capture widget). Previously the inline form was decorative and silently discarded submissions.
- **Disabled-state tooltips:** controls disabled by a precondition (missing input, empty selection, permission lock) now carry a tooltip explaining why they are disabled and how to enable them. In-flight (loading) disables are left unlabeled — the spinner is the feedback.
- **Read-only permission banners:** shared permission gates (`canManage`, `editable`) show one amber banner per form explaining the lock, instead of leaving every control silently inert.
