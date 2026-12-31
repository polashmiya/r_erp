import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { LineLayout } from '@/kits/documents';
import { SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, formatMoney, formatQuantity } from '@/shared/utils';
import {
  grnAmounts,
  grnLineProblem,
  grnVatMode,
  isOtherVat,
  isReturned,
  lineKey,
  maxReturnQty,
} from '../calculation';
import type { GrnLine } from '../types';
import { problemNote } from './line-notes';

const money = (value: number) => formatMoney(value, { symbol: false });

export function useGrnLayout(chosen: GrnLine[], returnDate: string | null) {
  const { t } = useTranslation();

  return useMemo((): LineLayout<GrnLine> => {
    const vatMode = grnVatMode(chosen);
    const problemOf = (line: GrnLine) =>
      grnLineProblem(line, maxReturnQty(line, chosen), vatMode, returnDate);
    const blockOf = (line: GrnLine) => {
      if (isReturned(line)) return null;
      if (isOtherVat(line, vatMode)) return { key: 'otherVat' };
      return maxReturnQty(line, chosen) > 0 ? null : { key: 'noStock' };
    };

    return {
      idOf: lineKey,
      nameOf: (line) => `${line.ItemName} ${line.GrnCode}`,
      titleOf: (line) => (
        <span className="erp-option__row">
          {line.ItemName}
          {line.IsFree && <SoftTag>{t('purchaseReturn.free')}</SoftTag>}
        </span>
      ),
      detailOf: (line) => [line.ItemCode || line.Barcode, line.UomName].filter(Boolean).join(' · '),
      notesOf: (line) => {
        const problem = problemOf(line);
        const block = blockOf(line);
        if (problem) return [problemNote(t, problem, 'danger')];
        return block ? [problemNote(t, block, 'warning')] : [];
      },
      cardOf: (line) =>
        `${line.GrnCode} · ${t('purchaseReturn.returnableIs', { qty: formatQuantity(line.ReturnableQty) })}`,
      columns: [
        {
          key: 'grn',
          label: t('purchaseReturn.grn'),
          size: 'item',
          value: (line) => <TitleCell title={line.GrnCode} subtitle={formatDate(line.GrnDate)} />,
        },
        {
          key: 'returnable',
          label: t('purchaseReturn.returnable'),
          value: (line) => formatQuantity(line.ReturnableQty),
          note: (line) => t('purchaseReturn.ofReceived', { qty: formatQuantity(line.ReceivedQty) }),
        },
        {
          key: 'stock',
          label: t('purchaseReturn.stock'),
          value: (line) => formatQuantity(line.CurrentStock),
          note: (line) =>
            line.PendingReturnQty > 0 &&
            t('purchaseReturn.pendingIs', { qty: formatQuantity(line.PendingReturnQty) }),
        },
        {
          key: 'cost',
          label: t('document.cost'),
          value: (line) => money(line.CostPrice),
          note: (line) => t('purchaseReturn.saleIs', { price: money(line.SalePrice) }),
        },
        {
          key: 'qty',
          label: t('purchaseReturn.returnQty'),
          size: 'amount',
          isQty: true,
          input: (line) => ({
            value: line.Qty,
            disabled: !!blockOf(line),
            status: problemOf(line) ? 'error' : undefined,
            patch: (Qty) => ({ Qty }),
            unit: {
              text: t('purchaseReturn.max'),
              label: t('purchaseReturn.maxHint'),
              patch: { Qty: maxReturnQty(line, chosen) },
              isAction: true,
            },
          }),
        },
        {
          key: 'discount',
          label: t('document.discount'),
          value: (line) => money(grnAmounts(line).discount),
        },
        { key: 'vat', label: t('document.vat'), value: (line) => money(grnAmounts(line).vat) },
        {
          key: 'other',
          label: t('document.otherCost'),
          value: (line) => money(grnAmounts(line).other),
        },
        {
          key: 'net',
          label: t('purchaseReturn.net'),
          isTotal: true,
          value: (line) => money(grnAmounts(line).net),
        },
      ],
    };
  }, [t, chosen, returnDate]);
}
