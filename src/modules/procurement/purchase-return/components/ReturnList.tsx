import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentListPage, DocumentStatusTag, type DocumentListPageProps } from '@/kits/documents';
import { AppIcon, TitleCell, type ListFilterDef, type RowAction } from '@/shared/ui';
import {
  API_DATE_FORMAT,
  formatDate,
  formatDateTime,
  formatMoney,
  formatQuantity,
  type CsvColumn,
} from '@/shared/utils';
import { RETURN_STATUSES, RETURN_TYPES } from '../constants';
import { typeOf } from '../request';
import type { ApprovalFilters, PurchaseReturnRowDto, PurchaseReturnTotalsDto } from '../types';

type ListProps<Filters extends ApprovalFilters> = DocumentListPageProps<
  PurchaseReturnRowDto,
  PurchaseReturnTotalsDto,
  Filters
>;

export interface ReturnListProps<Filters extends ApprovalFilters> extends Pick<
  ListProps<Filters>,
  'text' | 'api' | 'defaultFilters' | 'newAction' | 'exportFile'
> {
  viewPathOf: (id: number) => string;
  actionsOf: (row: PurchaseReturnRowDto) => RowAction[];
}

export function ReturnList<Filters extends ApprovalFilters>({
  viewPathOf,
  actionsOf,
  ...props
}: ReturnListProps<Filters>) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const hasStatus = 'status' in props.defaultFilters;
  const typeText = (row: PurchaseReturnRowDto) => t(`purchaseReturn.type_${typeOf(row)}`);

  const statusColumn: TableColumnsType<PurchaseReturnRowDto>[number] = {
    key: 'status',
    title: t('master.colStatus'),
    fixed: 'right',
    isCopy: false,
    render: (_value, row) => <DocumentStatusTag status={row.Status} />,
  };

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
      key: 'net',
      title: t('purchaseReturn.net'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.TotalNetAmount),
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
      key: 'createdBy',
      title: t('document.createdBy'),
      render: (_value, row) => (
        <TitleCell title={row.CreatedByName} subtitle={formatDateTime(row.CreatedAt)} />
      ),
    },
    ...(hasStatus ? [statusColumn] : []),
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

  const optionsOf = (prefix: string, values: readonly string[]) =>
    values.map((value) => ({ value, label: t(`${prefix}_${value}`) }));

  const filters = [
    ...(hasStatus
      ? [
          {
            key: 'status',
            label: t('master.colStatus'),
            options: optionsOf('document.status', RETURN_STATUSES),
          },
        ]
      : []),
    {
      key: 'returnType',
      label: t('purchaseReturn.type'),
      options: optionsOf('purchaseReturn.type', RETURN_TYPES),
    },
  ] as ListFilterDef<Filters>[];

  return (
    <DocumentListPage
      {...props}
      filters={filters}
      columns={columns}
      totalsOf={(totals) => ({
        qty: formatQuantity(totals.TotalQuantity),
        net: formatMoney(totals.TotalNetAmount),
      })}
      rowKey="PurchaseReturnId"
      hrefOf={(row) => viewPathOf(row.PurchaseReturnId)}
      rowActions={(row) => [
        {
          key: 'view',
          label: t('common.view'),
          icon: <AppIcon name="eye" />,
          onClick: () => navigate(viewPathOf(row.PurchaseReturnId)),
        },
        ...actionsOf(row),
      ]}
      exportColumns={exportColumns}
      exportTotals={(totals) => ({ ...totals, PurchaseReturnCode: t('table.total') })}
    />
  );
}
