import { App, Checkbox, type RefSelectProps } from 'antd';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ItemPicker, type VatMode } from '@/kits/documents';
import { useDisclosure } from '@/shared/hooks';
import { ActionGroup, AppIcon } from '@/shared/ui';
import { applyToLines, type BatchChange } from '../calculation';
import { toLine } from '../request';
import type { PurchaseItemDto, ReceiveLine } from '../types';
import { BatchModal } from './BatchModal';
import { FreeItemsModal } from './FreeItemsModal';
import { ItemHistoryModal } from './ItemHistoryModal';
import { LineRow } from './LineRow';
import { useReceiveItems } from './useReceiveItems';

const NO_LINES: ReceiveLine[] = [];

export function ReceiveLines({
  value: lines = NO_LINES,
  onChange,
  vatMode,
  warehouseId,
}: {
  value?: ReceiveLine[];
  onChange?: (lines: ReceiveLine[]) => void;
  vatMode: VatMode;
  warehouseId?: number;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const search = useRef<RefSelectProps>(null);
  const free = useDisclosure<number>();
  const history = useDisclosure<number>();
  const batch = useDisclosure();
  const [checked, setChecked] = useState<number[]>([]);
  const [focus, setFocus] = useState({ itemId: 0, request: 0 });
  const latest = useRef({ lines, onChange });
  latest.current = { lines, onChange };

  const update = useCallback(
    (next: (lines: ReceiveLine[]) => ReceiveLine[]) =>
      latest.current.onChange?.(next(latest.current.lines)),
    [],
  );
  const changeLine = useCallback(
    (itemId: number, patch: Partial<ReceiveLine>) =>
      update((all) => all.map((line) => (line.ItemId === itemId ? { ...line, ...patch } : line))),
    [update],
  );
  const removeLines = useCallback(
    (...itemIds: number[]) => {
      update((all) => all.filter((line) => !itemIds.includes(line.ItemId)));
      setChecked((ids) => ids.filter((id) => !itemIds.includes(id)));
    },
    [update],
  );
  const checkLine = useCallback(
    (itemId: number, on: boolean) =>
      setChecked((ids) => (on ? [...ids, itemId] : ids.filter((id) => id !== itemId))),
    [],
  );
  const focusSearch = useCallback(() => search.current?.focus(), []);

  const isAdded = (itemId: number) => lines.some((line) => line.ItemId === itemId);
  const source = useReceiveItems(isAdded);
  const lineOf = (itemId?: number) => lines.find((line) => line.ItemId === itemId);

  const addItem = (item: PurchaseItemDto) => {
    if (isAdded(item.ItemId))
      void message.info(t('document.alreadyAdded', { name: item.ItemName }));
    else update((all) => [toLine(item, vatMode), ...all]);
    setFocus(({ request }) => ({ itemId: item.ItemId, request: request + 1 }));
  };

  const target = checked.length ? checked : lines.map((line) => line.ItemId);
  const applyBatch = (change: BatchChange) => {
    update((all) => applyToLines(all, target, change));
    void message.success(t('purchaseReceive.batchDone', { count: target.length }));
  };

  return (
    <div className="erp-stack">
      <ItemPicker {...source} ref={search} warehouseId={warehouseId} onPick={addItem} />

      {lines.length > 0 && (
        <>
          <div className="erp-lines__bar">
            <span className="erp-cell-sub">
              {checked.length
                ? t('table.selected', { count: checked.length })
                : t('document.itemCount', { count: lines.length })}
            </span>
            <ActionGroup
              size="small"
              actions={[
                {
                  key: 'batch',
                  label: t('purchaseReceive.batchTitle'),
                  icon: <AppIcon name="percent" />,
                  onClick: () => batch.onOpen(),
                },
                {
                  key: 'remove',
                  label: t('purchaseReceive.removeSelected'),
                  icon: <AppIcon name="delete" />,
                  danger: true,
                  hidden: !checked.length,
                  onClick: () => removeLines(...checked),
                },
              ]}
            />
          </div>
          <div className="erp-subtable erp-lines">
            <table>
              <thead>
                <tr>
                  <th>
                    <Checkbox
                      aria-label={t('purchaseReceive.selectAll')}
                      checked={checked.length === lines.length}
                      indeterminate={checked.length > 0 && checked.length < lines.length}
                      onChange={(event) =>
                        setChecked(event.target.checked ? lines.map((line) => line.ItemId) : [])
                      }
                    >
                      {t('table.sl')}
                    </Checkbox>
                  </th>
                  <th>{t('document.item')}</th>
                  <th>{t('document.qty')}</th>
                  <th>{t('document.cost')}</th>
                  <th>{t('document.discount')}</th>
                  {vatMode > 0 && <th>{t('document.vat')}</th>}
                  <th>{t('document.otherCost')}</th>
                  <th>{t('document.salePrice')}</th>
                  <th className="erp-lines__num">{t('purchaseReceive.margin')}</th>
                  <th className="erp-lines__num">{t('purchaseReceive.netPayable')}</th>
                  <th aria-label={t('table.actions')} />
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => (
                  <LineRow
                    key={line.ItemId}
                    line={line}
                    serial={index + 1}
                    vatMode={vatMode}
                    checked={checked.includes(line.ItemId)}
                    focusRequest={focus.itemId === line.ItemId ? focus.request : 0}
                    onChange={changeLine}
                    onCheck={checkLine}
                    onFree={free.onOpen}
                    onHistory={history.onOpen}
                    onRemove={removeLines}
                    onNext={focusSearch}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <FreeItemsModal
        open={free.open}
        line={lineOf(free.data)}
        warehouseId={warehouseId}
        onChange={(FreeItems) => free.data && changeLine(free.data, { FreeItems })}
        onClose={free.onClose}
      />
      <ItemHistoryModal open={history.open} line={lineOf(history.data)} onClose={history.onClose} />
      <BatchModal
        open={batch.open}
        count={target.length}
        vatMode={vatMode}
        onApply={applyBatch}
        onClose={batch.onClose}
      />
    </div>
  );
}
