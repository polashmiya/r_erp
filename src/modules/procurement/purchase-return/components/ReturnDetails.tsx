import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentHistory, DocumentStatusTag } from '@/kits/documents';
import {
  AppIcon,
  DataTable,
  DescriptionList,
  DetailSection,
  DetailsPageLayout,
  SoftTag,
  TitleCell,
  type RecordHeaderProps,
  type RowAction,
} from '@/shared/ui';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatPercent,
  formatQuantity,
} from '@/shared/utils';
import { useReturn } from '../api';
import { isWithGrn, typeOf } from '../request';
import { savedTotals } from '../totals';
import type {
  PurchaseReturnDetailsDto,
  PurchaseReturnHeaderDto,
  PurchaseReturnLineDto,
} from '../types';
import { ReturnTotals } from './ReturnTotals';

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
  const navigate = useNavigate();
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

  const headerOf = (header: PurchaseReturnHeaderDto): RecordHeaderProps => ({
    icon: <AppIcon name="undo" />,
    title: header.PurchaseReturnCode,
    backTo,
    tags: <DocumentStatusTag status={header.Status} />,
    meta: [
      { key: 'supplier', icon: <AppIcon name="shop" />, label: header.SupplierName },
      { key: 'date', icon: <AppIcon name="calendar" />, label: formatDate(header.TransactionDate) },
      {
        key: 'warehouse',
        icon: <AppIcon name="warehouse" />,
        label: `${header.BranchName} · ${header.WarehouseName}`,
      },
    ],
    actions: actionsOf(header),
  });

  const sectionsOf = ({ Header: header, Items, History }: PurchaseReturnDetailsDto) => {
    const info: [label: string, value: string | null, wide?: boolean][] = [
      [t('purchaseReturn.type'), t(`purchaseReturn.type_${typeOf(header)}`)],
      [t('document.vatMode'), t(`document.vatMode_${header.VatMode}`)],
      [t('document.challan'), header.ChallanNo],
      [t('purchaseReturn.reason'), header.ReturnReason],
      [t('document.createdBy'), header.CreatedByName],
      [t('document.createdAt'), formatDateTime(header.CreatedAt)],
      [t('document.approvedBy'), header.ApprovedByName],
      [t('document.approvedAt'), formatDateTime(header.ApprovedAt)],
      [t('document.remarks'), header.Remarks, true],
    ];
    if (header.RejectReason)
      info.push([t('purchaseReturn.rejectReason'), header.RejectReason, true]);
    return [
      {
        key: 'details',
        content: (
          <DetailSection title={t('purchaseReturn.sectionDetails')}>
            <DescriptionList
              columns={4}
              items={info.map(([label, value, wide]) => ({ key: label, label, value, wide }))}
            />
          </DetailSection>
        ),
      },
      {
        key: 'items',
        content: (
          <DetailSection title={t('document.sectionItems')}>
            <DataTable<PurchaseReturnLineDto>
              settingsKey="purchase-return-lines"
              rowKey="PurchaseReturnDetailsId"
              mobileCards
              columns={columnsOf(header)}
              dataSource={Items}
            />
          </DetailSection>
        ),
      },
      {
        key: 'totals',
        content: (
          <DetailSection title={t('document.sectionTotals')}>
            <ReturnTotals totals={savedTotals(header)} vatMode={header.VatMode} />
          </DetailSection>
        ),
      },
      { key: 'history', content: <DocumentHistory events={History} /> },
    ];
  };

  return (
    <DetailsPageLayout
      loading={isLoading}
      missing={!data}
      missingTitle={error?.message || t('purchaseReturn.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(backTo, { replace: true }),
        },
      ]}
      crumbs={data && [data.Header.PurchaseReturnCode]}
      header={data && headerOf(data.Header)}
      tabs={
        data && [{ key: 'details', label: t('purchaseReturn.title'), sections: sectionsOf(data) }]
      }
    />
  );
}
