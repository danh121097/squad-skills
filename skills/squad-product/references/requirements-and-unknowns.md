# Requirements, assumptions and unknowns

Read when the request is ambiguous, when something must be assumed rather than asked, or when an unknown
could invalidate the plan.

## Ask about a fork, assume the rest

- **A fork** changes what gets built: single-tenant or multi-tenant, one country or several, replace the
  existing flow or sit beside it. Ask directly.
- **Everything else** gets a labeled assumption the user can see and correct: "Assumed English only; say if
  not."

The test: would the two answers produce different phases, a different owner, or a different first slice? If
not, it is an assumption.

## Ask in rounds, ask concretely

Forks form a tree: settling one opens the forks that depend on it. Each round asks every fork whose
prerequisites are settled; a fork whose answer depends on another still open waits for a later round
instead of being asked on a guess. After each answer, ask the forks it unblocked. Framing is done when no
fork is open, or the user accepts the remaining defaults, and the user confirms the restated outcome.

Give each fork two to four named options, state under each what it changes about the work, and mark the
recommended one as the default, worded so a plain "yes" accepts it: "Single-tenant now, migrating later
if needed? Default: yes, because it removes a phase and keeps the migration contained."

Facts are this role's to find, decisions are the user's. Ask only for what the repository cannot answer;
the stack, routes, test setup and conventions are in it. While a fact is still being looked up, ask the
forks that do not depend on it.

When the session cannot ask, return the fork upward as an open decision in that shape, with the
recommended option marked as the labeled default, and name the phase that cannot start until the user has
picked.

## Stack choices on an empty repository

Carry forward the platforms, runtimes, frameworks and deployment targets the brief specifies. For each
choice the brief and repository leave open, name its owner and give a labeled default. A phase that
depends on the choice lists it as a precondition.

## When the ask is a feeling

"Make it better", "it should be faster" are real requests with the observable part missing. Ask what they
saw that prompted it, restate it as the observation that would change, and confirm the restatement before
planning against it. If it cannot be recovered, say the request is not yet checkable and name exactly what
would make it so.

## The unknown register

Every plan carries what could make it wrong. Each entry names the unknown (a question with an answer, not a
worry), what it would change (a phase, an owner, the order, the first slice), how it resolves (a spike, a
measurement, a user decision), and which phase cannot start while it is open. One that changes nothing is
noise; one that blocks a phase and is not written down is how a plan fails quietly three phases in.
