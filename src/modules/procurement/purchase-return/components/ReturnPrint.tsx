import { useTranslation } from 'react-i18next';
import {
  DocumentPrint,
  DocumentReceipt,
  type PrintColumn,
  type PrintField,
} from '@/kits/documents';
import { formatDate, formatDateTime, formatMoney, formatQuantity } from '@/shared/utils';
import { typeOf } from '../request';
import { savedTotals, totalRows } from '../totals';
import type { PurchaseReturnLineDto, ReturnSheet } from '../types';

const money = (value: number) => formatMoney(value, { symbol: false });

export function ReturnPrint({
  sheet: { details, print },
  receipt,
  onDone,
}: {
  sheet: ReturnSheet;
  receipt: boolean;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const { Header: header, Items: items } = details;
  const nameOf = (line: PurchaseReturnLineDto) =>
    line.IsFree ? `${line.ItemName} (${t('purchaseReturn.free')})` : line.ItemName;

  const paper = {
    code: header.PurchaseReturnCode,
    title: t('purchaseReturn.printTitle', { code: header.PurchaseReturnCode }),
    place: [header.BranchName, print.branchAddress],
    sums: totalRows(t, savedTotals(header), header.VatMode),
    onDone,
  };
  const info: PrintField[] = [
    [t('document.supplier'), header.SupplierName],
    [t('document.date'), formatDate(header.TransactionDate)],
    [t('document.supplierCode'), print.supplierCode],
    [t('document.challan'), header.ChallanNo],
    [t('document.mobile'), print.supplierMobile],
    [t('purchaseReturn.type'), t(`purchaseReturn.type_${typeOf(header)}`)],
    [t('document.address'), print.address],
    [t('purchaseReturn.grn'), print.originalGrnNo],
    [t('document.warehouse'), `${header.BranchName} · ${header.WarehouseName}`],
    [t('purchaseReturn.reason'), header.ReturnReason],
    [t('document.createdBy'), header.CreatedByName],
    [t('master.colStatus'), t(`document.status_${header.Status}`)],
  ];

  if (receipt)
    return (
      <DocumentReceipt
        {...paper}
        info={[
          [t('document.date'), formatDateTime(header.CreatedAt)],
          [t('document.supplier'), header.SupplierName],
          [t('document.mobile'), print.supplierMobile],
          [t('document.warehouse'), header.WarehouseName],
          [t('purchaseReturn.grn'), print.originalGrnNo],
        ]}
        lines={items.map((line) => ({
          key: line.PurchaseReturnDetailsId,
          name: nameOf(line),
          detail: `${formatQuantity(line.Qty)} ${line.UomName ?? ''} × ${money(line.CostPrice)}`,
          amount: money(line.NetCost),
        }))}
      />
    );

  const number = (
    key: string,
    title: string,
    valueOf: (line: PurchaseReturnLineDto) => number,
  ): PrintColumn<PurchaseReturnLineDto> => ({
    key,
    title: t(title),
    isNumber: true,
    render: (line) => money(valueOf(line)),
  });

  return (
    <DocumentPrint
      {...paper}
      info={info}
      columns={[
        {
          key: 'code',
          title: t('document.itemCode'),
          render: (line) => line.ItemCode || line.Barcode,
        },
        { key: 'item', title: t('document.item'), render: nameOf },
        ...(items.some((line) => line.GrnCode)
          ? [
              {
                key: 'grn',
                title: t('purchaseReturn.grn'),
                render: (line: PurchaseReturnLineDto) => line.GrnCode,
              },
            ]
          : []),
        number('cost', 'document.cost', (line) => line.CostPrice),
        number('discount', 'document.discount', (line) => line.DiscountAmount),
        ...(header.VatMode ? [number('vat', 'document.vat', (line) => line.VatAmount)] : []),
        number('other', 'document.otherCost', (line) => line.OtherCostAmount),
        {
          key: 'qty',
          title: t('document.qty'),
          isNumber: true,
          render: (line) => formatQuantity(line.Qty),
          total: formatQuantity(header.TotalQuantity + header.TotalFreeQuantity),
        },
        {
          ...number('net', 'table.total', (line) => line.NetCost),
          total: money(header.TotalNetCost),
        },
      ]}
      lines={items}
      amount={header.TotalNetCost}
      remarks={header.Remarks}
    />
  );
}
