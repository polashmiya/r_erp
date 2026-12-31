import { Checkbox } from 'antd';
import { useTranslation } from 'react-i18next';
import { PrintTable } from '@/kits/documents';
import { DataTable } from '@/shared/ui';
import { formatMoney, formatPercent } from '@/shared/utils';
import type { ProfitLine } from '../profit-statement';

function useProfitColumns() {
  const { t } = useTranslation();
  return [
    { key: 'line', title: t('profit.line'), render: ({ key }: ProfitLine) => t(`profit.${key}`) },
    {
      key: 'amount',
      title: t('profit.amount'),
      isNumber: true,
      render: ({ amount }: ProfitLine) => formatMoney(amount, { symbol: false }),
    },
    {
      key: 'share',
      title: t('profit.share'),
      isNumber: true,
      render: ({ share }: ProfitLine) => formatPercent(share),
    },
  ];
}

export function ProfitStatement({
  lines,
  loading,
  isVatDeducted,
  onVatChange,
}: {
  lines: ProfitLine[];
  loading: boolean;
  isVatDeducted: boolean;
  onVatChange: (isVatDeducted: boolean) => void;
}) {
  const { t } = useTranslation();
  const columns = useProfitColumns();
  return (
    <DataTable<ProfitLine>
      fill
      settingsKey="profit-statement"
      rowKey="key"
      rowClassName={({ kind }) => `erp-line is-${kind}`}
      columns={columns.map(({ key, title, isNumber, render }) => ({
        key,
        title,
        align: isNumber ? ('end' as const) : undefined,
        render: (_value: unknown, line: ProfitLine) => render(line),
      }))}
      dataSource={lines}
      loading={loading}
      header={
        <div className="erp-report__tools">
          <h2 className="erp-card__title">{t('profit.statement')}</h2>
          <Checkbox checked={isVatDeducted} onChange={({ target }) => onVatChange(target.checked)}>
            {t('profit.deductVat')}
          </Checkbox>
        </div>
      }
    />
  );
}

export function ProfitStatementPrint({ lines }: { lines: ProfitLine[] }) {
  const { t } = useTranslation();
  return (
    <>
      <h2>{t('profit.statement')}</h2>
      <PrintTable
        columns={useProfitColumns()}
        lines={lines}
        hasSerial={false}
        lineClass={({ kind }) => `is-${kind}`}
      />
    </>
  );
}
