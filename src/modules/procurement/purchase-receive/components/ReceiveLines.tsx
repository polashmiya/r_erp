import { App, Button, type RefSelectProps } from 'antd';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ItemEntry, LineTable, useLines, type ItemPick, type VatMode } from '@/kits/documents';
import { useDisclosure } from '@/shared/hooks';
import { ActionButton, ActionGroup, AppIcon, usePhoneForm, type ActionItem } from '@/shared/ui';
import { applyToLines, type BatchChange } from '../calculation';
import { toLine } from '../request';
import type { PurchaseItemDto, ReceiveLine } from '../types';
import { BatchModal } from './BatchModal';
import { FreeItemsModal } from './FreeItemsModal';
import { ItemHistory } from './ItemHistory';
import { useCopyLast } from './useCopyLast';
import { useReceiveItems } from './useReceiveItems';
import { useReceiveLayout } from './useReceiveLayout';

const NO_LINES: ReceiveLine[] = [];

export function ReceiveLines({
  value: lines = NO_LINES,
  onChange,
  vatMode,
  warehouseId,
  supplierId,
}: {
  value?: ReceiveLine[];
  onChange?: (lines: ReceiveLine[]) => void;
  vatMode: VatMode;
  warehouseId?: number;
  supplierId?: number;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const search = useRef<RefSelectProps>(null);
  const free = useDisclosure<number>();
  const batch = useDisclosure();
  const source = useReceiveItems(supplierId);
  const layout = useReceiveLayout(vatMode, free.onOpen);
  const { table, checked, setChecked, update, change, remove, add } = useLines({
    layout,
    lines,
    onChange,
    qtyKey: 'Qty',
  });

  const target = checked.length ? checked : lines.map((line) => line.ItemId);
  const apply = (...changes: BatchChange[]) => {
    update((all) => changes.reduce((next, item) => applyToLines(next, target, item), all));
    void message.success(t('purchaseReceive.batchDone', { count: target.length }));
  };
  const batchOf = (line: ReceiveLine, field: 'Discount' | 'Vat'): BatchChange => ({
    field,
    mode: line[`${field}Type`] === 'Percent' ? 'percent' : 'amount',
    value: line[`${field}Value`] ?? 0,
  });

  const phoneForm = usePhoneForm();
  const copyLast = useCopyLast({ supplierId, disabled: !warehouseId, onCopy: add });
  const setMany: ActionItem = {
    key: 'batch',
    label: t('purchaseReceive.batchTitle'),
    icon: <AppIcon name="percent" />,
    onClick: () => batch.onOpen(),
  };

  return (
    <div className="erp-stack">
      <ItemEntry<PurchaseItemDto, ReceiveLine>
        ref={search}
        source={source}
        warehouseId={warehouseId}
        isAdded={(item) => lines.some((line) => line.ItemId === item.ItemId)}
        onAdd={(picks: ItemPick<PurchaseItemDto>[]) =>
          add(picks.map(({ item, qty = 1 }) => ({ ...toLine(item, vatMode), Qty: qty })))
        }
        extra={<ActionButton action={copyLast} />}
        maker={{
          layout,
          toLine: (item) => toLine(item, vatMode),
          onAdd: (line) => add([line]),
        }}
        tools={[copyLast, { ...setMany, disabled: !lines.length }]}
      />
      {lines.length > 0 && !phoneForm && (
        <div className="erp-lines__bar">
          <span className="erp-cell-sub">
            {checked.length
              ? t('table.selected', { count: checked.length })
              : t('document.itemCount', { count: lines.length })}
          </span>
          <ActionGroup
            size="small"
            actions={[
              setMany,
              {
                key: 'remove',
                label: t('document.removeSelected'),
                icon: <AppIcon name="delete" />,
                danger: true,
                hidden: !checked.length,
                onClick: () => remove(checked),
              },
            ]}
          />
        </div>
      )}
      <LineTable
        {...table}
        onEnter={() => search.current?.focus()}
        checked={checked}
        onCheckedChange={setChecked}
        panel={(line) => (
          <>
            {lines.length > 1 && (
              <Button
                size="small"
                block
                onClick={() =>
                  apply(batchOf(line, 'Discount'), ...(vatMode ? [batchOf(line, 'Vat')] : []))
                }
              >
                {t(vatMode ? 'purchaseReceive.useOnAll' : 'purchaseReceive.useDiscountOnAll')}
              </Button>
            )}
            <ItemHistory
              itemId={line.ItemId}
              onUseCost={(CostPrice) => change(line.ItemId, { CostPrice })}
            />
          </>
        )}
      />

      <FreeItemsModal
        open={free.open}
        line={lines.find((line) => line.ItemId === free.data)}
        warehouseId={warehouseId}
        onChange={(FreeItems) => free.data && change(free.data, { FreeItems })}
        onClose={free.onClose}
      />
      <BatchModal
        open={batch.open}
        count={target.length}
        vatMode={vatMode}
        onApply={apply}
        onClose={batch.onClose}
      />
    </div>
  );
}
