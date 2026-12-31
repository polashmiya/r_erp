import { Checkbox } from 'antd';
import { useTranslation } from 'react-i18next';
import { PrintTable } from '@/kits/documents';
import { DataTable } from '@/shared/ui';
import { formatMoney, formatPercent } from '@/shared/utils';
import type { StatementLine } from '../statement';

function useStatementColumns() {
  const { t } = useTranslation();
  return [
    {
      key: 'line',
      title: t('profit.line'),
      render: ({ key }: StatementLine) => t(`profit.${key}`),
    },
    {
      key: 'amount',
      title: t('profit.amount'),
      isNumber: true,
      render: ({ amount }: StatementLine) => formatMoney(amount, { symbol: false }),
    },
    {
      key: 'share',
      title: t('profit.share'),
      isNumber: true,
      render: ({ share }: StatementLine) => formatPercent(share),
    },
  ];
}

export function Statement({
  title,
  lines,
  loading,
  isVatDeducted,
  onVatChange,
}: {
  title: string;
  lines: StatementLine[];
  loading: boolean;
  isVatDeducted: boolean;
  onVatChange?: (isVatDeducted: boolean) => void;
}) {
  const { t } = useTranslation();
  const columns = useStatementColumns();
  return (
    <DataTable<StatementLine>
      fill
      settingsKey="profit-statement"
      rowKey="key"
      rowClassName={({ kind }) => `erp-line is-${kind}`}
      columns={columns.map(({ key, title, isNumber, render }) => ({
        key,
        title,
        align: isNumber ? ('end' as const) : undefined,
        render: (_value: unknown, line: StatementLine) => render(line),
      }))}
      dataSource={lines}
      loading={loading}
      header={
        <div className="erp-report__tools">
          <h2 className="erp-card__title">{t(title)}</h2>
          {onVatChange && (
            <Checkbox
              checked={isVatDeducted}
              onChange={({ target }) => onVatChange(target.checked)}
            >
              {t('profit.deductVat')}
            </Checkbox>
          )}
        </div>
      }
    />
  );
}

export function StatementPrint({ title, lines }: { title: string; lines: StatementLine[] }) {
  const { t } = useTranslation();
  return (
    <>
      <h2>{t(title)}</h2>
      <PrintTable
        columns={useStatementColumns()}
        lines={lines}
        hasSerial={false}
        lineClass={({ kind }) => `is-${kind}`}
      />
    </>
  );
}
