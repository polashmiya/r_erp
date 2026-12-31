import { Checkbox } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DocumentPrint, toTotalRows, useAttempt, type PrintField } from '@/kits/documents';
import {
  AppIcon,
  AppModal,
  DataTable,
  DescriptionList,
  DetailSection,
  SERIAL_COLUMN_KEY,
  SERIAL_COLUMN_WIDTH,
  TotalList,
} from '@/shared/ui';
import { formatDateTime, formatMoney, formatQuantity, saveBlob } from '@/shared/utils';
import { useFetchReceipt } from '../api';
import { billItems, billPayments, billSums, type BillItemDto } from '../bill';
import type { AnalysisRow } from '../types';

const amount = (value: unknown) => formatMoney(Number(value ?? 0), { symbol: false });

const ITEM_FIELDS = [
  ['analysis.Quantity', 'Quantity', formatQuantity],
  ['analysis.SalePrice', 'SalePrice', amount],
  ['analysis.Gross', 'GrossSale', amount],
  ['analysis.DiscountAmt', 'TotalDiscount', amount],
  ['analysis.VatAmt', 'VATAmount', amount],
  ['analysis.Net', 'NetSales', amount],
] as const;

export function BillDialog({ bill, onClose }: { bill: AnalysisRow; onClose: () => void }) {
  const { t } = useTranslation();
  const attempt = useAttempt();
  const fetchReceipt = useFetchReceipt();
  const [isDuplicate, setDuplicate] = useState(false);
  const [isPrinting, setPrinting] = useState(false);
  const items = billItems(bill);
  const sums = billSums(items);
  const code = String(bill.InvoiceNo);
  const textOf = (value: AnalysisRow[string]) => String(value ?? '').trim();

  const info: PrintField[] = [
    [t('analysis.CustomerName'), textOf(bill.Name)],
    [t('analysis.CustomerMobile'), textOf(bill.Mobile)],
    [t('analysis.TransactionDate'), formatDateTime(bill.OrderDate)],
    [t('analysis.ReceiptType'), textOf(bill.SalesType)],
    [t('analysis.CounterName'), textOf(bill.Counter)],
    [t('analysis.SalesPersonName'), textOf(bill.SalesPerson)],
    [t('analysis.EarnedPoint'), formatQuantity(Number(bill.EarnPoint ?? 0))],
    [t('analysis.RedeemPoint'), formatQuantity(Number(bill.BurnPoint ?? 0))],
  ];
  const totals: [string, string][] = [
    [t('analysis.Quantity'), formatQuantity(sums.Quantity)],
    [t('analysis.Gross'), amount(sums.GrossSale)],
    [t('analysis.ItemDiscount'), amount(-sums.ItemDiscount)],
    [t('analysis.SpecialDiscount'), amount(-sums.SpecialDiscount)],
    [t('analysis.Net'), amount(sums.NetSales)],
    [t('analysis.VatAmt'), amount(sums.VATAmount)],
    [t('analysis.NetPayable'), amount(sums.NetPayable)],
  ];
  const payments: [string, string][] = [
    ...billPayments(bill).map((paid): [string, string] => [
      paid.PaymentMethodName,
      amount(paid.CollectionAmount),
    ]),
    [t('analysis.ChangeAmount'), amount(bill.ChangeAmount)],
    [t('analysis.ReceivedAmount'), amount(bill.ReceivedAmount)],
  ];

  return (
    <>
      <AppModal
        open
        size="xl"
        title={code}
        subtitle={textOf(bill.Outlet)}
        actions={[
          { key: 'close', label: t('common.close'), variant: 'text', onClick: onClose },
          {
            key: 'receipt',
            label: t('analysis.receipt'),
            icon: <AppIcon name="download" />,
            onClick: () =>
              void attempt(async () =>
                saveBlob(`Invoice_${code}.pdf`, await fetchReceipt(code, isDuplicate)),
              ),
          },
          {
            key: 'print',
            label: t('document.print'),
            icon: <AppIcon name="print" />,
            variant: 'primary',
            onClick: () => setPrinting(true),
          },
        ]}
        onClose={onClose}
      >
        <div className="erp-stack is-loose">
          <DescriptionList
            columns={4}
            items={info.map(([label, value]) => ({ key: label, label, value }))}
          />
          <DataTable<BillItemDto>
            mobileCards
            settingsKey="analysis-bill"
            rowKey="SalesDetailsID"
            dataSource={items}
            columns={[
              {
                key: SERIAL_COLUMN_KEY,
                title: t('table.sl'),
                width: SERIAL_COLUMN_WIDTH,
                render: (_value, _item, index) => index + 1,
              },
              { key: 'barcode', title: t('analysis.Barcode'), dataIndex: 'BarCode' },
              { key: 'name', title: t('analysis.ItemName'), dataIndex: 'ItemName', isTitle: true },
              ...ITEM_FIELDS.map(([label, field, format]) => ({
                key: field,
                title: t(label),
                align: 'end' as const,
                isAmount: field === 'NetSales',
                render: (_value: unknown, item: BillItemDto) => format(item[field]),
              })),
            ]}
          />
          <TotalList rows={toTotalRows(totals)} />
          <DetailSection title={t('analysis.PaidWith')}>
            <TotalList rows={toTotalRows(payments)} />
          </DetailSection>
          <Checkbox checked={isDuplicate} onChange={({ target }) => setDuplicate(target.checked)}>
            {t('analysis.duplicate')}
          </Checkbox>
        </div>
      </AppModal>
      {isPrinting && (
        <DocumentPrint<BillItemDto>
          code={code}
          title={t(isDuplicate ? 'analysis.billDuplicate' : 'analysis.bill', { code })}
          place={[textOf(bill.Outlet)]}
          info={info}
          columns={[
            { key: 'barcode', title: t('analysis.Barcode'), render: (item) => item.BarCode },
            { key: 'name', title: t('analysis.ItemName'), render: (item) => item.ItemName },
            ...ITEM_FIELDS.map(([label, field, format]) => ({
              key: field,
              title: t(label),
              isNumber: true,
              render: (item: BillItemDto) => format(item[field]),
            })),
          ]}
          lines={items}
          amount={sums.NetPayable}
          sums={[...totals, ...payments]}
          onDone={() => setPrinting(false)}
        />
      )}
    </>
  );
}
