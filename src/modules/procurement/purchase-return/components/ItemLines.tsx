import type { RefSelectProps } from 'antd';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ItemEntry, LineTable, useLines, type VatMode } from '@/kits/documents';
import { toItemLine } from '../request';
import type { ItemLine, ReturnItemDto } from '../types';
import { useItemLayout } from './useItemLayout';
import { useReturnItems } from './useReturnItems';

const NO_LINES: ItemLine[] = [];

export function ItemLines({
  value: lines = NO_LINES,
  onChange,
  supplierId,
  warehouseId,
  returnDate,
  vatMode,
}: {
  value?: ItemLine[];
  onChange?: (lines: ItemLine[]) => void;
  supplierId?: number;
  warehouseId?: number;
  returnDate: string | null;
  vatMode: VatMode;
}) {
  const { t } = useTranslation();
  const search = useRef<RefSelectProps>(null);
  const source = useReturnItems(supplierId, returnDate);
  const layout = useItemLayout(vatMode);
  const { table, add } = useLines({ layout, lines, onChange, qtyKey: 'Qty' });

  return (
    <div className="erp-stack">
      <ItemEntry<ReturnItemDto, ItemLine>
        ref={search}
        source={source}
        warehouseId={supplierId && warehouseId}
        waitingText={t('purchaseReturn.supplierFirst')}
        isAdded={(item) => lines.some((line) => line.ItemId === item.ItemId)}
        onAdd={(picks) =>
          add(
            picks.map(({ item, qty }) => {
              const line = toItemLine(item);
              return qty ? { ...line, Qty: qty } : line;
            }),
          )
        }
        maker={{ layout, toLine: toItemLine, onAdd: (line) => add([line]) }}
      />
      <LineTable {...table} onEnter={() => search.current?.focus()} />
    </div>
  );
}
