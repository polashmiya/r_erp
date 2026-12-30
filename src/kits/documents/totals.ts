import type { TotalRow } from '@/shared/ui';

export const toTotalRows = (pairs: [label: string, value: string][]): TotalRow[] =>
  pairs.map(([label, value], index) => ({ label, value, strong: index === pairs.length - 1 }));
