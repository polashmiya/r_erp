import { Skeleton } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LineTable, useItemOptions } from '@/kits/documents';
import { NO_ITEM_CLASSES, useItemClassFilters, type ItemClassFilters } from '@/kits/lookups';
import { useStagedFilters } from '@/shared/hooks';
import {
  ActionGroup,
  AppIcon,
  EmptyState,
  FilterBar,
  usePendingText,
  type FilterDef,
} from '@/shared/ui';
import { API_DATE_FORMAT } from '@/shared/utils';
import { useGrnOptions, useReturnableLines, type ReturnSource } from '../api';
import { isReturned, lineKey, mergeLines, returnAll, withQty } from '../calculation';
import { RETURNABLE_DAYS, RETURNABLE_PAGE_SIZE, RETURNABLE_TOP } from '../constants';
import type { GrnLine } from '../types';
import { useGrnLayout } from './useGrnLayout';
import { useReturnItems } from './useReturnItems';

const NO_LINES: GrnLine[] = [];

interface GrnFilters extends ItemClassFilters {
  grnIds: string | null;
  itemId: string | null;
  fromDate: string | null;
  toDate: string | null;
}

const newFilters = (): GrnFilters => ({
  ...NO_ITEM_CLASSES,
  grnIds: null,
  itemId: null,
  fromDate: dayjs().subtract(RETURNABLE_DAYS, 'day').format(API_DATE_FORMAT),
  toDate: null,
});

export interface GrnLinesProps {
  value?: GrnLine[];
  onChange?: (lines: GrnLine[]) => void;
  source: ReturnSource;
  returnDate: string | null;
}

export function GrnLines(props: GrnLinesProps) {
  const { t } = useTranslation();
  const { supplierId, branchId, warehouseId } = props.source;
  if (!supplierId || !branchId || !warehouseId)
    return (
      <EmptyState
        title={t('purchaseReturn.chooseSourceTitle')}
        description={t('purchaseReturn.chooseSource')}
      />
    );
  return <ReturnableLines key={`${supplierId}:${warehouseId}`} {...props} />;
}

function ReturnableLines({
  value: chosen = NO_LINES,
  onChange,
  source,
  returnDate,
}: GrnLinesProps) {
  const { t } = useTranslation();
  const [initial] = useState(newFilters);
  const { state, applied } = useStagedFilters(initial);
  const items = useReturnItems(source.supplierId, returnDate);
  const layout = useGrnLayout(chosen, returnDate);

  const { grnIds, fromDate, toDate, ...others } = applied.filters;
  const found = useReturnableLines(
    source,
    { ...others, grnIds, ...(!grnIds && { fromDate, toDate }) },
    returnDate,
  );
  const lines = mergeLines(chosen, found.data ?? NO_LINES);
  const chosenCount = chosen.filter(isReturned).length;

  const filters: FilterDef<GrnFilters>[] = [
    {
      key: 'grnIds',
      label: t('purchaseReturn.grn'),
      multiple: true,
      useOptions: (term) => useGrnOptions(source, term),
    },
    ...(state.draft.grnIds
      ? []
      : [
          {
            key: 'fromDate' as const,
            toKey: 'toDate' as const,
            type: 'dateRange' as const,
            label: t('purchaseReturn.received'),
          },
        ]),
    {
      key: 'itemId',
      label: t('document.item'),
      useOptions: (term) => useItemOptions(items, source.warehouseId, term),
    },
    ...useItemClassFilters(state.draft),
  ];
  const pendingText = usePendingText(state, filters);

  return (
    <div className="erp-stack">
      <FilterBar state={state} filters={filters} loading={found.isFetching} />
      <div className="erp-lines__bar">
        <span role="status" className="erp-cell-sub">
          {pendingText ??
            t('purchaseReturn.lineCount', { count: lines.length, chosen: chosenCount })}
          {!pendingText &&
            found.data?.length === RETURNABLE_TOP &&
            ` · ${t('purchaseReturn.moreLines', { count: RETURNABLE_TOP })}`}
        </span>
        <ActionGroup
          size="small"
          actions={[
            {
              key: 'all',
              label: t('purchaseReturn.returnAll'),
              icon: <AppIcon name="check" />,
              disabled: !lines.length || found.isPlaceholderData,
              onClick: () => onChange?.(returnAll(lines)),
            },
            {
              key: 'clear',
              label: t('purchaseReturn.clearQty'),
              icon: <AppIcon name="close" />,
              hidden: !chosenCount,
              onClick: () => onChange?.([]),
            },
          ]}
        />
      </div>

      {found.isLoading && <Skeleton active />}
      {!found.isLoading && !lines.length && (
        <EmptyState
          title={t(found.isError ? 'master.loadFailed' : 'purchaseReturn.noLines')}
          description={found.error?.message || t('purchaseReturn.noLinesHint')}
        />
      )}
      <LineTable
        layout={layout}
        lines={lines}
        empty={false}
        busy={found.isPlaceholderData}
        pending={!!pendingText}
        pageSize={RETURNABLE_PAGE_SIZE}
        onChange={(id, { Qty = null }) => {
          const line = lines.find((other) => lineKey(other) === id);
          if (line) onChange?.(withQty(chosen, line, Qty));
        }}
      />
    </div>
  );
}
