import { roundAmount } from '@/kits/documents';
import { ACCOUNT_DEPTH, DEFAULT_PARTNER_GROUP, TREE_KINDS } from './constants';
import type { StatementAccountDto, StatementLine, TrialRowDto } from './types';

interface Step {
  key: string | number;
  code: string | null;
  name: string;
}

export interface TreeItem {
  steps: Step[];
  account: Omit<StatementLine, 'kind' | 'depth'>;
}

export function sumValues(rows: { values: number[] }[]): number[] {
  const width = Math.max(0, ...rows.map((row) => row.values.length));
  return Array.from({ length: width }, (_value, column) =>
    roundAmount(rows.reduce((sum, row) => sum + row.values[column]!, 0)),
  );
}

export function toTree(section: string, items: TreeItem[]): StatementLine[] {
  const grow = (members: TreeItem[], depth: number, path: string): StatementLine[] => {
    if (depth === ACCOUNT_DEPTH)
      return members.map(({ account }) => ({
        ...account,
        key: `${path}/${account.key}`,
        kind: 'account',
        depth,
      }));
    const keys = [...new Set(members.map(({ steps }) => steps[depth]!.key))];
    return keys.map((stepKey) => {
      const rows = members.filter(({ steps }) => steps[depth]!.key === stepKey);
      const { code, name } = rows[0]!.steps[depth]!;
      const lineKey = `${path}/${stepKey}`;
      return {
        key: lineKey,
        kind: TREE_KINDS[depth]!,
        depth,
        code,
        name,
        values: sumValues(rows.map((row) => row.account)),
        items: grow(rows, depth + 1, lineKey),
      };
    });
  };
  return grow(items, 0, section);
}

interface PartnerPart {
  name: string | null;
  values: number[];
}

const isNamed = ({ name }: PartnerPart) => !!name && name !== DEFAULT_PARTNER_GROUP;

export function toParts(
  parts: PartnerPart[],
  accountKey: string,
  noGroup: string,
): StatementLine[] {
  const named = parts.filter(isNamed);
  const others = parts.filter((part) => !isNamed(part));
  if (!named.length) return [];
  return [...named, ...(others.length ? [{ name: noGroup, values: sumValues(others) }] : [])].map(
    ({ name, values }, index) => ({
      key: `${accountKey}/${index}`,
      kind: 'part',
      depth: ACCOUNT_DEPTH + 1,
      name: name!,
      values,
    }),
  );
}

export const trialSteps = (row: TrialRowDto): Step[] => [
  { key: row.ChartOfAccGroupId, code: row.ChartOfAccGroupCode, name: row.ChartOfAccGroupName },
  { key: row.ChartOfAccClassId, code: row.ChartOfAccClassCode, name: row.ChartOfAccClassName },
  {
    key: row.ChartOfAccCategoryId,
    code: row.ChartOfAccCategoryCode,
    name: row.ChartOfAccCategoryName,
  },
];

const named = (code: string | null, text: string | null): Step => {
  const name = text?.trim() ?? '';
  return { key: name.toLowerCase(), code, name };
};

export const accountSteps = (row: StatementAccountDto): Step[] => [
  named(row.chartOfAccGroupCode, row.chartOfAccGroupName),
  named(row.chartOfAccClassCode, row.chartOfAccClassName),
  named(row.chartOfAccCategoryCode, row.chartOfAccCategoryName),
];

export function withoutBranch(name: string | null, branch?: string | null) {
  const text = name?.trim() ?? '';
  const suffix = ` (${branch})`;
  return branch && text.endsWith(suffix) ? text.slice(0, -suffix.length).trim() : text;
}

export const visibleLines = (
  lines: StatementLine[],
  isOpen: (line: StatementLine) => boolean,
): StatementLine[] =>
  lines.flatMap((line) => [
    line,
    ...(line.items?.length && isOpen(line) ? visibleLines(line.items, isOpen) : []),
  ]);
