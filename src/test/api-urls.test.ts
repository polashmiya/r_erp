import { expect, it } from 'vitest';

const files = import.meta.glob<Record<string, unknown>>('/src/{modules,kits}/**/constants.ts', {
  eager: true,
});

function urlsOf(api: unknown): string[] {
  return Object.values(api as Record<string, unknown>).map((value) =>
    typeof value === 'function' ? String((value as (id: string) => string)(':id')) : String(value),
  );
}

it('declares each API url once', () => {
  const owner = new Map<string, string>();
  for (const [file, module] of Object.entries(files)) {
    for (const [name, api] of Object.entries(module)) {
      if (!name.endsWith('_API')) continue;
      for (const url of urlsOf(api)) {
        const key = url.toLowerCase();
        expect(owner.get(key), `${url} is also declared in ${owner.get(key)}`).toBeUndefined();
        owner.set(key, file);
      }
    }
  }
  expect(owner.size).toBeGreaterThan(0);
});
