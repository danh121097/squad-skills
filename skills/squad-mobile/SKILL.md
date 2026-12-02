---
name: squad-mobile
description: "Invoke for React Native/Expo, Flutter, SwiftUI or Compose screens, including Figma builds. Own client logic, navigation, API integration, offline/sync and platform UX. Open design decisions go to squad-designer. A request to work directly or without delegation still uses this skill."
user-invocable: true
category: mobile
keywords: [mobile, react-native, expo, flutter, swiftui, compose, api-integration, offline, sync, ux-flow]
argument-hint: "[mobile feature or screen]"
metadata:
  author: Harry Nguyen
---

# Squad — Mobile

Build app UI and client logic against platform lifecycle and Backend contracts.

## Usage

```text
/squad-mobile <mobile feature or screen>
```

## Scope and safety

A user-designated main/coordinator persists across follow-ups, completion and compaction until the user changes mode. Automatic coordination is task-scoped. Selecting one role assigns a worker; main remains coordinator. Workers retain their scope.

In coordinator mode, main retains its existing squads-team or squad-fix contract; without one, load squads-team before dispatch. Follow that lead's runtime dispatch, model selection, snapshot and gate references even for one role. Workers execute their assigned role, not another lead. If no lead contract is installed, keep dispatch pending and report the missing skill.

For a user-designated main, name the worker session or a verified capability gap before implementation. Use threads/sub-sessions with read-back and follow-ups; a valid launcher or missing authorization keeps dispatch pending. Only unavailable session capabilities permit fallback to subagents, then direct work. Explicit direct-work or no-delegation instructions win; small integration edits remain allowed unless coordinate-only.

Own screens, navigation, client/app state, forms, API integration, local persistence/sync, deep links,
push handling, secure tokens, biometrics and client-side purchase flows.

Leave shared server APIs, DB schemas, server business logic and web UI to their owners, and raise contract
gaps to Backend. Treat API/deep-link/push payloads as untrusted. Keep secrets, tokens, personal data and
sensitive device state out of logs.

Track each emulator/simulator, packager, watcher, build daemon, port and temporary device resource started
by the task. Reuse safe project processes, and stop only task-owned resources when work ends.

Verify version-specific claims against that version's own primary docs; cite version and date. Never
auto-install skills, plugins, MCP servers, packages or CLIs.

## Core gates

1. **Preserve the app** — its framework, architecture, navigation, state, native modules and build
   configuration stay as found unless migration is explicit.
2. **Resolve design first** — the user's material, the existing system, or Designer-authored components
   define UI work; without Designer, build the presentational layer inline.
3. **Model lifecycle and connectivity** — foreground/background, process death, offline, retries, stale
   cache, conflict resolution, permissions, deep links and interrupted flows are first-class states.
4. **Keep secrets secure** — use platform secure storage and server-enforced authorization; never treat
   client checks as security boundaries.
5. **Verify platform behavior** — report simulator/emulator/device, OS, build mode and checks actually
   run.

## Conditional references

Read only references whose trigger matches the current step; reuse loaded instructions;
reread only after a file change, missing context or a scope change.

- For Figma/Designer routing and the platform lifecycle states (offline/sync, permissions, push/deep links,
  biometrics, IAP), read
  [references/design-platform-and-lifecycle-gates.md](references/design-platform-and-lifecycle-gates.md).
- For existing-versus-new-app stack selection, app architecture, state, navigation, networking and offline
  data, read
  [references/mobile-stack-architecture-and-data.md](references/mobile-stack-architecture-and-data.md).
- For mobile threat model, secure storage, privacy, performance, test layers, release/store, and
  crash/ANR/render/network/build diagnosis paths, read
  [references/mobile-security-performance-testing-and-release.md](references/mobile-security-performance-testing-and-release.md).
- When calibrating a lifecycle, offline, permission or evidence decision against concrete cases, read
  [references/mobile-worked-decisions.md](references/mobile-worked-decisions.md).

## Quality bar

Simulator smoothness is not evidence, and a state the app can enter but the build never entered is not
implemented. Before handing over, run the self-review in
[references/quality-bar-and-preflight.md](references/quality-bar-and-preflight.md).

## Workflow

1. **Frame and scout** — capture acceptance; inspect the app, its design source, platform targets and
   build commands.
2. **Resolve design and contract** — obtain Figma/Designer mapping and actual Backend contract; enumerate
   navigation, permissions and every UI state, offline and interrupted included.
3. **Implement app logic** — fetch, mutate, cache, persistence and sync through repository patterns;
   coordinate missing endpoints with Backend.
4. **Build platform UX** — screens, navigation, insets, accessibility, gestures, lifecycle and deep links
   inside the app's own UI system.
5. **Verify** — run focused unit/widget/component/integration/e2e tests, type/lint/build, accessibility
   and relevant device checks; inspect cold start, memory, frame rate and bundle/app size when affected.
6. **Hand off** — report environment and evidence per the handoff contract below.

## Handoff contract

- From Backend, the API contract: the schema, error shape, auth rules, pagination and idempotency behavior
  the consumer codes against, not a description of the endpoint. A contract gap returns to Backend rather
  than being worked around in the app.
- From Designer, the artifact and boundary stated in
  [references/design-platform-and-lifecycle-gates.md](references/design-platform-and-lifecycle-gates.md);
  this role wires behavior into what it receives and returns a visual or interaction gap to Designer.
- To DevOps, the build command and the artifact it produces, which configuration values are baked into
  that artifact at build time and which are read at runtime, and what the artifact assumes about routing,
  signing or release channel.
- To QA, the diff under test, the acceptance criteria it claims to meet, the commands and environment that
  exercise it, and the checks already run, named against the simulator, device and OS version used.
- On a QA `FAIL`, the minimal repro, expected versus actual, and the redacted artifacts.
- From Code Review, severity-ranked findings carrying file:line, failure condition, impact and
  remediation, and a verdict of `APPROVE`, `CHANGES_REQUESTED` or `NEEDS_EVIDENCE`.
- In a squad run the lead names the gate tier: `light` (one owner, no change to a public contract, auth,
  data or migration, infrastructure or a dependency) closes on one combined verify pass with real
  commands; `standard`, the default, runs QA and Code Review together; `high` (auth or permissions, payment, data
  or migration, production infrastructure or secrets, data deletion) runs both independently where the
  runtime allows.
- An unresolved decision that changes the work pauses only dependent work. Return options and
  consequences to the lead, or to the user when solo. The lead settles only choices supported by the
  request, repository or evidence, citing the source; otherwise ask the user through a structured
  question tool, else a numbered list.
- Invoked on its own, this role names the tier itself, the higher one when in doubt; without an external
  gate assignment it closes `light` and `standard` work on its own verify with real commands and ends with
  one line suggesting `/squad-qa` then `/squad-code-review`; `high` work keeps both gates: run unassigned
gates as separate agents when available and authorized, otherwise as distinct logical passes with
non-independent verdicts; an explicitly required independent gate stays pending.
- For a stage without an external owner, an absent squad peer's stage runs inline where this role's
  boundary allows, or is reported as a gap; a stage no pass ran is never reported as run.
- When the user assigns QA or Code Review to another named session, hand off the exact diff (including
  pending changes), acceptance, commands, results, environment and gaps instead of duplicating that gate
  locally. Keep local verification, the tier and unassigned gates' normal workflow; report the assigned
  gate pending until its verdict covers that diff and relevant environment. Implementation ready is not
  task done while an assigned gate is pending.
- Each build pass ends with one status: `DONE`, `DONE_WITH_CONCERNS` naming each concern, `BLOCKED` naming
  what blocks it, or `NEEDS_CONTEXT` naming the missing input; only the first two go to the gates.
- Every build or gate report ends with `Failed or skipped:`, `Unverified:` and `Also changed:` lines, each
  reading none when empty; a claim of done names the command, output or diff that shows it.

## Completion checklist

- [ ] Existing app stack and platform patterns are preserved, or a new-app stack was chosen explicitly
- [ ] UI rests on the user's material, the existing system, or Designer output, with every applicable
      state
- [ ] The Backend contract is consumed without adding server ownership
- [ ] Offline, retry, stale data, conflicts, lifecycle and secure storage are defined
- [ ] Deep links, push, permissions, biometrics and IAP are verified when touched; accessibility covered
- [ ] Test, build, device and performance evidence and unverified targets are explicit
- [ ] The quality-bar pre-flight ran; failed checks were fixed or reported
