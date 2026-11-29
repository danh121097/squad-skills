import { renderThreadHandoff } from '../../src/agents/thread-handoff.ts';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  workerModelReferences,
  renderWorkerModels,
  renderWorkerDispatch,
  renderWorkerChatDispatch,
  renderCodexWorktreeHandoff,
} from '../../src/agents/worker-models.ts';
import { catalogRoleNames } from '../../src/agents/role-defaults.ts';
import {
  readSkillAgentDefinition,
  renderPluginAgentFile,
} from '../../src/agents/skill-agent-definition.ts';

const projectRoot = path.resolve(import.meta.dirname, '../..');
const agentsRoot = path.join(projectRoot, 'agents');
const skillsRoot = path.join(projectRoot, 'skills');

const skillNames = (await readdir(skillsRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const agentFiles = (await readdir(agentsRoot)).filter((file) => file.endsWith('.md')).sort();

async function definitionOf(name: string) {
  const definition = readSkillAgentDefinition(
    await readFile(path.join(skillsRoot, name, 'SKILL.md'), 'utf8')
  );

  expect(definition, `${name} has unreadable frontmatter`).not.toBeNull();
  return definition!;
}

describe('plugin agent definitions', () => {
  it.each(workerModelReferences)('%s matches its renderer', async (file) => {
    const source = await readFile(path.join(projectRoot, file), 'utf8');
    expect(
      await readFile(
        path.join(projectRoot, path.dirname(file), 'codex-worktree-handoff.md'),
        'utf8'
      )
    ).toBe(renderCodexWorktreeHandoff());

    expect(
      await readFile(path.join(projectRoot, path.dirname(file), 'thread-handoff.md'), 'utf8')
    ).toBe(renderThreadHandoff());
    expect(source, `${file} is stale — run pnpm agents:generate`).toBe(renderWorkerModels());
    for (const tool of ['codex', 'claude-code'] as const) {
      const runtime = tool === 'codex' ? 'codex' : 'claude';
      const dispatch = await readFile(
        path.join(projectRoot, path.dirname(file), `${runtime}-worker-dispatch.md`),
        'utf8'
      );
      expect(dispatch).toBe(renderWorkerDispatch(tool));
      expect(
        await readFile(
          path.join(projectRoot, path.dirname(file), `${runtime}-chat-dispatch.md`),
          'utf8'
        )
      ).toBe(renderWorkerChatDispatch(tool));
    }
  });

  it.each(['codex', 'claude-code'] as const)(
    'keeps %s subagent instructions separate from chat lifecycle',
    (tool) => {
      const source = renderWorkerDispatch(tool);
      expect(source).toContain('chat-dispatch.md');
      expect(source).not.toContain('## Worktree handoff');
      expect(source).not.toContain('create_thread');
      expect(source).not.toContain('session controls');
    }
  );

  it('passes a Codex build chat its selected role pair explicitly', () => {
    const dispatch = renderWorkerChatDispatch('codex');

    expect(dispatch).toContain('resolve the assigned implementation skill before creation');
    expect(dispatch).toContain('pass its selected model');
    expect(dispatch).toContain('thinking explicitly to create_thread');
    expect(dispatch).toContain('every authorized send_message_to_thread follow-up');
    expect(dispatch).toContain("each worker turn's actual pair from runtime metadata");
    expect(dispatch.replace(/\s+/g, ' ')).toContain(
      'loading its SKILL.md inside the chat, selects no model'
    );
  });

  it('isolates authorized parallel Codex chats and preserves their diff on integration', () => {
    const dispatch = renderCodexWorktreeHandoff().replace(/\s+/g, ' ');

    expect(dispatch).toContain("use create_thread's worktree environment for");
    expect(dispatch).toContain('codex/<slug>');
    expect(dispatch).toContain('Verify generated names; report deviations');
    expect(dispatch).toContain('Preserve existing worktrees');
    expect(dispatch).toContain('when the user authorizes worktrees');
    expect(dispatch).toContain('include them through a supported working-tree start or a patch');
    expect(dispatch).toContain('serialize worker chats sharing a checkout');
    expect(dispatch).toContain('including uncommitted files');
    expect(dispatch).toContain('Record the target branch');
    expect(dispatch).toContain(
      'Confirm the target checkout is on the target branch. Integrate by reviewed patch or copy'
    );
    expect(dispatch).toContain('Use Git merge only for committed work when');
    expect(dispatch).toContain(
      'rerun affected gates if conflict resolution changes behavior or a contract'
    );
    expect(dispatch).toContain("After verified transfer, use the runtime's cleanup path");
    expect(dispatch).toContain(
      'the worker owns snapshot capture before editing, even when create_thread starts immediately'
    );
    expect(dispatch).toContain(
      'Compare baseline, worker result and current target before applying'
    );
    expect(dispatch).toContain('including added, deleted, renamed and binary files');
  });

  it('names Claude worktree branches without assuming control of managed paths', () => {
    const dispatch = renderWorkerChatDispatch('claude-code').replace(/\s+/g, ' ');

    expect(dispatch).toContain('claude/<slug>');
    expect(dispatch).toContain('Branch prefix: claude');
    expect(dispatch).toContain('Verify generated names; report deviations');
    expect(dispatch).toContain('Preserve existing worktrees');
  });

  it('requires Claude worker sessions to select and verify the role pair before editing', () => {
    const dispatch = renderWorkerChatDispatch('claude-code').replace(/\s+/g, ' ');
    const handoff = renderThreadHandoff().replace(/\s+/g, ' ');

    expect(dispatch).toContain(
      'If neither direct creation nor a valid launcher supports read-back and follow-ups, use the lead contract’s fallback chain'
    );
    expect(dispatch).toContain(
      'Otherwise, missing controls to select or verify required model/effort fields keep implementation pending'
    );
    expect(dispatch).not.toContain('a missing required control keeps implementation pending');
    expect(dispatch).toContain(
      'named subagent frontmatter does not configure an independent session'
    );
    expect(dispatch).toContain(
      'select the resolved model and effort before sending the first task'
    );
    expect(dispatch).toContain(
      'verify selected fields in the session controls before its first edit'
    );
    expect(dispatch).toContain('Otherwise keep implementation pending');
    expect(dispatch).toContain('report inherited values and forced overrides');
    expect(handoff).toContain('include the resolved model and effort');
    expect(handoff).toContain('stop before editing and report a mismatch');
    expect(handoff).toContain('Claude workers also stop when selected fields cannot be verified');
  });

  it('ships one agent per skill and no orphans', () => {
    expect(agentFiles).toEqual(skillNames.map((name) => `${name}.md`));
  });

  // These files are committed rather than generated at install time, so this is
  // the only thing standing between them and a skill description that moved on
  // without them. On failure, regenerate rather than editing the agent by hand.
  it.each(skillNames)("agents/%s.md still matches that skill's SKILL.md", async (name) => {
    const committed = await readFile(path.join(agentsRoot, `${name}.md`), 'utf8');

    expect(committed, `agents/${name}.md is stale — run pnpm agents:generate`).toBe(
      renderPluginAgentFile(await definitionOf(name))
    );
  });

  // An override naming a role the catalog does not list is refused, so the list
  // must track the shipped skills exactly.
  it('lets an override name every shipped skill, and no skill that is not shipped', () => {
    expect([...catalogRoleNames].sort()).toEqual(skillNames);
  });

  // A catalog model ages when a vendor ships a newer one and breaks the role for
  // a user whose plan cannot run it, so the plugin agents follow the session.
  it('ships plugin agents with no model or effort, and worker models that name none', async () => {
    for (const name of skillNames) {
      const committed = await readFile(path.join(agentsRoot, `${name}.md`), 'utf8');

      expect(committed, name).not.toMatch(/^(model|effort): /m);
    }
    for (const reference of workerModelReferences) {
      const text = await readFile(path.join(projectRoot, reference), 'utf8');

      expect(text, reference).toContain('The catalog names no model and no effort');
      expect(text, reference).not.toMatch(/opus|sonnet|haiku|fable|gpt-/i);
    }
  });

  it('reaches the skill by name, not by a path that only exists on one machine', async () => {
    for (const name of skillNames) {
      const committed = await readFile(path.join(agentsRoot, `${name}.md`), 'utf8');

      expect(committed, name).toContain(`Load the \`${name}\` skill`);
      expect(committed, name).not.toContain('/Users/');
    }
  });
});

describe('plugin manifests', () => {
  it('declares the plugin Claude Code loads', async () => {
    const manifest = JSON.parse(
      await readFile(path.join(projectRoot, '.claude-plugin/plugin.json'), 'utf8')
    ) as Record<string, unknown>;
    const packageMetadata = JSON.parse(
      await readFile(path.join(projectRoot, 'package.json'), 'utf8')
    ) as { version: string };

    expect(manifest.name).toBe('squad-skills');
    expect(manifest.version).toBe(packageMetadata.version);
  });

  it('offers that plugin from the repository root, which is where the skills are', async () => {
    const marketplace = JSON.parse(
      await readFile(path.join(projectRoot, '.claude-plugin/marketplace.json'), 'utf8')
    ) as { name: string; owner: { name: string }; plugins: { name: string; source: string }[] };

    expect(marketplace.name).toBe('squad-skills');
    expect(marketplace.owner.name).not.toHaveLength(0);
    expect(marketplace.plugins).toEqual([
      expect.objectContaining({ name: 'squad-skills', source: './' }),
    ]);
  });

  it('declares the Codex plugin at the repository root with the same catalog version', async () => {
    const manifest = JSON.parse(
      await readFile(path.join(projectRoot, '.codex-plugin/plugin.json'), 'utf8')
    ) as {
      name: string;
      version: string;
      skills: string;
      interface: { displayName: string; category: string };
    };
    const packageMetadata = JSON.parse(
      await readFile(path.join(projectRoot, 'package.json'), 'utf8')
    ) as { version: string };

    expect(manifest).toEqual(
      expect.objectContaining({
        name: 'squad-skills',
        version: packageMetadata.version,
        skills: './skills/',
      })
    );
    expect(manifest.interface).toEqual(
      expect.objectContaining({ displayName: 'Squad Skills', category: 'Developer Tools' })
    );
  });

  it('keeps shared Claude and Codex plugin metadata identical', async () => {
    const claudeManifest = JSON.parse(
      await readFile(path.join(projectRoot, '.claude-plugin/plugin.json'), 'utf8')
    ) as Record<string, unknown>;
    const codexManifest = JSON.parse(
      await readFile(path.join(projectRoot, '.codex-plugin/plugin.json'), 'utf8')
    ) as Record<string, unknown> & { interface: { displayName: string } };
    const sharedFields = [
      'name',
      'version',
      'description',
      'author',
      'homepage',
      'repository',
      'license',
      'keywords',
    ];

    for (const field of sharedFields) {
      expect(codexManifest[field], `${field} drifted between plugin manifests`).toEqual(
        claudeManifest[field]
      );
    }
    expect(codexManifest.interface.displayName).toBe(claudeManifest.displayName);
  });
});
