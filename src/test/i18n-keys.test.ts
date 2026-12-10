import { describe, expect, it } from 'vitest';
import { appResources } from '@/app/i18n';
import { commonResources } from '@/shared/i18n/resources';

const sets = [
  ['common', commonResources],
  ['app', appResources],
] as const;

describe('translations', () => {
  it.each(sets)('%s has the same keys in English and Bangla', (_, resources) => {
    const en = Object.keys(resources.en).sort();
    const bn = Object.keys(resources.bn).sort();
    expect(bn.filter((key) => !en.includes(key))).toEqual([]);
    expect(en.filter((key) => !bn.includes(key))).toEqual([]);
  });
});
