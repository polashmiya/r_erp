import { ALL_BRANCHES } from './constants';
import type { CounterLookupDto } from './types';

export const counterLabel = (counter: CounterLookupDto) =>
  `${counter.CounterName} · ${counter.CounterCode}`;

export function toCounterTree(counters: CounterLookupDto[]) {
  const branches = new Map(counters.map((counter) => [counter.BranchID, counter.BranchName]));
  return [...branches].map(([branchId, title]) => ({
    value: `branch-${branchId}`,
    title,
    children: counters
      .filter((counter) => counter.BranchID === branchId)
      .map((counter) => ({ value: counter.CounterID, title: counterLabel(counter) })),
  }));
}

export function branchOf(counters: CounterLookupDto[], ids: number[]) {
  const branches = new Set(
    counters
      .filter((counter) => ids.includes(counter.CounterID))
      .map((counter) => counter.BranchID),
  );
  const [branch = ALL_BRANCHES] = branches;
  return branches.size === 1 ? branch : ALL_BRANCHES;
}

export const countReplaced = (counters: CounterLookupDto[], ids: number[], messageId?: number) =>
  counters.filter(
    (counter) =>
      ids.includes(counter.CounterID) && !!counter.MessageID && counter.MessageID !== messageId,
  ).length;
