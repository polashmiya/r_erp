import { App, type RefSelectProps } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ItemPicker, type VatMode } from '@/kits/documents';
import { toItemLine } from '../request';
import type { ItemLine, ReturnItemDto } from '../types';
import { ItemLineRow } from './ItemLineRow';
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
  const { message } = App.useApp();
  const search = useRef<RefSelectProps>(null);
  const [newest, setNewest] = useState<number>();
  const items = useReturnItems(supplierId, returnDate);
  const isAdded = (item: ReturnItemDto) => lines.some((line) => line.ItemId === item.ItemId);

  const addItem = (item: ReturnItemDto) => {
    if (isAdded(item)) {
      void message.info(t('document.alreadyAdded', { name: item.ItemName }));
      return;
    }
    if (item.WarehouseStock <= 0) {
      void message.warning(t('purchaseReturn.itemNoStock', { name: item.ItemName }));
      return;
    }
    onChange?.([toItemLine(item), ...lines]);
    setNewest(item.ItemId);
  };

  return (
    <div className="erp-stack">
      <ItemPicker<ReturnItemDto>
        {...items}
        ref={search}
        warehouseId={supplierId && warehouseId}
        waitingText={t('purchaseReturn.supplierFirst')}
        tagOf={(item) => isAdded(item) && t('document.added')}
        isBlocked={(item) => item.WarehouseStock <= 0}
        onPick={addItem}
      />
      {lines.length > 0 && (
        <div className="erp-subtable erp-lines">
          <table>
            <thead>
              <tr>
                <th>{t('table.sl')}</th>
                <th>{t('document.item')}</th>
                <th className="erp-lines__num">{t('document.lastCost')}</th>
                <th>{t('purchaseReturn.returnQty')}</th>
                <th>{t('document.cost')}</th>
                {vatMode > 0 && <th>{t('purchaseReturn.vatPercent')}</th>}
                <th className="erp-lines__num">{t('document.salePrice')}</th>
                <th className="erp-lines__num">{t('purchaseReturn.net')}</th>
                <th aria-label={t('table.actions')} />
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <ItemLineRow
                  key={line.ItemId}
                  line={line}
                  serial={index + 1}
                  vatMode={vatMode}
                  isNewest={line.ItemId === newest}
                  onChange={(patch) =>
                    onChange?.(
                      lines.map((other) =>
                        other.ItemId === line.ItemId ? { ...other, ...patch } : other,
                      ),
                    )
                  }
                  onRemove={() => onChange?.(lines.filter((other) => other.ItemId !== line.ItemId))}
                  onNext={() => search.current?.focus()}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
