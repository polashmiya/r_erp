import { useTranslation } from 'react-i18next';
import { useBranchOptions } from '@/kits/lookups';
import { MONTH_FORMAT } from '@/kits/reports';
import { formatDate } from '@/shared/utils';
import {
  columnsOf,
  dimensionLabel,
  filledColumns,
  singleFilterOf,
  sumRows,
  totalOf,
  viewsOf,
} from '../columns';
import { formatValue } from '../format';
import { toLines } from '../lines';
import type {
  AnalysisColumn,
  AnalysisLine,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
} from '../types';

export function useAnalysisSheet(report: AnalysisReport) {
  const { t } = useTranslation();
  const { data: branches } = useBranchOptions();

  return (values: AnalysisValues, rows: AnalysisRow[], before = 0) => {
    const columns = filledColumns(columnsOf(report, values), rows);
    const branchNames = branches
      ?.filter((branch) => values.branchIds?.includes(branch.value))
      .map((branch) => branch.label)
      .join(', ');
    const measure = report.measures.find(({ id }) => id === values.measure);
    const { view, group, mode, min, max } = values;

    const [first] = rows;
    const facts =
      mode === 'movement' && first
        ? report.movement!.facts.map(
            (fact) => `${t(fact.label)} ${formatValue(fact, first[fact.field])}`,
          )
        : [];
    const place =
      mode === 'movement'
        ? [first?.AdjustmentNo, first?.Branch, first?.Warehouse]
        : [
            singleFilterOf(report, mode) === 'supplierIds' && first?.DimName,
            branchNames || t('report.allBranches'),
          ];

    const labelled = columns.find((column) => column.isDrill) ?? columns[0];
    const labelOf = (column: AnalysisColumn, line: AnalysisLine) =>
      line.kind !== 'row' && column === labelled ? line.label : undefined;
    const valueOf = (column: AnalysisColumn, line: AnalysisLine) => {
      if (line.kind === 'row') return line.row[column.field];
      return line.kind === 'total' ? totalOf(column, line.sums) : undefined;
    };

    return {
      columns,
      facts,
      lines: toLines(report, values, columns, rows, t('analysis.subtotal'), before),
      sums: sumRows(columns, rows),
      valueOf: (column: AnalysisColumn, line: AnalysisLine) =>
        labelOf(column, line) ?? valueOf(column, line),
      textOf: (column: AnalysisColumn, line: AnalysisLine) => {
        const value = valueOf(column, line);
        return labelOf(column, line) ?? (value === undefined ? '' : formatValue(column, value));
      },
      title: t(`analysis.title.${mode}`, { report: t(`analysis.${report.key}.title`) }),
      details: [
        values.period
          .map((date) => formatDate(date, mode === 'months' ? MONTH_FORMAT : undefined))
          .join(' – '),
        ...place,
        (mode === 'summary' || mode === 'months') &&
          viewsOf(report, mode).length > 1 &&
          t('analysis.viewedBy', { name: t(dimensionLabel(report, view)) }),
        group && t('analysis.groupedBy', { name: t(dimensionLabel(report, group)) }),
        measure &&
          t('analysis.limitedTo', {
            name: t(measure.label),
            from: min ?? '…',
            to: max ?? '…',
          }),
        ...facts,
      ].filter((text): text is string => !!text),
    };
  };
}
