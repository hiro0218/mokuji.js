// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const oxlint = path.resolve('node_modules/oxlint/bin/oxlint');
let root: string;

// Oxlint only lints files on disk, and the overrides match paths relative to the config.
beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), 'mokuji-architecture-'));
  for (const file of ['oxlint.config.js', 'oxlint-plugin-architecture.js', 'package.json']) {
    cpSync(file, path.join(root, file));
  }
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

const ruleIdsFor = (code: string, filePath: string): string[] => {
  const target = path.join(root, filePath);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, code);
  const { stdout, stderr } = spawnSync(
    process.execPath,
    [oxlint, '-c', 'oxlint.config.js', '--format=json', filePath],
    {
      cwd: root,
      encoding: 'utf8',
    },
  );
  const report = JSON.parse(stdout) as { diagnostics: { code: string }[]; number_of_files: number };
  expect(report.number_of_files, stderr).toBe(1);
  return report.diagnostics.map((diagnostic) => diagnostic.code);
};

describe('architecture rules', { timeout: 60_000 }, () => {
  it('rejects classes in library code', () => {
    expect(ruleIdsFor('export class Toc {}\n', 'src/toc.ts')).toContain('architecture(no-classes)');
    expect(ruleIdsFor('export const Toc = class {};\n', 'src/heading-identity.ts')).toContain(
      'architecture(no-classes)',
    );
  });

  it('rejects heading id writes outside heading-identity.ts', () => {
    const code = 'export const tag = (heading: HTMLHeadingElement): void => {\n  heading.id = "a";\n};\n';
    expect(ruleIdsFor(code, 'src/anchor.ts')).toContain('architecture(no-heading-id-writes)');
    expect(ruleIdsFor(code, 'src/heading-identity.ts')).not.toContain('architecture(no-heading-id-writes)');
  });

  it('rejects identity encoding outside heading-identity.ts', () => {
    const code = 'export const toHref = (text: string): string => `#${encodeURIComponent(text)}`;\n';
    expect(ruleIdsFor(code, 'src/mokuji-core.ts')).toContain('eslint(no-restricted-globals)');
    expect(ruleIdsFor(code, 'src/heading-identity.ts')).not.toContain('eslint(no-restricted-globals)');
  });

  it('rejects document.createElement outside utils/dom.ts', () => {
    const code = "export const item = (): HTMLLIElement => document.createElement('li');\n";
    expect(ruleIdsFor(code, 'src/mokuji-core.ts')).toContain('eslint(no-restricted-properties)');
    expect(ruleIdsFor(code, 'src/utils/dom.ts')).not.toContain('eslint(no-restricted-properties)');
  });

  it('allows classes in tests', () => {
    expect(ruleIdsFor('export class Toc {}\n', 'src/toc.test.ts')).not.toContain('architecture(no-classes)');
  });
});
