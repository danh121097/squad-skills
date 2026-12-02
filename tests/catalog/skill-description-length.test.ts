import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const skillsRoot = path.join(process.cwd(), 'skills');

/** Discovery may truncate descriptions; keep the invocation condition first and compact. */
const maxDescriptionWords = 60;

/**
 * Was 260. Raised on 2026-12-02 to fit the 12-word sentence every description
 * ends with, which a routing trial on Claude Code measured before it shipped:
 * the two no-delegation cases went from 1 of 6 to 6 of 6 trials routed with no
 * other case lost (docs/skill-observations.md entry 9). Claude Code read the full
 * string, since the sentence sits last and still took effect; whether another
 * runtime cuts a description past 260 characters is unverified. A further raise
 * is a reviewed number with its own evidence, not a fit to a longer description.
 */
const maxDescriptionCharacters = 310;

async function readFrontmatter(skill: string): Promise<Record<string, unknown>> {
  const source = await readFile(path.join(skillsRoot, skill, 'SKILL.md'), 'utf8');
  const frontmatter = /^---\n([\s\S]*?)\n---/.exec(source)?.[1];
  if (frontmatter === undefined) throw new Error(`${skill}: no frontmatter.`);

  return parse(frontmatter) as Record<string, unknown>;
}

function words(value: unknown): number {
  return typeof value === 'string' ? value.trim().split(/\s+/).length : 0;
}

describe('skill trigger length', async () => {
  const skills = (await readdir(skillsRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  it.each(skills)('%s states when to invoke it within the word budget', async (skill) => {
    const { description } = await readFrontmatter(skill);

    expect(description).toMatch(/^Invoke /);
    expect((description as string).length).toBeLessThanOrEqual(maxDescriptionCharacters);
    expect(words(description)).toBeLessThanOrEqual(maxDescriptionWords);
  });
});
