import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentListPage } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import { AppIcon, TitleCell } from '@/shared/ui';
import { formatMoney, type CsvColumn } from '@/shared/utils';
import { dueList } from '../api';
import { useListProps } from '../components/useListProps';
import { DUE_EXPORT_FILE, paySupplierPath, SUPPLIER_PAYMENT } from '../constants';
import { DUE_FILTERS } from '../request';
import type { DueSupplierDto } from '../types';

const AMOUNTS = [
  ['net', 'netAmount'],
  ['returned', 'returnAmount'],
  ['paid', 'paidAmount'],
  ['due', 'pendingAmount'],
] as const;

export function DueListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(SUPPLIER_PAYMENT);
  const listProps = useListProps('supplierDue');

  const columns: TableColumnsType<DueSupplierDto> = [
    {
      key: 'supplier',
      title: t('document.supplier'),
      render: (_value, row) => <TitleCell title={row.supplierName} subtitle={row.supplierCode} />,
    },
    { key: 'mobile', title: t('document.mobile'), dataIndex: 'mobileNo' },
    ...AMOUNTS.map(([key, field]) => ({
      key,
      title: t(`supplierPayment.${key}`),
      align: 'end' as const,
      isAmount: key === 'due',
      render: (_value: unknown, row: DueSupplierDto) => formatMoney(row[field]),
    })),
  ];

  const exportColumns: CsvColumn<Partial<DueSupplierDto>>[] = [
    { header: t('document.supplierCode'), value: (row) => row.supplierCode },
    { header: t('document.supplier'), value: (row) => row.supplierName },
    { header: t('document.mobile'), value: (row) => row.mobileNo },
    ...AMOUNTS.map(([key, field]) => ({
      header: t(`supplierPayment.${key}`),
      value: (row: Partial<DueSupplierDto>) => row[field],
    })),
  ];

  return (
    <DocumentListPage
      {...listProps}
      api={dueList}
      defaultFilters={DUE_FILTERS}
      columns={columns}
      totalsOf={(totals) =>
        Object.fromEntries(AMOUNTS.map(([key, field]) => [key, formatMoney(totals[field])]))
      }
      rowKey="supplierId"
      preview={false}
      hrefOf={(row) => (access.create ? paySupplierPath(row.supplierId) : null)}
      rowActions={(row) => [
        {
          key: 'pay',
          label: t('supplierPayment.pay'),
          icon: <AppIcon name="wallet" />,
          hidden: !access.create,
          onClick: () => navigate(paySupplierPath(row.supplierId)),
        },
      ]}
      exportFile={DUE_EXPORT_FILE}
      exportColumns={exportColumns}
      exportTotals={(totals) => ({ ...totals, supplierCode: t('table.total') })}
    />
  );
}
