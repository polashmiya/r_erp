import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { DataTable, SERIAL_COLUMN_KEY, SERIAL_COLUMN_WIDTH } from '@/shared/ui';
import type { AnalysisPage } from '../api';
import { totalOf } from '../columns';
import { ANALYSIS_PAGE_SIZES } from '../constants';
import { formatValue, isNumeric } from '../format';
import type {
  AnalysisColumn,
  AnalysisLine,
  AnalysisPaging,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
} from '../types';
import { useAnalysisSheet } from './useAnalysisSheet';

const tableKey = (column: AnalysisColumn) => (column.format === 'date' ? 'date' : column.field);

export function AnalysisTable({
  report,
  values,
  data,
  loading,
  paging,
  onPagingChange,
  onDrill,
  fill,
}: {
  report: AnalysisReport;
  values: AnalysisValues;
  data?: AnalysisPage;
  loading: boolean;
  paging: AnalysisPaging;
  onPagingChange: (paging: AnalysisPaging) => void;
  onDrill?: (row: AnalysisRow) => void;
  fill?: boolean;
}) {
  const { t } = useTranslation();
  const sheetOf = useAnalysisSheet(report);
  const { rows, total } = data ?? { rows: [], total: 0 };
  const { page, pageSize } = paging;
  const { columns, lines, sums, textOf } = sheetOf(values, rows, (page - 1) * pageSize);
  const isWhole = total <= pageSize;

  const cellOf = (column: AnalysisColumn, line: AnalysisLine) => {
    const value = textOf(column, line);
    if (line.kind !== 'row') return value;
    const documentId = column.documentId && line.row[column.documentId];
    if (documentId)
      return (
        <Link to={`${report.documents.viewPath}?id=${documentId}`} target="_blank">
          {value}
        </Link>
      );
    if (!column.isDrill || !onDrill || !line.row.DimId) return value;
    return (
      <button
        type="button"
        className="erp-linkbtn erp-linkbtn-plain"
        onClick={() => onDrill(line.row)}
      >
        {value || '—'}
      </button>
    );
  };

  const tableColumns: TableColumnsType<AnalysisLine> = [
    {
      key: SERIAL_COLUMN_KEY,
      title: t('table.sl'),
      width: SERIAL_COLUMN_WIDTH,
      render: (_value, line) => line.kind === 'row' && line.serial,
    },
    ...columns.map((column) => ({
      key: tableKey(column),
      title: t(column.label),
      align: isNumeric(column) ? ('end' as const) : undefined,
      isAmount: column.isMain,
      render: (_value: unknown, line: AnalysisLine) => cellOf(column, line),
    })),
  ];

  const shape = values.view === 'document' ? 'documents' : 'summary';

  return (
    <DataTable<AnalysisLine>
      fill={fill}
      mobileCards
      settingsKey={`analysis-${report.key}-${values.mode === 'details' ? 'details' : shape}`}
      lockedColumns={[SERIAL_COLUMN_KEY]}
      rowKey="key"
      rowClassName={(line) => `erp-line is-${line.kind}`}
      headingOf={(line) => (line.kind === 'group' ? line.label : undefined)}
      columns={tableColumns}
      dataSource={lines}
      loading={loading}
      header={
        values.group && !isWhole ? (
          <div className="erp-report__tools">{t('analysis.pageGroups')}</div>
        ) : undefined
      }
      totals={Object.fromEntries(
        columns
          .map((column) => [tableKey(column), column, totalOf(column, sums)] as const)
          .filter(([, , value]) => value !== undefined)
          .map(([key, column, value]) => [key, formatValue(column, value)]),
      )}
      totalsLabel={isWhole ? undefined : t('analysis.pageTotal')}
      empty={{ title: t('report.emptyTitle'), description: t('report.emptyText') }}
      pagination={{
        page,
        pageSize,
        pageSizeOptions: ANALYSIS_PAGE_SIZES,
        total,
        onChange: (nextPage, nextSize) => onPagingChange({ page: nextPage, pageSize: nextSize }),
      }}
    />
  );
}
