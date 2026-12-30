import type { ClipboardEvent } from 'react';
import { isPastedTable, parseCells } from '../entry-text';
import type { LineLayout, LinePatches } from './types';

export function readPastedCells<Line>(
  event: ClipboardEvent<HTMLElement>,
  layout: LineLayout<Line>,
  lines: Line[],
): LinePatches<Line> | null {
  const text = event.clipboardData.getData('text');
  const cell = (event.target as HTMLElement).closest('td');
  if (!cell || !isPastedTable(text)) return null;
  event.preventDefault();

  const id = cell.closest('tr')?.dataset.line;
  const firstRow = lines.findIndex((line) => String(layout.idOf(line)) === id);
  const firstColumn = cell.cellIndex - (layout.hideItem ? 1 : 2);
  const columns = layout.columns.filter((column) => !column.inPanel).slice(firstColumn);

  const patches = new Map();
  parseCells(text).forEach((numbers, row) => {
    const line = lines[firstRow + row];
    if (!line) return;
    const patch = numbers.reduce<Partial<Line>>((all, value, index) => {
      const input = columns[index]?.input?.(line);
      return input && !input.disabled && value !== null ? { ...all, ...input.patch(value) } : all;
    }, {});
    patches.set(layout.idOf(line), patch);
  });
  return patches;
}
