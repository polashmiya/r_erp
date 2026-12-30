import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ItemSearch, LineTable, useLines, type LineLayout } from '@/kits/documents';
import { AppModal } from '@/shared/ui';
import type { FreeLine, PurchaseItemDto, ReceiveLine } from '../types';
import { useReceiveItems } from './useReceiveItems';

const NO_ITEMS: FreeLine[] = [];

export function FreeItemsModal({
  open,
  line,
  warehouseId,
  onChange,
  onClose,
}: {
  open: boolean;
  line?: ReceiveLine;
  warehouseId?: number;
  onChange: (items: FreeLine[]) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const items = line?.FreeItems ?? NO_ITEMS;
  const source = useReceiveItems();
  const layout = useMemo(
    (): LineLayout<FreeLine> => ({
      idOf: (free) => free.ItemId,
      nameOf: (free) => free.ItemName,
      detailOf: (free) => [free.ItemCode, free.UomName].filter(Boolean).join(' · '),
      columns: [
        {
          key: 'qty',
          label: t('document.freeQty'),
          size: 'money',
          isQty: true,
          input: (free) => ({
            value: free.Qty,
            status: free.Qty ? undefined : 'error',
            patch: (Qty) => ({ Qty }),
          }),
        },
      ],
    }),
    [t],
  );
  const { table, add } = useLines({
    layout,
    lines: items,
    onChange,
    qtyKey: 'Qty',
    append: true,
  });

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={t('purchaseReceive.freeItems')}
      subtitle={line && t('purchaseReceive.freeFor', { name: line.ItemName })}
      actions={[{ key: 'done', label: t('common.close'), onClick: onClose }]}
    >
      <div className="erp-stack">
        <ItemSearch<PurchaseItemDto>
          source={source}
          label={t('purchaseReceive.freeSearch')}
          warehouseId={warehouseId}
          tagOf={(item) => items.some((free) => free.ItemId === item.ItemId) && t('document.added')}
          takesQty
          onPick={(item, qty = 1) =>
            add([
              {
                ItemId: item.ItemId,
                ItemName: item.ItemName,
                ItemCode: item.ItemCode || item.BarCode,
                UomName: item.UomName,
                Qty: qty,
              },
            ])
          }
        />
        <LineTable {...table} empty={false} />
      </div>
    </AppModal>
  );
}
