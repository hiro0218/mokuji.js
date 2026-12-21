// @vitest-environment node
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();

const ruleIdsFor = async (code: string, filePath: string): Promise<(string | null)[]> => {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.map((message) => message.ruleId);
};

describe('architecture rules', { timeout: 60_000 }, () => {
  it('rejects classes in library code', async () => {
    expect(await ruleIdsFor('export class Toc {}\n', 'src/toc.ts')).toContain('no-restricted-syntax');
    expect(await ruleIdsFor('export const Toc = class {};\n', 'src/heading-identity.ts')).toContain(
      'no-restricted-syntax',
    );
  });

  it('rejects heading id writes outside heading-identity.ts', async () => {
    const code = 'export const tag = (heading: HTMLHeadingElement): void => {\n  heading.id = "a";\n};\n';
    expect(await ruleIdsFor(code, 'src/anchor.ts')).toContain('no-restricted-syntax');
    expect(await ruleIdsFor(code, 'src/heading-identity.ts')).not.toContain('no-restricted-syntax');
  });

  it('rejects identity encoding outside heading-identity.ts', async () => {
    const code = 'export const toHref = (text: string): string => `#${encodeURIComponent(text)}`;\n';
    expect(await ruleIdsFor(code, 'src/mokuji-core.ts')).toContain('no-restricted-globals');
    expect(await ruleIdsFor(code, 'src/heading-identity.ts')).not.toContain('no-restricted-globals');
  });

  it('rejects document.createElement outside utils/dom.ts', async () => {
    const code = "export const item = (): HTMLLIElement => document.createElement('li');\n";
    expect(await ruleIdsFor(code, 'src/mokuji-core.ts')).toContain('no-restricted-properties');
    expect(await ruleIdsFor(code, 'src/utils/dom.ts')).not.toContain('no-restricted-properties');
  });
});
