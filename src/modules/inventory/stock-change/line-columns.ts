import type { TFunction } from 'i18next';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { kindOf } from './constants';
import { formatsOf, savedSums } from './totals';
import type { ItemDisposeHeaderDto, ItemDisposeLineDto } from './types';

export interface LineColumn {
  key: string;
  title: string;
  valueOf: (line: ItemDisposeLineDto) => string;
  noteOf?: (line: ItemDisposeLineDto) => string | false;
  total?: string;
}

export function lineColumns(
  t: TFunction,
  header: ItemDisposeHeaderDto,
  options: { symbol: boolean },
): LineColumn[] {
  const kind = kindOf(header.AdjustmentTypeId);
  const format = formatsOf(kind);
  const sums = savedSums(header);
  const isOpen = header.Status !== 'Approved' && header.Status !== 'Rejected';

  const prices: LineColumn[] = [
    {
      key: 'averageCost',
      title: t('document.averageCost'),
      valueOf: (line) => formatMoney(line.AverageCostPrice, options),
    },
    {
      key: 'salePrice',
      title: t('document.salePrice'),
      valueOf: (line) => formatMoney(line.SalesPrice, options),
    },
  ];

  if (kind === 'stockAdjustment')
    return [
      ...prices,
      {
        key: 'systemStock',
        title: t('stockChange.systemStock'),
        valueOf: (line) => formatQuantity(line.SystemStock),
        noteOf: (line) =>
          isOpen &&
          line.CurrentStock !== line.SystemStock &&
          t('stockChange.nowIs', { qty: formatQuantity(line.CurrentStock) }),
        total: formatQuantity(sums.systemStock),
      },
      {
        key: 'physicalStock',
        title: t('stockChange.physicalStock'),
        valueOf: (line) => formatQuantity(line.PhysicalQty),
        total: formatQuantity(sums.physicalStock),
      },
      {
        key: 'qty',
        title: t(`${kind}.qty`),
        valueOf: (line) => format.qty(line.UpDownQty),
        total: format.qty(sums.qty),
      },
      {
        key: 'cost',
        title: t(`${kind}.cost`),
        valueOf: (line) => format.money(line.UpDownCost, options),
        total: format.money(sums.cost, options),
      },
      {
        key: 'sales',
        title: t(`${kind}.sales`),
        valueOf: (line) => format.money(line.UpDownSales, options),
        total: format.money(sums.sales, options),
      },
    ];

  return [
    ...prices,
    {
      key: 'stock',
      title: t('stockChange.stock'),
      valueOf: (line) => formatQuantity(line.CurrentStock),
      noteOf: (line) =>
        isOpen &&
        line.PendingQty > 0 &&
        t('stockChange.reservedIs', { qty: formatQuantity(line.PendingQty) }),
    },
    {
      key: 'qty',
      title: t(`${kind}.qty`),
      valueOf: (line) => format.qty(line.DisposeQty),
      total: format.qty(sums.qty),
    },
    {
      key: 'after',
      title: t('stockChange.stockAfter'),
      valueOf: (line) => formatQuantity(line.StockAfter),
    },
    {
      key: 'cost',
      title: t(`${kind}.cost`),
      valueOf: (line) => format.money(line.DisposeCost, options),
      total: format.money(sums.cost, options),
    },
    {
      key: 'sales',
      title: t(`${kind}.sales`),
      valueOf: (line) => format.money(line.DisposeSales, options),
      total: format.money(sums.sales, options),
    },
  ];
}
