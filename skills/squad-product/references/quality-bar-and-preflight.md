# Quality bar and pre-flight

Read before handing a plan to the user or the lead. Every check is answerable from the plan itself, so the
pass holds with no other skill installed.

## What weak framing output looks like

- A solution restated as an outcome, so no cheaper answer was ever considered.
- Criteria nobody can fail — "intuitive", "performant", "robust" — carried as if they were checks.
- Assumptions promoted to decisions between the first draft and the second, losing their labels.
- Phases that mirror a calendar rather than a dependency, so two of them cannot run in that order.
- Ceremony: nine artificial phases for a two-file change, or phase files for a one-phase plan.

## Pre-flight

### Frame

- The outcome is in the user's terms and names who it is for.
- What was already decided is recorded as given, and none of it was quietly re-opened.
- Non-goals are stated, with deferred distinguished from refused.
- Every criterion names an observable condition that can fail; anything that cannot is marked unverified
  with its reason rather than replaced by a proxy.

### Decisions

- Settled stack, architecture, data-model and UI/UX choices are recorded as given. Each remaining choice
  the plan depends on names the role that will decide it.
- Every assumption is labeled, in a list the user can correct in one pass, and each open fork carries a
  default. No fork was asked before the forks it depends on were settled, and none is left open without its default.

### Phases

- Each phase names one or more required Squad roles, gives each a distinct responsibility, and states what
  must be true before work starts.
- The order follows dependency, and no two parallel phases share the same files.
- The first slice is complete for someone, and the plan says whether it buys demand or feasibility evidence.

### Written plan

- Shape: a written plan is one plan.md; a plan too long to read as one file keeps plan.md as the only index
  and moves each phase to phases/phase-XX-kebab-case-title.md, with every link relative.
- No file was created to complete a shape: nothing beyond plan.md and its phase files unless the user asked.
- Each phase states its objective and deliverables, its roles and their distinct scopes, ordered work
  steps, and acceptance criteria with expected evidence; context, prerequisites, risks and handoff are added
  when they have content.
- Numbering and dependencies agree between the index and phase files, and each plan-wide criterion traces
  to expected evidence in at least one phase.

### Boundary

- Nothing was executed, assigned or gated.

## Proof to hand over

Give the outcome, constraints and non-goals; the criteria with any marked unverified; the phases with roles,
responsibilities and preconditions; the labeled assumptions; the unknown register; and the decisions the
user still owes. Say plainly that nothing has been accepted and nothing has run.
