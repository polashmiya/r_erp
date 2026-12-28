import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import {
  AppIcon,
  DataTable,
  DescriptionList,
  DetailSection,
  DetailsPageLayout,
  TitleCell,
  type RecordHeaderProps,
} from '@/shared/ui';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatPercent,
  formatQuantity,
} from '@/shared/utils';
import { useReceive } from '../api';
import { ReceiveStatusTag } from '../components/ReceiveStatusTag';
import { ReceiveTotals } from '../components/ReceiveTotals';
import { useReceiveActions } from '../components/useReceiveActions';
import { PURCHASE_RECEIVE_LOCATION } from '../constants';
import type {
  AmountType,
  PurchaseReceiveDetailsDto,
  PurchaseReceiveHeaderDto,
  PurchaseReceiveLineDto,
} from '../types';

export function ReceiveViewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const receive = useReceive(id);
  const backToList = () => navigate(PURCHASE_RECEIVE_LOCATION, { replace: true });
  const { actionsOf, printSheet } = useReceiveActions(backToList);

  const amountText = (amount: number, type: AmountType | null, value: number) =>
    type === 'Percent' && value > 0
      ? `${formatMoney(amount)} (${formatPercent(value)})`
      : formatMoney(amount);

  const columnsOf = (
    header: PurchaseReceiveHeaderDto,
  ): TableColumnsType<PurchaseReceiveLineDto> => [
    {
      key: 'item',
      title: t('purchaseReceive.item'),
      render: (_value, line) => (
        <TitleCell
          title={line.ItemName}
          subtitle={[line.ItemCode || line.Barcode, line.UomName].filter(Boolean).join(' · ')}
        />
      ),
    },
    {
      key: 'qty',
      title: t('purchaseReceive.qty'),
      align: 'end',
      render: (_value, line) => formatQuantity(line.Qty),
    },
    {
      key: 'free',
      title: t('purchaseReceive.freeItems'),
      render: (_value, line) =>
        line.FreeItems.map((free) => (
          <div key={free.ItemId}>
            {t('purchaseReceive.freeLine', { qty: formatQuantity(free.Qty), name: free.ItemName })}
          </div>
        )),
    },
    {
      key: 'cost',
      title: t('purchaseReceive.cost'),
      align: 'end',
      render: (_value, line) => formatMoney(line.CostPrice),
    },
    {
      key: 'discount',
      title: t('purchaseReceive.discount'),
      align: 'end',
      render: (_value, line) =>
        amountText(line.DiscountAmount, line.DiscountType, line.DiscountValue),
    },
    ...(header.VatMode
      ? [
          {
            key: 'vat',
            title: t('purchaseReceive.vat'),
            align: 'end' as const,
            render: (_value: unknown, line: PurchaseReceiveLineDto) =>
              amountText(line.VatAmount, line.VatType, line.VatValue),
          },
        ]
      : []),
    {
      key: 'other',
      title: t('purchaseReceive.otherCost'),
      align: 'end',
      render: (_value, line) =>
        amountText(line.OtherCostAmount, line.OtherCostType, line.OtherCostValue),
    },
    {
      key: 'sale',
      title: t('purchaseReceive.salePrice'),
      align: 'end',
      render: (_value, line) => formatMoney(line.SalePrice),
    },
    {
      key: 'net',
      title: t('purchaseReceive.netPayable'),
      align: 'end',
      isAmount: true,
      fixed: 'right',
      render: (_value, line) => <strong>{formatMoney(line.NetCost)}</strong>,
    },
  ];

  const headerOf = (header: PurchaseReceiveHeaderDto): RecordHeaderProps => ({
    icon: <AppIcon name="truck" />,
    title: header.PurchaseReceiveCode,
    backTo: PURCHASE_RECEIVE_LOCATION,
    tags: <ReceiveStatusTag status={header.Status} />,
    meta: [
      { key: 'supplier', icon: <AppIcon name="shop" />, label: header.SupplierName },
      {
        key: 'date',
        icon: <AppIcon name="calendar" />,
        label: formatDate(header.TransactionDate),
      },
      {
        key: 'warehouse',
        icon: <AppIcon name="warehouse" />,
        label: `${header.BranchName} · ${header.WarehouseName}`,
      },
    ],
    actions: actionsOf(header),
  });

  const sectionsOf = ({ Header: header, Items }: PurchaseReceiveDetailsDto) => {
    const info: [label: string, value: string | null, wide?: boolean][] = [
      [t('purchaseReceive.challan'), header.ChallanNo],
      [t('purchaseReceive.supplierInvoice'), header.SupplierInvoiceNo],
      [
        t('purchaseReceive.paymentType'),
        [
          header.PaymentTypeName,
          header.PaymentDays && t('purchaseReceive.days', { count: header.PaymentDays }),
        ]
          .filter(Boolean)
          .join(' · '),
      ],
      [t('purchaseReceive.vatMode'), t(`purchaseReceive.vatMode_${header.VatMode}`)],
      [t('purchaseReceive.createdBy'), header.CreatedByName],
      [t('purchaseReceive.createdAt'), formatDateTime(header.CreatedAt)],
      [t('purchaseReceive.receivedBy'), header.ApprovedByName],
      [t('purchaseReceive.receivedAt'), formatDateTime(header.ApprovedAt)],
      [t('purchaseReceive.remarks'), header.Remarks, true],
    ];
    return [
      {
        key: 'details',
        content: (
          <DetailSection title={t('purchaseReceive.sectionDetails')}>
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
          <DetailSection title={t('purchaseReceive.sectionItems')}>
            <DataTable<PurchaseReceiveLineDto>
              settingsKey="purchase-receive-lines"
              rowKey="PurchaseReceiveDetailsId"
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
          <DetailSection title={t('purchaseReceive.sectionTotals')}>
            <ReceiveTotals
              vatMode={header.VatMode}
              totals={{
                qty: header.TotalQuantity,
                freeQty: header.TotalFreeQuantity,
                gross: header.TotalGrossCost,
                discount: header.TotalDiscount,
                total: header.TotalGrossCost - header.TotalDiscount,
                vat: header.TotalVAT,
                other: header.TotalOtherCost,
                net: header.TotalNetCost,
              }}
              paid={header.Status === 'Received' ? header.TotalPaidAmount : undefined}
              pending={header.Status === 'Received' ? header.TotalPendingAmount : undefined}
            />
          </DetailSection>
        ),
      },
    ];
  };

  return (
    <>
      <DetailsPageLayout
        loading={receive.isLoading}
        missing={!receive.data}
        missingTitle={receive.error?.message || t('purchaseReceive.notFound')}
        missingActions={[{ key: 'back', label: t('common.backToList'), onClick: backToList }]}
        crumbs={receive.data && [receive.data.Header.PurchaseReceiveCode]}
        header={receive.data && headerOf(receive.data.Header)}
        tabs={
          receive.data && [
            {
              key: 'details',
              label: t('purchaseReceive.title'),
              sections: sectionsOf(receive.data),
            },
          ]
        }
      />
      {printSheet}
    </>
  );
}
