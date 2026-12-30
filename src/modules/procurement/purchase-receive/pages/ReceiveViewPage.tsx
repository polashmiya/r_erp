import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { DocumentDetailsPage, toTotalRows, type DocumentDetails } from '@/kits/documents';
import { AppIcon, TitleCell } from '@/shared/ui';
import { formatDateTime, formatMoney, formatPercent, formatQuantity } from '@/shared/utils';
import { useReceive } from '../api';
import { useReceiveActions } from '../components/useReceiveActions';
import { PURCHASE_RECEIVE_LOCATION } from '../constants';
import { savedSums, totalRows } from '../totals';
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
      title: t('document.item'),
      render: (_value, line) => (
        <TitleCell
          title={line.ItemName}
          subtitle={[line.ItemCode || line.Barcode, line.UomName].filter(Boolean).join(' · ')}
        />
      ),
    },
    {
      key: 'qty',
      title: t('document.qty'),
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
      title: t('document.cost'),
      align: 'end',
      render: (_value, line) => formatMoney(line.CostPrice),
    },
    {
      key: 'discount',
      title: t('document.discount'),
      align: 'end',
      render: (_value, line) =>
        amountText(line.DiscountAmount, line.DiscountType, line.DiscountValue),
    },
    ...(header.VatMode
      ? [
          {
            key: 'vat',
            title: t('document.vat'),
            align: 'end' as const,
            render: (_value: unknown, line: PurchaseReceiveLineDto) =>
              amountText(line.VatAmount, line.VatType, line.VatValue),
          },
        ]
      : []),
    {
      key: 'other',
      title: t('document.otherCost'),
      align: 'end',
      render: (_value, line) =>
        amountText(line.OtherCostAmount, line.OtherCostType, line.OtherCostValue),
    },
    {
      key: 'sale',
      title: t('document.salePrice'),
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

  const detailsOf = ({
    Header: header,
    Items,
  }: PurchaseReceiveDetailsDto): DocumentDetails<PurchaseReceiveLineDto> => {
    const { TotalNetCost: net, TotalPaidAmount: paid, TotalPendingAmount: due } = header;
    const paymentDays =
      header.PaymentDays && t('purchaseReceive.days', { count: header.PaymentDays });
    return {
      icon: <AppIcon name="truck" />,
      code: header.PurchaseReceiveCode,
      status: header.Status,
      about: { icon: <AppIcon name="shop" />, label: header.SupplierName },
      date: header.TransactionDate,
      place: `${header.BranchName} · ${header.WarehouseName}`,
      actions: actionsOf(header),
      money: toTotalRows([
        [t('document.qty'), formatQuantity(header.TotalQuantity)],
        [t('purchaseReceive.netPayable'), formatMoney(net)],
      ]),
      progress:
        header.Status === 'Received'
          ? {
              percent: net > 0 ? (paid / net) * 100 : 0,
              done: `${t('purchaseReceive.paid')} ${formatMoney(paid)}`,
              left: `${t('purchaseReceive.pending')} ${formatMoney(due)}`,
            }
          : undefined,
      info: [
        [t('document.challan'), header.ChallanNo],
        [t('purchaseReceive.supplierInvoice'), header.SupplierInvoiceNo],
        [
          t('purchaseReceive.paymentType'),
          [header.PaymentTypeName, paymentDays].filter(Boolean).join(' · '),
        ],
        [t('document.vatMode'), t(`document.vatMode_${header.VatMode}`)],
        [t('document.createdBy'), header.CreatedByName],
        [t('document.createdAt'), formatDateTime(header.CreatedAt)],
        [t('purchaseReceive.receivedBy'), header.ApprovedByName],
        [t('purchaseReceive.receivedAt'), header.ApprovedAt && formatDateTime(header.ApprovedAt)],
        [t('document.remarks'), header.Remarks],
      ],
      totals: toTotalRows(totalRows(t, savedSums(header), header.VatMode)),
      settingsKey: 'purchase-receive-lines',
      rowKey: 'PurchaseReceiveDetailsId',
      columns: columnsOf(header),
      lines: Items,
    };
  };

  return (
    <>
      <DocumentDetailsPage<PurchaseReceiveLineDto>
        loading={receive.isLoading}
        error={receive.error?.message}
        missingTitle={t('purchaseReceive.notFound')}
        backTo={PURCHASE_RECEIVE_LOCATION}
        document={receive.data && detailsOf(receive.data)}
      />
      {printSheet}
    </>
  );
}
