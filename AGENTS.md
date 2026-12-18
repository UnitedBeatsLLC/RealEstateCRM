<!-- [HYPERNEXUS_AUTO_INJECTED] -->

> [!IMPORTANT]
> You are running within the HyperNexus environment. You MUST use your available tools frequently and proactively for researching, editing, executing, and validating your work. Always prioritize tool execution.

<!-- [TORMENTNEXUS_AUTO_INJECTED] -->

> [!IMPORTANT]
> You are running within the TormentNexus environment. You MUST use your available tools frequently and proactively for researching, editing, executing, and validating your work. Always prioritize tool execution.

# AGENTS.md

## Universal LLM Instructions

This project follows a centralized set of instructions for all AI models. Please refer to the [Universal Instructions](docs/agents/UNIVERSAL_INSTRUCTIONS.md) for the core protocol, coding standards, and documentation requirements. (The master lives at `docs/agents/UNIVERSAL_INSTRUCTIONS.md` — the same file the model-specific overrides reference; a bare-root link here dangled until v0.67.121.)

### RAG Architecture Unification

The RAG (Retrieval-Augmented Generation) infrastructure has been fully consolidated into `src/lib/rag.ts`. Any vector syncs or RAG queries should rely solely on `src/lib/rag.ts`. The previously utilized `rag-sync.ts` has been merged and removed.

### Model-Specific Overrides

While the universal instructions apply to everyone, model-specific files (e.g., `CLAUDE.md`, `GEMINI.md`, `GPT.md`) may contain additional proprietary instructions or tips specific to that model's capabilities.

## Skills (progressive disclosure — full text loads only when a task matches)

- **normalize-production-db-column-format** — Normalize a stored column format across a live production database — census the values and verify their shape first, take a hash-recorded online backup, convert in one transaction gated on the census counts, then prove zero old-format values remain with row totals unchanged and integrity_check ok. Full text: HyperNexus /api/skills/read?name=normalize-production-db-column-format (storage: skill-mining library, projects/realestatecrm/normalize-production-db-column-format/)
