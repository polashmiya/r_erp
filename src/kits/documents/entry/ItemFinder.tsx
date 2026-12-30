import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Button, Checkbox, Skeleton } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NO_ITEM_CLASSES, useItemClassFilters, type ItemClassFilters } from '@/kits/lookups';
import type { ApiError } from '@/shared/api';
import { useIsPhone, useStagedFilters } from '@/shared/hooks';
import { EmptyState, FilterBar, usePendingText, type FilterDef } from '@/shared/ui';
import { useItemSearch } from '../api';
import { ITEM_BROWSE_TOP } from '../constants';
import type { ItemPick, ItemSource, SearchedItem } from '../types';
import { ItemResults } from './ItemResults';

interface FinderFilters extends ItemClassFilters {
  supplierOnly: string | null;
}

const NO_FILTERS: FinderFilters = { ...NO_ITEM_CLASSES, supplierOnly: null };

export interface ItemFinderProps<Item extends SearchedItem> {
  source: ItemSource<Item>;
  warehouseId?: number;
  isAdded: (item: Item) => boolean;
  onAdd: (picks: ItemPick<Item>[]) => void;
}

export function ItemFinder<Item extends SearchedItem>({
  source,
  warehouseId,
  isAdded,
  onAdd,
}: ItemFinderProps<Item>) {
  const { t } = useTranslation();
  const asksQty = useIsPhone() && !source.noQty;
  const { state, applied } = useStagedFilters(NO_FILTERS);
  const [picked, setPicked] = useState<ReadonlyMap<number, ItemPick<Item>>>(new Map());
  const filters: FilterDef<FinderFilters>[] = useItemClassFilters(state.draft);
  if (source.supplierId)
    filters.unshift({ key: 'supplierOnly', label: t('document.supplierItems'), type: 'toggle' });
  const pendingText = usePendingText(state, filters);

  const { supplierOnly, ...classes } = applied.filters;
  const optionsFor = useItemSearch<Item>({
    url: source.url,
    params: supplierOnly ? { ...source.params, supplierId: source.supplierId } : source.params,
    warehouseId,
    classes,
    top: ITEM_BROWSE_TOP,
  });
  const found = useQuery<Item[], ApiError>({
    ...optionsFor(applied.search.trim()),
    placeholderData: keepPreviousData,
  });
  const items = found.data ?? [];
  const free = items.filter((item) => !source.blockedText?.(item) && !isAdded(item));
  const ticked = free.filter((item) => picked.has(item.ItemId)).length;

  const pick = (changes: ItemPick<Item>[]) =>
    setPicked((current) => {
      const next = new Map(current);
      for (const change of changes) {
        if (change.qty) next.set(change.item.ItemId, change);
        else next.delete(change.item.ItemId);
      }
      return next;
    });

  const add = () => {
    onAdd([...picked.values()].map(({ item, qty }) => (asksQty ? { item, qty } : { item })));
    setPicked(new Map());
  };

  return (
    <div className="erp-finder">
      <FilterBar
        state={state}
        filters={filters}
        search={{ label: t('document.browse'), placeholder: t('document.itemPlaceholder') }}
        loading={found.isFetching}
      />
      <div className={`erp-results${pendingText ? ' is-pending' : ''}`}>
        <Checkbox
          disabled={!free.length}
          checked={free.length > 0 && ticked === free.length}
          indeterminate={ticked > 0 && ticked < free.length}
          onChange={({ target }) =>
            pick(free.map((item) => ({ item, qty: target.checked ? 1 : undefined })))
          }
        >
          {t('document.tickAll')}
        </Checkbox>
        <span role="status" className="erp-results__text">
          {pendingText ??
            t(items.length < ITEM_BROWSE_TOP ? 'document.itemCount' : 'document.firstShown', {
              count: items.length,
            })}
        </span>
      </div>
      <div
        className={`erp-finder__list${pendingText ? ' is-pending' : ''}`}
        aria-busy={found.isFetching}
      >
        {found.isLoading && <Skeleton active />}
        {!found.isLoading && !items.length && (
          <EmptyState
            title={t(found.error ? 'master.loadFailed' : 'document.noItemsHere')}
            description={found.error?.message || t('document.noItemsHereHint')}
          />
        )}
        <ItemResults
          items={items}
          source={source}
          isAdded={isAdded}
          picked={picked}
          asksQty={asksQty}
          onPick={(item, qty) => pick([{ item, qty }])}
        />
      </div>
      <Button type="primary" block size="large" disabled={!picked.size} onClick={add}>
        {picked.size ? t('document.addItems', { count: picked.size }) : t('document.pickSome')}
      </Button>
    </div>
  );
}
