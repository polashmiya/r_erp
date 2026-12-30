import type { TFunction } from 'i18next';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { kindOf, type StockChangeKind } from './constants';
import type { ItemDisposeHeaderDto, ItemDisposeRowDto } from './types';

export interface ChangeSums {
  items: number;
  systemStock?: number;
  physicalStock?: number;
  qty: number;
  cost: number;
  sales: number;
}

const withPlus = (value: number, text: string) => (value > 0 ? text.replace(/\d/, '+$&') : text);

const signed = {
  qty: (value: number) => withPlus(value, formatQuantity(value)),
  money: (value: number, options?: { symbol: boolean }) =>
    withPlus(value, formatMoney(value, options)),
};

export const formatsOf = (kind: StockChangeKind): typeof signed =>
  kind === 'stockAdjustment' ? signed : { qty: formatQuantity, money: formatMoney };

export const amountsOf = (kind: StockChangeKind, row: ItemDisposeRowDto) =>
  kind === 'stockAdjustment'
    ? { qty: row.TotalUpDownQty, cost: row.TotalUpDownCost, sales: row.TotalUpDownSales }
    : { qty: row.TotalQty, cost: row.TotalCost, sales: row.TotalSales };

export function savedSums(header: ItemDisposeHeaderDto): ChangeSums {
  const kind = kindOf(header.AdjustmentTypeId);
  return {
    items: header.TotalItems,
    ...(kind === 'stockAdjustment' && {
      systemStock: header.TotalSystemStock,
      physicalStock: header.TotalPhysicalStock,
    }),
    ...amountsOf(kind, header),
  };
}

export function totalRows(
  t: TFunction,
  kind: StockChangeKind,
  { items, systemStock, physicalStock, qty, sales, cost }: ChangeSums,
): [label: string, value: string][] {
  const format = formatsOf(kind);
  return [
    [t('document.sectionItems'), formatQuantity(items)],
    ...(systemStock === undefined
      ? []
      : ([
          [t('stockChange.systemStock'), formatQuantity(systemStock)],
          [t('stockChange.physicalStock'), formatQuantity(physicalStock)],
        ] as [string, string][])),
    [t(`${kind}.qty`), format.qty(qty)],
    [t(`${kind}.sales`), format.money(sales)],
    [t(`${kind}.cost`), format.money(cost)],
  ];
}
