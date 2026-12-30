import { roundAmount as round } from '@/kits/documents';
import { lineProblem, qtyProblem, type LineProblem } from './calculation';
import type { StockChangeKind } from './constants';
import { toStockLine } from './request';
import type { ItemDisposeItemDto, StockLine } from './types';

const CELL = /("(?:[^"]|"")*"|[^,;\t]*)(?:[,;\t]|$)/g;

export interface SkippedRow {
  name: string;
  problem: LineProblem;
}

const cellsOf = (row: string) =>
  [...row.matchAll(CELL)].map(([, cell = '']) =>
    cell
      .replace(/^"([\s\S]*)"$/, '$1')
      .replaceAll('""', '"')
      .trim(),
  );

export function readCsv(kind: StockChangeKind, text: string) {
  const quantities = new Map<string, number>();
  const skipped: SkippedRow[] = [];
  const rows = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(cellsOf);

  rows.forEach(([code = '', qty = ''], index) => {
    const isHeading = index === 0 && Number.isNaN(Number.parseFloat(qty));
    if (!code || isHeading) return;
    const Qty = qty === '' ? null : Number(qty);
    const problem = qtyProblem(kind, { Qty, IsNoDecimalQty: false });
    if (problem) skipped.push({ name: code, problem });
    else quantities.set(code, round((quantities.get(code) ?? 0) + Number(Qty)));
  });

  return { quantities, skipped };
}

export function mergeCsv(
  kind: StockChangeKind,
  lines: StockLine[],
  quantities: Map<string, number>,
  items: ItemDisposeItemDto[],
  stockKey: string,
) {
  const byCode = new Map(
    items.flatMap((item) =>
      [item.ItemCode, item.Barcode].map((code) => [code?.trim().toLowerCase(), item]),
    ),
  );
  const merged = new Map(lines.map((line) => [line.ItemId, line]));
  const found = new Map<ItemDisposeItemDto, number>();
  const notFound: string[] = [];
  const skipped: SkippedRow[] = [];
  let added = 0;

  for (const [code, qty] of quantities) {
    const item = byCode.get(code.toLowerCase());
    if (item) found.set(item, (found.get(item) ?? 0) + qty);
    else notFound.push(code);
  }

  for (const [item, qty] of found) {
    const old = merged.get(item.ItemId);
    const before = kind === 'itemDispose' ? (old?.Qty ?? 0) : 0;
    const line = { ...old, ...toStockLine(kind, item, stockKey), Qty: round(before + qty) };
    const problem = lineProblem(kind, line);
    if (problem) skipped.push({ name: item.ItemName, problem });
    else {
      merged.set(item.ItemId, line);
      added += 1;
    }
  }

  return { lines: [...merged.values()], added, notFound, skipped };
}
