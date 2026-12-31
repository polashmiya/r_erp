import { Alert, type RefSelectProps } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ItemEntry,
  ItemFinder,
  LineTable,
  useLines,
  type ItemPick,
  type ItemSource,
} from '@/kits/documents';
import { useDisclosure, useIsPhone } from '@/shared/hooks';
import { ActionButton, AppIcon, type ActionItem } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import type { useStockLines } from '../api';
import { availableOf, codeOf, countRest, isDifferent, stockKeyOf } from '../calculation';
import { STOCK_CHANGE_API, type StockChangeKind } from '../constants';
import { toStockLine } from '../request';
import type { ItemDisposeItemDto, StockLine, StockSource } from '../types';
import { CountBar } from './CountBar';
import { ImportModal } from './ImportModal';
import { useStockLayout } from './useStockLayout';
import { WarehouseStockModal } from './WarehouseStockModal';

export function StockLines({
  kind,
  onChange,
  source: stockSource,
  branchId,
  stock: { lines, isFetching, error },
}: {
  kind: StockChangeKind;
  onChange?: (lines: StockLine[]) => void;
  source: StockSource;
  branchId?: number;
  stock: ReturnType<typeof useStockLines>;
}) {
  const { t } = useTranslation();
  const phone = useIsPhone();
  const search = useRef<RefSelectProps>(null);
  const warehouseStock = useDisclosure<StockLine>();
  const importing = useDisclosure();
  const [differentIds, setDifferentIds] = useState<number[]>();
  const layout = useStockLayout(kind, isFetching, warehouseStock.onOpen);
  const { table, focusOn, update, add } = useLines({
    layout,
    lines,
    onChange,
    qtyKey: 'Qty',
  });

  const isCount = kind === 'stockAdjustment';
  const { warehouseId, ...params } = stockSource;
  const source: ItemSource<ItemDisposeItemDto> = {
    url: STOCK_CHANGE_API.items,
    params,
    noQty: isCount,
    detailOf: (item) =>
      t('stockChange.itemOption', {
        code: codeOf(item),
        stock: formatQuantity(availableOf(kind, item)),
        unit: item.UomName,
        cost: formatMoney(item.AverageCostPrice),
      }),
    blockedText: (item) =>
      !isCount && availableOf(kind, item) <= 0
        ? t('stockChange.itemNoStock', { name: item.ItemName })
        : undefined,
  };
  const entry = {
    source,
    warehouseId,
    isAdded: (item: ItemDisposeItemDto) => lines.some((line) => line.ItemId === item.ItemId),
    onAdd: (picks: ItemPick<ItemDisposeItemDto>[]) =>
      add(picks.map(({ item, qty }) => toStockLine(kind, item, stockKeyOf(stockSource), qty))),
  };
  const importFile: ActionItem = {
    key: 'import',
    label: t('stockChange.import'),
    icon: <AppIcon name="upload" />,
    iconOnly: true,
    disabled: !warehouseId || !stockSource.asOfDate,
    onClick: () => importing.onOpen(),
  };
  const shown = differentIds ? lines.filter((line) => differentIds.includes(line.ItemId)) : lines;
  const showNext = (itemId: number) => {
    setDifferentIds(undefined);
    focusOn(itemId, true);
  };

  const content = (
    <div className="erp-stack">
      {isCount && lines.length > 0 && (
        <CountBar
          lines={lines}
          onlyDifferent={!!differentIds}
          onToggleDifferent={() =>
            setDifferentIds(
              differentIds ? undefined : lines.filter(isDifferent).map((line) => line.ItemId),
            )
          }
          onNext={showNext}
          onCountRest={() => update(countRest)}
        />
      )}
      <LineTable
        {...table}
        lines={shown}
        busy={isFetching}
        onEnter={isCount ? undefined : () => search.current?.focus()}
        onEnd={() => search.current?.focus()}
      />
    </div>
  );

  return (
    <div className="erp-stack">
      <ItemEntry<ItemDisposeItemDto, StockLine>
        {...entry}
        ref={search}
        canBrowse={!isCount}
        extra={<ActionButton action={importFile} />}
        maker={{
          layout,
          toLine: (item) => toStockLine(kind, item, stockKeyOf(stockSource)),
          onAdd: (line) => add([line]),
        }}
        tools={[importFile]}
      />
      {error && <Alert type="error" showIcon title={error.message || t('master.failed')} />}
      {isCount && !phone && warehouseId ? (
        <div className="erp-pick-split">
          <ItemFinder<ItemDisposeItemDto> {...entry} />
          {content}
        </div>
      ) : (
        content
      )}
      <ImportModal
        kind={kind}
        open={importing.open}
        source={stockSource}
        lines={lines}
        onImport={(next) => onChange?.(next)}
        onClose={importing.onClose}
      />
      <WarehouseStockModal
        open={warehouseStock.open}
        line={warehouseStock.data}
        branchId={branchId}
        onClose={warehouseStock.onClose}
      />
    </div>
  );
}
