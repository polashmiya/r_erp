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
import { returnList } from '../api';
import { useReturnActions } from '../components/useReturnActions';
import {
  PURCHASE_RETURN_CREATE,
  PURCHASE_RETURN_CREATE_WITHOUT_GRN,
  PURCHASE_RETURN_EXPORT_FILE,
  PURCHASE_RETURN_LOCATION,
  RETURN_STATUSES,
  RETURN_TYPES,
  returnViewPath,
} from '../constants';
import { defaultFilters, typeOf } from '../request';
import type { PurchaseReturnRowDto } from '../types';

export function ReturnListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(PURCHASE_RETURN_LOCATION);
  const { actionsOf, printSheet } = useReturnActions();
  const typeText = (row: PurchaseReturnRowDto) => t(`purchaseReturn.type_${typeOf(row)}`);

  const columns: TableColumnsType<PurchaseReturnRowDto> = [
    {
      key: 'code',
      title: t('purchaseReturn.colCode'),
      dataIndex: 'PurchaseReturnCode',
      render: (code: string, row) => (
        <TitleCell title={code} subtitle={row.GrnCodes || typeText(row)} />
      ),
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
      render: (_value, row) => <TitleCell title={row.SupplierName} subtitle={row.SupplierCode} />,
    },
    {
      key: 'branch',
      title: t('document.branch'),
      render: (_value, row) => <TitleCell title={row.BranchName} subtitle={row.WarehouseName} />,
    },
    {
      key: 'reason',
      title: t('purchaseReturn.reason'),
      render: (_value, row) => (
        <TitleCell
          title={row.ReturnReason || row.Remarks}
          subtitle={row.ReturnReason && row.Remarks}
        />
      ),
    },
    {
      key: 'qty',
      title: t('document.qty'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.TotalQuantity),
    },
    {
      key: 'net',
      title: t('purchaseReturn.net'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.TotalNetAmount),
    },
    {
      key: 'createdBy',
      title: t('document.createdBy'),
      render: (_value, row) => (
        <TitleCell title={row.CreatedByName} subtitle={formatDateTime(row.CreatedAt)} />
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

  const exportColumns: CsvColumn<Partial<PurchaseReturnRowDto>>[] = [
    { header: t('purchaseReturn.colCode'), value: (row) => row.PurchaseReturnCode },
    {
      header: t('purchaseReturn.type'),
      value: (row) => row.PurchaseReturnId && typeText(row as PurchaseReturnRowDto),
    },
    { header: t('purchaseReturn.grn'), value: (row) => row.GrnCodes },
    {
      header: t('document.date'),
      value: (row) => row.TransactionDate && dayjs(row.TransactionDate).format(API_DATE_FORMAT),
    },
    { header: t('document.challan'), value: (row) => row.ChallanNo },
    { header: t('document.supplier'), value: (row) => row.SupplierName },
    { header: t('document.branch'), value: (row) => row.BranchName },
    { header: t('document.warehouse'), value: (row) => row.WarehouseName },
    { header: t('purchaseReturn.reason'), value: (row) => row.ReturnReason },
    { header: t('document.remarks'), value: (row) => row.Remarks },
    { header: t('document.qty'), value: (row) => row.TotalQuantity },
    { header: t('purchaseReturn.net'), value: (row) => row.TotalNetAmount },
    { header: t('document.createdBy'), value: (row) => row.CreatedByName },
    { header: t('document.approvedBy'), value: (row) => row.ApprovedByName },
    {
      header: t('master.colStatus'),
      value: (row) => row.Status && t(`document.status_${row.Status}`),
    },
  ];

  return (
    <>
      <DocumentListPage
        text="purchaseReturn"
        api={returnList}
        defaultFilters={defaultFilters()}
        filters={[
          {
            key: 'status',
            label: t('master.colStatus'),
            options: RETURN_STATUSES.map((status) => ({
              value: status,
              label: t(`document.status_${status}`),
            })),
          },
          {
            key: 'returnType',
            label: t('purchaseReturn.type'),
            options: RETURN_TYPES.map((type) => ({
              value: type,
              label: t(`purchaseReturn.type_${type}`),
            })),
          },
        ]}
        columns={columns}
        totalsOf={(totals) => ({
          qty: formatQuantity(totals.TotalQuantity),
          net: formatMoney(totals.TotalNetAmount),
        })}
        rowKey="PurchaseReturnId"
        hrefOf={(row) => returnViewPath(row.PurchaseReturnId)}
        rowActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => navigate(returnViewPath(row.PurchaseReturnId)),
          },
          ...actionsOf(row),
        ]}
        newAction={{
          key: 'new',
          label: t('purchaseReturn.new'),
          icon: <AppIcon name="plus" />,
          variant: 'primary',
          hidden: !access.create,
          menu: [
            {
              key: 'with-grn',
              label: t('purchaseReturn.type_WithRef'),
              description: t('purchaseReturn.withGrnHint'),
              onClick: () => navigate(PURCHASE_RETURN_CREATE),
            },
            {
              key: 'without-grn',
              label: t('purchaseReturn.type_WithoutRef'),
              description: t('purchaseReturn.withoutGrnHint'),
              onClick: () => navigate(PURCHASE_RETURN_CREATE_WITHOUT_GRN),
            },
          ],
        }}
        exportFile={PURCHASE_RETURN_EXPORT_FILE}
        exportColumns={exportColumns}
        exportTotals={(totals) => ({ ...totals, PurchaseReturnCode: t('table.total') })}
      />
      {printSheet}
    </>
  );
}
