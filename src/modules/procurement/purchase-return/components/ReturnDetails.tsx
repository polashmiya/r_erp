import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { DocumentDetailsPage, toTotalRows, type DocumentDetails } from '@/kits/documents';
import { AppIcon, SoftTag, TitleCell, type RowAction } from '@/shared/ui';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatPercent,
  formatQuantity,
} from '@/shared/utils';
import { useReturn } from '../api';
import { isWithGrn, typeOf } from '../request';
import { savedTotals, totalRows } from '../totals';
import type {
  PurchaseReturnDetailsDto,
  PurchaseReturnHeaderDto,
  PurchaseReturnLineDto,
} from '../types';

export function ReturnDetails({
  id,
  backTo,
  actionsOf,
}: {
  id: number;
  backTo: string;
  actionsOf: (header: PurchaseReturnHeaderDto) => RowAction[];
}) {
  const { t } = useTranslation();
  const { data, isLoading, error } = useReturn(id);

  const columnsOf = (header: PurchaseReturnHeaderDto): TableColumnsType<PurchaseReturnLineDto> => [
    {
      key: 'item',
      title: t('document.item'),
      render: (_value, line) => (
        <TitleCell
          title={
            <span className="erp-option__row">
              {line.ItemName}
              {line.IsFree && <SoftTag>{t('purchaseReturn.free')}</SoftTag>}
            </span>
          }
          subtitle={[line.ItemCode || line.Barcode, line.UomName].filter(Boolean).join(' · ')}
        />
      ),
    },
    ...(isWithGrn(header)
      ? [
          {
            key: 'grn',
            title: t('purchaseReturn.grn'),
            render: (_value: unknown, line: PurchaseReturnLineDto) => (
              <TitleCell title={line.GrnCode} subtitle={formatDate(line.GrnDate)} />
            ),
          },
        ]
      : []),
    {
      key: 'qty',
      title: t('purchaseReturn.returnQty'),
      align: 'end',
      render: (_value, line) => formatQuantity(line.Qty),
    },
    {
      key: 'stock',
      title: t('purchaseReturn.stock'),
      align: 'end',
      render: (_value, line) => formatQuantity(line.CurrentStock),
    },
    {
      key: 'cost',
      title: t('document.cost'),
      align: 'end',
      render: (_value, line) => formatMoney(line.CostPrice),
    },
    {
      key: 'discount',
      title: t('document.discount'),
      align: 'end',
      render: (_value, line) => formatMoney(line.DiscountAmount),
    },
    ...(header.VatMode
      ? [
          {
            key: 'vat',
            title: t('document.vat'),
            align: 'end' as const,
            render: (_value: unknown, line: PurchaseReturnLineDto) =>
              line.VatPercent
                ? `${formatMoney(line.VatAmount)} (${formatPercent(line.VatPercent)})`
                : formatMoney(line.VatAmount),
          },
        ]
      : []),
    {
      key: 'other',
      title: t('document.otherCost'),
      align: 'end',
      render: (_value, line) => formatMoney(line.OtherCostAmount),
    },
    {
      key: 'sale',
      title: t('document.salePrice'),
      align: 'end',
      render: (_value, line) => formatMoney(line.SalePrice),
    },
    {
      key: 'net',
      title: t('purchaseReturn.net'),
      align: 'end',
      isAmount: true,
      fixed: 'right',
      render: (_value, line) => <strong>{formatMoney(line.NetCost)}</strong>,
    },
  ];

  const detailsOf = ({
    Header: header,
    Items,
    History,
  }: PurchaseReturnDetailsDto): DocumentDetails<PurchaseReturnLineDto> => ({
    icon: <AppIcon name="undo" />,
    code: header.PurchaseReturnCode,
    status: header.Status,
    about: { icon: <AppIcon name="shop" />, label: header.SupplierName },
    date: header.TransactionDate,
    place: `${header.BranchName} · ${header.WarehouseName}`,
    actions: actionsOf(header),
    money: toTotalRows([
      [t('document.qty'), formatQuantity(header.TotalQuantity)],
      [t('purchaseReturn.net'), formatMoney(header.TotalNetCost)],
    ]),
    info: [
      [t('purchaseReturn.type'), t(`purchaseReturn.type_${typeOf(header)}`)],
      [t('document.vatMode'), t(`document.vatMode_${header.VatMode}`)],
      [t('document.challan'), header.ChallanNo],
      [t('purchaseReturn.reason'), header.ReturnReason],
      [t('document.rejectReason'), header.RejectReason],
      [t('document.createdBy'), header.CreatedByName],
      [t('document.createdAt'), formatDateTime(header.CreatedAt)],
      [t('document.approvedBy'), header.ApprovedByName],
      [t('document.approvedAt'), header.ApprovedAt && formatDateTime(header.ApprovedAt)],
      [t('document.remarks'), header.Remarks],
    ],
    totals: toTotalRows(totalRows(t, savedTotals(header), header.VatMode)),
    settingsKey: 'purchase-return-lines',
    rowKey: 'PurchaseReturnDetailsId',
    columns: columnsOf(header),
    lines: Items,
    history: History,
  });

  return (
    <DocumentDetailsPage<PurchaseReturnLineDto>
      loading={isLoading}
      error={error?.message}
      missingTitle={t('purchaseReturn.notFound')}
      backTo={backTo}
      document={data && detailsOf(data)}
    />
  );
}
