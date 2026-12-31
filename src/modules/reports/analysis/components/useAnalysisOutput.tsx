import dayjs from 'dayjs';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PrintTable, useAttempt } from '@/kits/documents';
import { EXPORT_DATE_FORMAT } from '@/kits/master-data';
import { ReportPrint } from '@/kits/reports';
import { ApiError } from '@/shared/api';
import { useBu } from '@/shared/session';
import { downloadXlsx, formatQuantity } from '@/shared/utils';
import { fetchAnalysis } from '../api';
import { totalOf } from '../columns';
import { ALL_ROWS, PRINT_ROWS_MAX } from '../constants';
import { formatValue, isDate, isNumeric } from '../format';
import type { AnalysisLine, AnalysisReport, AnalysisRow, AnalysisValues } from '../types';
import { useAnalysisSheet } from './useAnalysisSheet';

export function useAnalysisOutput(
  report: AnalysisReport,
  { name, footOf }: { name?: string; footOf?: (rows: AnalysisRow[]) => ReactNode } = {},
) {
  const { t } = useTranslation();
  const bu = useBu();
  const attempt = useAttempt();
  const sheetOf = useAnalysisSheet(report);
  const [printing, setPrinting] = useState<{ values: AnalysisValues; rows: AnalysisRow[] }>();

  const load = (values: AnalysisValues, pageSize = ALL_ROWS) =>
    fetchAnalysis(bu, report, values, { page: 1, pageSize });
  const headingOf = (details: string[]) =>
    name && !details.includes(name) ? [name, ...details] : details;

  const exportRows = (values: AnalysisValues) =>
    attempt(async () => {
      const { columns, lines, sums, valueOf, textOf, title, details, facts } = sheetOf(
        values,
        (await load(values)).rows,
      );
      const total: AnalysisLine = { kind: 'total', key: 'total', label: t('table.total'), sums };
      await downloadXlsx(
        `${report.fileName}_${dayjs().format(EXPORT_DATE_FORMAT)}`,
        Object.keys(sums).length > 0 ? [...lines, total] : lines,
        [
          {
            header: t('table.sl'),
            value: (line) => (line.kind === 'row' ? line.serial : undefined),
          },
          ...columns.map((column) => ({
            header: t(column.label),
            value: (line: AnalysisLine) =>
              isDate(column) ? textOf(column, line) : valueOf(column, line),
          })),
        ],
        {
          heading: [title, headingOf([...details, ...facts]).join(' · ')],
          isBold: (line) => line.kind !== 'row',
        },
      );
    });

  const print = (values: AnalysisValues) =>
    attempt(async () => {
      const { rows, total } = await load(values, PRINT_ROWS_MAX);
      if (total > PRINT_ROWS_MAX)
        throw new ApiError(t('analysis.tooLongToPrint', { max: formatQuantity(PRINT_ROWS_MAX) }));
      setPrinting({ values, rows });
    });

  let sheet: ReactNode = null;
  if (printing) {
    const { columns, lines, sums, textOf, title, details, facts } = sheetOf(
      printing.values,
      printing.rows,
    );
    sheet = (
      <ReportPrint
        title={title}
        details={headingOf([...details, ...facts])}
        landscape
        onDone={() => setPrinting(undefined)}
      >
        <PrintTable<AnalysisLine>
          columns={columns.map((column) => {
            const total = totalOf(column, sums);
            return {
              key: column.field,
              title: t(column.label),
              isNumber: isNumeric(column),
              render: (line) => textOf(column, line),
              total: total === undefined ? undefined : formatValue(column, total),
            };
          })}
          lines={lines}
          serialOf={(line) => line.kind === 'row' && line.serial}
          lineClass={(line) => `is-${line.kind}`}
          headingOf={(line) => (line.kind === 'group' ? line.label : undefined)}
        />
        {footOf?.(printing.rows)}
      </ReportPrint>
    );
  }

  return { exportRows, print, sheet };
}
