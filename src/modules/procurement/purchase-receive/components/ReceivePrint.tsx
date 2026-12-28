import { useTranslation } from 'react-i18next';
import { useLanguageStore } from '@/shared/i18n';
import { useBu } from '@/shared/session';
import { PrintSheet } from '@/shared/ui';
import {
  amountInWords,
  formatDate,
  formatMoney,
  formatPercent,
  formatQuantity,
} from '@/shared/utils';
import { calculateLine } from '../calculation';
import { toReceiveForm } from '../request';
import type { ReceiveSheet } from '../types';

const money = (value: number) => formatMoney(value, { symbol: false });

export function ReceivePrint({ sheet, onDone }: { sheet: ReceiveSheet; onDone: () => void }) {
  const { t } = useTranslation();
  const language = useLanguageStore((state) => state.language);
  const bu = useBu();
  const header = sheet.details.Header;
  const lines = toReceiveForm(sheet.details).Items;
  const vat = header.VatMode > 0;

  const info: [label: string, value: string | null][] = [
    [t('purchaseReceive.supplier'), header.SupplierName],
    [t('purchaseReceive.colDate'), formatDate(header.TransactionDate)],
    [t('purchaseReceive.address'), sheet.supplierAddress],
    [t('purchaseReceive.challan'), header.ChallanNo],
    [t('purchaseReceive.warehouse'), `${header.BranchName} · ${header.WarehouseName}`],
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
    [t('purchaseReceive.createdBy'), header.CreatedByName],
  ];

  const sums: [label: string, value: number][] = [
    [t('purchaseReceive.gross'), header.TotalGrossCost],
    [t('purchaseReceive.discount'), header.TotalDiscount],
    ...(vat
      ? [
          [
            t(header.VatMode === 1 ? 'purchaseReceive.vatIncluded' : 'purchaseReceive.vatAdded'),
            header.TotalVAT,
          ] as [string, number],
        ]
      : []),
    [t('purchaseReceive.otherCost'), header.TotalOtherCost],
    [t('purchaseReceive.netPayable'), header.TotalNetCost],
  ];

  return (
    <PrintSheet title={header.PurchaseReceiveCode} onDone={onDone}>
      <header>
        <h1>{bu.name}</h1>
        <p>{[header.BranchName, sheet.branchAddress].filter(Boolean).join(' · ')}</p>
        <h2>{t('purchaseReceive.printTitle', { code: header.PurchaseReceiveCode })}</h2>
      </header>
      <dl>
        {info.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
          </div>
        ))}
      </dl>
      <table>
        <thead>
          <tr>
            <th>{t('table.sl')}</th>
            <th>{t('purchaseReceive.itemCode')}</th>
            <th>{t('purchaseReceive.item')}</th>
            <th className="is-num">{t('purchaseReceive.cost')}</th>
            <th className="is-num">{t('purchaseReceive.discount')}</th>
            {vat && <th className="is-num">{t('purchaseReceive.vat')}</th>}
            <th className="is-num">{t('purchaseReceive.salePrice')}</th>
            <th className="is-num">{t('purchaseReceive.margin')}</th>
            <th className="is-num">{t('purchaseReceive.qty')}</th>
            <th className="is-num">{t('table.total')}</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            const amounts = calculateLine(line, header.VatMode);
            return (
              <tr key={line.ItemId}>
                <td>{index + 1}</td>
                <td>{line.ItemCode}</td>
                <td>
                  {line.ItemName}
                  {line.FreeItems.map((free) => (
                    <div key={free.ItemId}>
                      {t('purchaseReceive.freeLine', {
                        qty: formatQuantity(free.Qty),
                        name: `${free.ItemName} (${free.ItemCode})`,
                      })}
                    </div>
                  ))}
                </td>
                <td className="is-num">{money(line.CostPrice ?? 0)}</td>
                <td className="is-num">{money(amounts.discount)}</td>
                {vat && <td className="is-num">{money(amounts.vat)}</td>}
                <td className="is-num">{money(line.SalePrice ?? 0)}</td>
                <td className="is-num">{formatPercent(amounts.marginOnSale, 1)}</td>
                <td className="is-num">{formatQuantity(line.Qty)}</td>
                <td className="is-num">{money(amounts.net)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={vat ? 8 : 7}>{t('table.total')}</th>
            <th className="is-num">{formatQuantity(header.TotalQuantity)}</th>
            <th className="is-num">{money(header.TotalNetCost)}</th>
          </tr>
        </tfoot>
      </table>
      <section className="erp-print__end">
        <div>
          <p>
            <b>{t('purchaseReceive.inWords')}:</b> {amountInWords(header.TotalNetCost, language)}
          </p>
          {header.Remarks && (
            <p>
              <b>{t('purchaseReceive.remarks')}:</b> {header.Remarks}
            </p>
          )}
        </div>
        <dl>
          {sums.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{formatMoney(value)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <footer>
        {['preparedBy', 'checkedBy', 'authorisedBy'].map((role) => (
          <span key={role}>{t(`purchaseReceive.${role}`)}</span>
        ))}
      </footer>
    </PrintSheet>
  );
}
