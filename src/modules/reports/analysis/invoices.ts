import { sumRows } from './columns';
import type { AnalysisColumn, AnalysisRow } from './types';

export function toInvoices(columns: AnalysisColumn[], rows: AnalysisRow[]): AnalysisRow[] {
  const invoices = new Map<AnalysisRow[string], AnalysisRow[]>();
  for (const row of rows)
    invoices.set(row.InvoiceNo, [...(invoices.get(row.InvoiceNo) ?? []), row]);
  return [...invoices.values()].map((lines) => ({ ...lines[0], ...sumRows(columns, lines) }));
}
