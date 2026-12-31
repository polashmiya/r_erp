import { Checkbox, type TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MASTER_PAGE_SIZE, MASTER_PAGE_SIZES } from '@/kits/master-data';
import { useIsPhone } from '@/shared/hooks';
import { AppSelect, DataTable, PAGE_SIZE_ALL, PhoneForm, TreeLabel } from '@/shared/ui';
import { DETAIL_LEVELS } from '../constants';
import type {
  ReportType,
  Statement,
  StatementColumn,
  StatementLine,
  StatementOptions,
} from '../types';

export function StatementTable({
  report,
  statement,
  lines,
  texts,
  loading,
  format,
  level,
  onLevelChange,
  isOpen,
  onToggle,
  options,
  switches,
  onOptionsChange,
  onOpenLedger,
}: {
  report: ReportType;
  statement: Statement;
  lines: StatementLine[];
  texts: { key: 'name' | 'code' | 'detail'; title: string }[];
  loading: boolean;
  format: (value: number) => string;
  level?: number;
  onLevelChange: (level: number) => void;
  isOpen: (line: StatementLine) => boolean;
  onToggle: (line: StatementLine) => void;
  options: StatementOptions;
  switches: (keyof StatementOptions)[];
  onOptionsChange: (options: StatementOptions) => void;
  onOpenLedger: (line: StatementLine) => void;
}) {
  const { t } = useTranslation();
  const [paging, setPaging] = useState({ page: 1, pageSize: MASTER_PAGE_SIZE });
  const isPhone = useIsPhone();
  const shownTexts = texts.filter(({ key }) => !isPhone || key !== 'code');
  const { total } = statement;
  const isPaged = report === 'ledger' && paging.pageSize !== PAGE_SIZE_ALL;
  const lastPage = isPaged ? Math.ceil(lines.length / paging.pageSize) : 1;
  const page = Math.max(1, Math.min(paging.page, lastPage));

  const amountOf = (
    line: StatementLine,
    { key, title, isLink }: StatementColumn,
    index: number,
  ) => {
    const value = line.values[index]!;
    if (!isLink || !line.ledger || (!value && key !== 'closing')) return format(value);
    return (
      <button
        type="button"
        className="erp-linkbtn erp-linkbtn-plain"
        title={t('statement.openLedger')}
        aria-label={`${line.name}, ${title}: ${format(value)}`}
        onClick={() => onOpenLedger(line)}
      >
        {format(value)}
      </button>
    );
  };

  const columns: TableColumnsType<StatementLine> = [
    ...shownTexts.map(({ key, title }) => ({
      key,
      title,
      fixed: key === 'name' && ('left' as const),
      render: (_value: unknown, line: StatementLine) =>
        key === 'name' && (line.depth || line.items?.length) ? (
          <TreeLabel
            depth={line.depth}
            isOpen={isOpen(line)}
            onToggle={line.items?.length ? () => onToggle(line) : undefined}
          >
            {line.name}
          </TreeLabel>
        ) : (
          line[key]
        ),
    })),
    ...statement.columns.map((column, index) => ({
      key: column.key,
      title: column.title,
      align: 'end' as const,
      render: (_value: unknown, line: StatementLine) => amountOf(line, column, index),
    })),
  ];

  return (
    <DataTable<StatementLine>
      fill
      settingsKey={`statement-${report}`}
      rowKey="key"
      rowClassName={(line) => `erp-line is-${line.kind}`}
      columns={columns}
      dataSource={
        isPaged ? lines.slice((page - 1) * paging.pageSize, page * paging.pageSize) : lines
      }
      loading={loading}
      header={
        <div className="erp-report__tools">
          {level !== undefined && (
            <PhoneForm active={isPhone}>
              <AppSelect
                aria-label={t('statement.level')}
                value={level}
                onChange={onLevelChange}
                options={DETAIL_LEVELS.map((kind, value) => ({
                  value,
                  label: t(`statement.level.${kind}`),
                }))}
              />
            </PhoneForm>
          )}
          {switches.map((key) => (
            <Checkbox
              key={key}
              checked={options[key]}
              onChange={(event) => onOptionsChange({ ...options, [key]: event.target.checked })}
            >
              {t(`statement.${key}`)}
            </Checkbox>
          ))}
        </div>
      }
      totals={
        total &&
        Object.fromEntries(
          statement.columns.map(({ key }, index) => [key, format(total.values[index] ?? 0)]),
        )
      }
      totalsLabel={total?.name}
      empty={{ title: t('report.emptyTitle'), description: t('report.emptyText') }}
      pagination={
        report === 'ledger'
          ? {
              page,
              pageSize: paging.pageSize,
              pageSizeOptions: MASTER_PAGE_SIZES,
              total: lines.length,
              onChange: (nextPage, pageSize) => setPaging({ page: nextPage, pageSize }),
            }
          : undefined
      }
    />
  );
}
