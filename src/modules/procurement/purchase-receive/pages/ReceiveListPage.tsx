import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentListPage, DocumentStatusTag } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import { AppIcon, TitleCell } from '@/shared/ui';
import {
  API_DATE_FORMAT,
  formatDate,
  formatDateTime,
  formatMoney,
  formatQuantity,
  type CsvColumn,
} from '@/shared/utils';
import { receiveList } from '../api';
import { useReceiveActions } from '../components/useReceiveActions';
import {
  PURCHASE_RECEIVE_CREATE,
  PURCHASE_RECEIVE_EXPORT_FILE,
  PURCHASE_RECEIVE_LOCATION,
  RECEIVE_STATUSES,
  receiveViewPath,
} from '../constants';
import { defaultFilters } from '../request';
import type { PurchaseReceiveRowDto } from '../types';

export function ReceiveListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(PURCHASE_RECEIVE_LOCATION);
  const { actionsOf, printSheet } = useReceiveActions();

  const columns: TableColumnsType<PurchaseReceiveRowDto> = [
    {
      key: 'code',
      title: t('purchaseReceive.colCode'),
      dataIndex: 'PurchaseReceiveCode',
      render: (code: string) => <span className="erp-master-name">{code}</span>,
    },
    {
      key: 'date',
      title: t('document.date'),
      render: (_value, row) => (
        <TitleCell
          title={formatDate(row.TransactionDate)}
          subtitle={row.ChallanNo && t('document.challanIs', { no: row.ChallanNo })}
        />
      ),
    },
    {
      key: 'supplier',
      title: t('document.supplier'),
      render: (_value, row) => (
        <TitleCell
          title={row.SupplierName}
          subtitle={
            row.SupplierInvoiceNo && t('purchaseReceive.invoiceIs', { no: row.SupplierInvoiceNo })
          }
        />
      ),
    },
    {
      key: 'branch',
      title: t('document.branch'),
      render: (_value, row) => <TitleCell title={row.BranchName} subtitle={row.WarehouseName} />,
    },
    {
      key: 'net',
      title: t('purchaseReceive.netPayable'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.TotalNetCost),
    },
    {
      key: 'qty',
      title: t('document.qty'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.TotalQuantity),
    },
    {
      key: 'free',
      title: t('document.freeQty'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.TotalFreeQuantity),
    },
    {
      key: 'vat',
      title: t('document.vat'),
      align: 'end',
      render: (_value, row) => formatMoney(row.TotalVAT),
    },
    {
      key: 'createdBy',
      title: t('document.createdBy'),
      render: (_value, row) => (
        <TitleCell title={row.CreatedByName} subtitle={formatDateTime(row.ActionDateTime)} />
      ),
    },
    {
      key: 'status',
      title: t('master.colStatus'),
      fixed: 'right',
      isCopy: false,
      render: (_value, row) => <DocumentStatusTag status={row.Status} />,
    },
  ];

  const exportColumns: CsvColumn<Partial<PurchaseReceiveRowDto>>[] = [
    { header: t('purchaseReceive.colCode'), value: (row) => row.PurchaseReceiveCode },
    {
      header: t('document.date'),
      value: (row) => row.TransactionDate && dayjs(row.TransactionDate).format(API_DATE_FORMAT),
    },
    { header: t('document.challan'), value: (row) => row.ChallanNo },
    { header: t('document.supplier'), value: (row) => row.SupplierName },
    { header: t('purchaseReceive.supplierInvoice'), value: (row) => row.SupplierInvoiceNo },
    { header: t('document.branch'), value: (row) => row.BranchName },
    { header: t('document.warehouse'), value: (row) => row.WarehouseName },
    { header: t('document.qty'), value: (row) => row.TotalQuantity },
    { header: t('document.freeQty'), value: (row) => row.TotalFreeQuantity },
    { header: t('document.vat'), value: (row) => row.TotalVAT },
    { header: t('purchaseReceive.netPayable'), value: (row) => row.TotalNetCost },
    { header: t('document.createdBy'), value: (row) => row.CreatedByName },
    {
      header: t('master.colStatus'),
      value: (row) => row.Status && t(`document.status_${row.Status}`),
    },
  ];

  return (
    <>
      <DocumentListPage
        text="purchaseReceive"
        api={receiveList}
        defaultFilters={defaultFilters()}
        filters={[
          {
            key: 'status',
            label: t('master.colStatus'),
            options: RECEIVE_STATUSES.map((status) => ({
              value: status,
              label: t(`document.status_${status}`),
            })),
          },
        ]}
        columns={columns}
        totalsOf={(totals) => ({
          qty: formatQuantity(totals.TotalQuantity),
          free: formatQuantity(totals.TotalFreeQuantity),
          vat: formatMoney(totals.TotalVAT),
          net: formatMoney(totals.TotalNetCost),
        })}
        rowKey="PurchaseReceiveId"
        hrefOf={(row) => receiveViewPath(row.PurchaseReceiveId)}
        rowActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => navigate(receiveViewPath(row.PurchaseReceiveId)),
          },
          ...actionsOf(row),
        ]}
        newAction={{
          key: 'new',
          label: t('purchaseReceive.new'),
          icon: <AppIcon name="plus" />,
          variant: 'primary',
          hidden: !access.create,
          onClick: () => navigate(PURCHASE_RECEIVE_CREATE),
        }}
        exportFile={PURCHASE_RECEIVE_EXPORT_FILE}
        exportColumns={exportColumns}
        exportTotals={(totals) => ({ ...totals, PurchaseReceiveCode: t('table.total') })}
      />
      {printSheet}
    </>
  );
}
