import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { DataTable, SERIAL_COLUMN_KEY, SERIAL_COLUMN_WIDTH } from '@/shared/ui';
import type { AnalysisPage } from '../api';
import { footerOf, totalOf } from '../columns';
import { ANALYSIS_PAGE_SIZES } from '../constants';
import { formatValue, isDate, isNumeric } from '../format';
import type {
  AnalysisColumn,
  AnalysisLine,
  AnalysisPaging,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
} from '../types';
import { ItemStock } from './ItemStock';
import { useAnalysisSheet } from './useAnalysisSheet';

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
  const { columns, facts, lines, sums, textOf } = sheetOf(values, rows, (page - 1) * pageSize);
  const dateField = columns.find(isDate)?.field;
  const tableKey = ({ field }: AnalysisColumn) => (field === dateField ? 'date' : field);
  const isPaged = values.mode !== 'months' && values.mode !== 'movement';
  const isWhole = !isPaged || total <= pageSize;
  const footer = footerOf(rows[0]);
  const allPages = isWhole
    ? []
    : columns.flatMap((column) => {
        const value = rows[0]?.[`Grand${column.field}`] ?? footer?.[column.field];
        return value == null ? [] : `${t(column.label)} ${formatValue(column, value)}`;
      });
  const notes = [
    facts.join(' · '),
    allPages.length > 0 && t('analysis.allPages', { totals: allPages.join(' · ') }),
    values.group && !isWhole && t('analysis.pageGroups'),
  ].filter(Boolean);

  const [itemId] = (report.ledger && values.mode === 'details' && values.itemIds) || [];

  const cellOf = (column: AnalysisColumn, line: AnalysisLine) => {
    const value = textOf(column, line);
    if (line.kind !== 'row') return value;
    const viewPath = report.documents?.viewPath;
    const documentId = viewPath && column.documentId && line.row[column.documentId];
    if (documentId)
      return (
        <Link to={`${viewPath}?id=${documentId}`} target="_blank" rel="opener">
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
      isTitle: column.isDrill,
      render: (_value: unknown, line: AnalysisLine) => cellOf(column, line),
    })),
  ];

  const totals = columns
    .map((column) => [column, totalOf(column, sums)] as const)
    .filter(([, value]) => value !== undefined)
    .map(([column, value]) => [tableKey(column), formatValue(column, value)]);

  const summary = values.view === 'document' ? 'documents' : 'summary';

  return (
    <DataTable<AnalysisLine>
      fill={fill}
      mobileCards
      settingsKey={`analysis-${report.key}-${values.mode === 'summary' ? summary : values.mode}`}
      lockedColumns={[SERIAL_COLUMN_KEY]}
      rowKey="key"
      rowClassName={(line) => `erp-line is-${line.kind}`}
      headingOf={(line) => (line.kind === 'group' ? line.label : undefined)}
      columns={tableColumns}
      dataSource={lines}
      loading={loading}
      header={
        notes.length > 0 || itemId ? (
          <div className="erp-report__tools">
            {notes.map((note) => (
              <span key={String(note)}>{note}</span>
            ))}
            {itemId && <ItemStock itemId={itemId} name={String(rows[0]?.DimName ?? '')} />}
          </div>
        ) : undefined
      }
      totals={totals.length > 0 ? Object.fromEntries(totals) : undefined}
      totalsLabel={isWhole ? undefined : t('analysis.pageTotal')}
      empty={{ title: t('report.emptyTitle'), description: t('report.emptyText') }}
      pagination={
        isPaged
          ? {
              page,
              pageSize,
              pageSizeOptions: ANALYSIS_PAGE_SIZES,
              total,
              onChange: (nextPage, nextSize) =>
                onPagingChange({ page: nextPage, pageSize: nextSize }),
            }
          : undefined
      }
    />
  );
}
