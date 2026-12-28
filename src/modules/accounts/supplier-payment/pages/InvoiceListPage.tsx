import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentListPage } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import { AppIcon, TitleCell } from '@/shared/ui';
import { API_DATE_FORMAT, formatDate, formatMoney, type CsvColumn } from '@/shared/utils';
import { invoiceList } from '../api';
import { useListProps } from '../components/useListProps';
import { INVOICE_EXPORT_FILE, paySupplierPath, SUPPLIER_PAYMENT } from '../constants';
import { SUPPLIER_FILTERS } from '../request';
import type { DueInvoiceDto } from '../types';

const AMOUNTS = [
  ['total', 'totalAmount'],
  ['net', 'netAmount'],
  ['returned', 'returnAmount'],
  ['due', 'pendingAmount'],
] as const;

export function InvoiceListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(SUPPLIER_PAYMENT);
  const listProps = useListProps('supplierInvoice');

  const columns: TableColumnsType<DueInvoiceDto> = [
    {
      key: 'grn',
      title: t('supplierPayment.grn'),
      render: (_value, row) => (
        <TitleCell
          title={row.invoiceNo}
          subtitle={row.challanNo && t('document.challanIs', { no: row.challanNo })}
        />
      ),
    },
    { key: 'date', title: t('document.date'), render: (_value, row) => formatDate(row.date) },
    { key: 'supplier', title: t('document.supplier'), dataIndex: 'supplierName' },
    { key: 'type', title: t('supplierPayment.type'), dataIndex: 'type' },
    {
      key: 'expected',
      title: t('supplierPayment.expected'),
      render: (_value, row) => (
        <TitleCell
          title={formatDate(row.expectedPaymentDays)}
          subtitle={
            row.creditDays > 0 && t('supplierPayment.creditDaysIs', { count: row.creditDays })
          }
        />
      ),
    },
    ...AMOUNTS.map(([key, field]) => ({
      key,
      title: t(`supplierPayment.${key}`),
      align: 'end' as const,
      isAmount: key === 'due',
      render: (_value: unknown, row: DueInvoiceDto) => formatMoney(row[field]),
    })),
  ];

  const day = (value?: string) => value && dayjs(value).format(API_DATE_FORMAT);
  const exportColumns: CsvColumn<Partial<DueInvoiceDto>>[] = [
    { header: t('supplierPayment.grn'), value: (row) => row.invoiceNo },
    { header: t('document.challan'), value: (row) => row.challanNo },
    { header: t('document.date'), value: (row) => day(row.date) },
    { header: t('document.supplier'), value: (row) => row.supplierName },
    { header: t('supplierPayment.type'), value: (row) => row.type },
    { header: t('supplierPayment.creditDays'), value: (row) => row.creditDays },
    { header: t('supplierPayment.expected'), value: (row) => day(row.expectedPaymentDays) },
    ...AMOUNTS.map(([key, field]) => ({
      header: t(`supplierPayment.${key}`),
      value: (row: Partial<DueInvoiceDto>) => row[field],
    })),
  ];

  return (
    <DocumentListPage
      {...listProps}
      api={invoiceList}
      defaultFilters={SUPPLIER_FILTERS}
      columns={columns}
      totalsOf={(totals) =>
        Object.fromEntries(AMOUNTS.map(([key, field]) => [key, formatMoney(totals[field])]))
      }
      rowKey="sl"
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
      exportFile={INVOICE_EXPORT_FILE}
      exportColumns={exportColumns}
      exportTotals={(totals) => ({ ...totals, invoiceNo: t('table.total') })}
    />
  );
}
