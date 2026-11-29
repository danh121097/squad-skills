# Worker models

<!-- Generated from src/agents/worker-models.ts by pnpm agents:generate. Edit the source, not this file. -->

Read before dispatching. The catalog names no model and no effort: the user chooses them. Skill-only
installations need no CLI.

## Resolve preferences

Resolve each field independently, first match wins: the user's role-specific choice, the user's overall
choice, the installed role file's field, the tier below, then the runtime's own resolution. Codex fields
are model and model_reasoning_effort in TOML; Claude named subagents use model and effort in the active
agent's YAML frontmatter. Independent sessions need their own selection. Keep global defaults and
settings unchanged.

Tiers, an unmeasured starting rule, choose only among models the user's runtime and plan offer, never
one they excluded:
- Build, design and product roles: the session's model and effort.
- QA and Code Review: the builder's tier or stronger; a `high` gate tier takes the strongest the user
  allows. A gate on the builder's own model or vendor is labelled same-model or same-vendor review.
- A unit returned after its first repair pass: its next repair raises effort one level in the same
  owner's thread, and changes model only where the runtime can do so in that thread; where it can do
  neither, keep the pair and report it.

Record each field's value and its source (user, installed, tier or runtime) in the dispatch. The skill
grants no authority required for creation, messaging or model selection. Report an unavailable choice or forced policy override rather
than silently claiming a match.

## Dispatch

Select the mode first; read only its runtime reference:
- Subagents: [Codex](codex-worker-dispatch.md) or [Claude](claude-worker-dispatch.md).
- Independent sessions: [Codex](codex-chat-dispatch.md) or [Claude](claude-chat-dispatch.md).

Keep this chat as lead. Authorized follow-ups retain the pair unless the user changes it or a repair
raises it by tier. Explicit inherit uses the runtime's inheritance control or an unpinned role-skill
worker; omitting an override must not reactivate a fixed role field. Preserve runtime inheritance semantics. Leave unrelated chats alone.

Report the selected pair. Confirm actual model and effort from runtime turn metadata when exposed;
otherwise mark them unverified. A requested setting, prompt text or config default is not runtime proof.
