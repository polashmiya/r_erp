import { useTranslation } from 'react-i18next';
import { DocumentPrint, type PrintColumn, type PrintField } from '@/kits/documents';
import { formatDate, formatMoney, formatPercent, formatQuantity } from '@/shared/utils';
import { calculateLine } from '../calculation';
import { toReceiveForm } from '../request';
import type { ReceiveLine, ReceiveSheet } from '../types';

const money = (value: number | null) => formatMoney(value ?? 0, { symbol: false });

export function ReceivePrint({ sheet, onDone }: { sheet: ReceiveSheet; onDone: () => void }) {
  const { t } = useTranslation();
  const header = sheet.details.Header;
  const vatColumn: PrintColumn<ReceiveLine> = {
    key: 'vat',
    title: t('document.vat'),
    isNumber: true,
    render: (line) => money(calculateLine(line, header.VatMode).vat),
  };
  const vatSum: PrintField = [
    t(header.VatMode === 1 ? 'document.vatIncluded' : 'document.vatAdded'),
    formatMoney(header.TotalVAT),
  ];

  const columns: PrintColumn<ReceiveLine>[] = [
    { key: 'code', title: t('document.itemCode'), render: (line) => line.ItemCode },
    {
      key: 'item',
      title: t('document.item'),
      render: (line) => (
        <>
          {line.ItemName}
          {line.FreeItems.map((free) => (
            <div key={free.ItemId}>
              {t('purchaseReceive.freeLine', {
                qty: formatQuantity(free.Qty),
                name: `${free.ItemName} (${free.ItemCode})`,
              })}
            </div>
          ))}
        </>
      ),
    },
    {
      key: 'cost',
      title: t('document.cost'),
      isNumber: true,
      render: (line) => money(line.CostPrice),
    },
    {
      key: 'discount',
      title: t('document.discount'),
      isNumber: true,
      render: (line) => money(calculateLine(line, header.VatMode).discount),
    },
    ...(header.VatMode ? [vatColumn] : []),
    {
      key: 'sale',
      title: t('document.salePrice'),
      isNumber: true,
      render: (line) => money(line.SalePrice),
    },
    {
      key: 'margin',
      title: t('purchaseReceive.margin'),
      isNumber: true,
      render: (line) => formatPercent(calculateLine(line, header.VatMode).marginOnSale, 1),
    },
    {
      key: 'qty',
      title: t('document.qty'),
      isNumber: true,
      render: (line) => formatQuantity(line.Qty),
      total: formatQuantity(header.TotalQuantity),
    },
    {
      key: 'net',
      title: t('table.total'),
      isNumber: true,
      render: (line) => money(calculateLine(line, header.VatMode).net),
      total: money(header.TotalNetCost),
    },
  ];

  return (
    <DocumentPrint
      code={header.PurchaseReceiveCode}
      title={t('purchaseReceive.printTitle', { code: header.PurchaseReceiveCode })}
      place={[header.BranchName, sheet.branchAddress]}
      info={[
        [t('document.supplier'), header.SupplierName],
        [t('document.date'), formatDate(header.TransactionDate)],
        [t('document.address'), sheet.supplierAddress],
        [t('document.challan'), header.ChallanNo],
        [t('document.warehouse'), `${header.BranchName} · ${header.WarehouseName}`],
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
        [t('document.createdBy'), header.CreatedByName],
      ]}
      columns={columns}
      lines={toReceiveForm(sheet.details).Items}
      amount={header.TotalNetCost}
      remarks={header.Remarks}
      sums={[
        [t('document.gross'), formatMoney(header.TotalGrossCost)],
        [t('document.discount'), formatMoney(header.TotalDiscount)],
        ...(header.VatMode ? [vatSum] : []),
        [t('document.otherCost'), formatMoney(header.TotalOtherCost)],
        [t('purchaseReceive.netPayable'), formatMoney(header.TotalNetCost)],
      ]}
      onDone={onDone}
    />
  );
}
