import type { KeyboardEvent } from 'react';

const STEPS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, Enter: 1 };

const inputOf = (cell: Element | undefined) =>
  cell?.querySelector<HTMLInputElement>('input:enabled:not([type="checkbox"])');

export function moveInLines(
  event: KeyboardEvent<HTMLElement>,
  { onEnter, onEnd }: { onEnter?: () => void; onEnd?: () => void },
) {
  const step = STEPS[event.key];
  if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
  const input = event.target as HTMLInputElement;
  if (input.getAttribute('role') === 'combobox' || input.type === 'checkbox') return;
  const cell = input.closest('td');
  if (!cell) return;

  event.preventDefault();
  if (event.key === 'Enter' && onEnter) return onEnter();
  let row = cell.parentElement as HTMLTableRowElement | null;
  while (row) {
    row = (step > 0 ? row.nextElementSibling : row.previousElementSibling) as typeof row;
    const target = inputOf(row?.children[cell.cellIndex]);
    if (target) return target.select();
  }
  if (step > 0) onEnd?.();
}
