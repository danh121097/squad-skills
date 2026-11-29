/**
 * Model and effort belong to the user, not the catalog.
 *
 * No role ships a model or an effort. A generated agent carries a field only
 * when the caller names one, so the runtime resolves everything else from the
 * session, its own defaults or the spawn request. A catalog model ages the day
 * a vendor ships a newer one, and a fixed pair a user's plan cannot run breaks
 * the role for that user; the skills say what strength each job needs in tiers
 * instead (`renderWorkerModels`).
 *
 * A caller overrides every role with a bare value, or one role with
 * `<skill>=<value>`, and `inherit` drops the field for runtime resolution.
 * `tests/agents/plugin-agents.test.ts` holds `catalogRoleNames` to the
 * `skills/` directory.
 */

export const effortLevels = ['low', 'medium', 'high', 'xhigh', 'max'] as const;

/** Writes no field, leaving the setting to the runtime's inheritance rules. */
export const inheritPreference = 'inherit';

export type AgentTool = 'claude-code' | 'codex';

/** Every role a `<skill>=<value>` override may name. */
export const catalogRoleNames: readonly string[] = [
  'squad-backend',
  'squad-code-review',
  'squad-designer',
  'squad-devops',
  'squad-fix',
  'squad-frontend',
  'squad-mobile',
  'squad-product',
  'squad-qa',
  'squads-team',
];

/** What a caller asked for: one value for every role, and values for named roles. */
export interface RoleOverrides {
  effort?: string | null;
  model?: string | null;
  roleEfforts?: Readonly<Record<string, string>>;
  roleModels?: Readonly<Record<string, string>>;
}

export type ParsedRoleOverrides =
  | { kind: 'ok'; value: string | null; roles: Record<string, string> }
  | { kind: 'error'; message: string };

const acceptedLevels: readonly string[] = [...effortLevels, inheritPreference];

// A model is written verbatim into YAML frontmatter, so anything beyond a model
// id's own characters could smuggle in a second key.
const modelPattern = /^[A-Za-z0-9](?:[\w.:/[\]-]*[\w\]/-])?$/;

export function parseEffortOverrides(values: string[]): ParsedRoleOverrides {
  return parseRoleOverrides('--effort', values, (level) =>
    acceptedLevels.includes(level) ? null : `the level must be one of ${acceptedLevels.join(', ')}`
  );
}

export function parseModelOverrides(values: string[]): ParsedRoleOverrides {
  return parseRoleOverrides('--model', values, (model) =>
    modelPattern.test(model) ? null : `${JSON.stringify(model)} is not a model id`
  );
}

/**
 * Reads every value of one flag, each already split on commas. A bare value
 * sets every role and `<skill>=<value>` sets one. The same target given two
 * different values is refused rather than resolved by position, because either
 * answer would be a guess about which one the caller meant.
 */
function parseRoleOverrides(
  flag: string,
  values: string[],
  problemWith: (value: string) => string | null
): ParsedRoleOverrides {
  let every: string | null = null;
  const roles: Record<string, string> = {};

  for (const value of values) {
    const separator = value.indexOf('=');
    const role = separator === -1 ? null : value.slice(0, separator).trim();
    const setting = (separator === -1 ? value : value.slice(separator + 1)).trim();
    const problem = problemWith(setting);

    if (problem !== null) return { kind: 'error', message: `${flag} ${value}: ${problem}.` };

    if (role === null) {
      if (every !== null && every !== setting) {
        return { kind: 'error', message: `${flag} is given both ${every} and ${setting}.` };
      }

      every = setting;
      continue;
    }

    if (!catalogRoleNames.includes(role)) {
      const unknown = role === '' ? 'no skill is named' : `${role} is not a skill in this catalog`;

      return { kind: 'error', message: `${flag} ${value}: ${unknown}.` };
    }

    const previous = roles[role];

    if (previous !== undefined && previous !== setting) {
      return { kind: 'error', message: `${flag} gives ${role} both ${previous} and ${setting}.` };
    }

    roles[role] = setting;
  }

  return { kind: 'ok', value: every, roles };
}

/**
 * The effort written into one role's agent file, or null for none. A named
 * role wins over the value for every role; with neither, the file carries none.
 */
export function resolveRoleEffort(name: string, overrides: RoleOverrides = {}): string | null {
  return resolve(overrides.roleEfforts?.[name] ?? overrides.effort);
}

/** The model written into one role's agent file, resolved the same way. */
export function resolveRoleModel(name: string, overrides: RoleOverrides = {}): string | null {
  return resolve(overrides.roleModels?.[name] ?? overrides.model);
}

function resolve(value: string | null | undefined): string | null {
  return value === undefined || value === null || value === inheritPreference ? null : value;
}
