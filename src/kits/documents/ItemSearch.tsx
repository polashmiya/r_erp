import { App, Select, Spin, type RefSelectProps } from 'antd';
import { useState, type KeyboardEvent, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useDebouncedValue } from '@/shared/hooks';
import { AppIcon, SoftTag } from '@/shared/ui';
import { useItemSearch } from './api';
import type { ItemClasses, SearchedItem } from './types';

const NO_CLASSES: ItemClasses = {};

export interface ItemSearchProps<Item extends SearchedItem> {
  ref?: Ref<RefSelectProps>;
  url: string;
  params?: object;
  label: string;
  warehouseId?: number;
  waitingText?: string;
  classes?: ItemClasses;
  picked?: Item;
  detailOf: (item: Item) => string;
  tagOf?: (item: Item) => string | false | undefined;
  isBlocked?: (item: Item) => boolean;
  onPick: (item: Item) => void;
  onClear?: () => void;
}

export function ItemSearch<Item extends SearchedItem>({
  ref,
  url,
  params,
  label,
  warehouseId,
  waitingText,
  classes = NO_CLASSES,
  picked,
  detailOf,
  tagOf,
  isBlocked,
  onPick,
  onClear,
}: ItemSearchProps<Item>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const typed = term.trim();
  const search = useDebouncedValue(typed);
  const { items, find } = useItemSearch<Item>({
    url,
    params,
    search,
    warehouseId,
    classes,
    enabled: open,
  });
  const isCurrent = search === typed && !items.isFetching;

  const pick = (item: Item) => {
    setTerm('');
    setOpen(false);
    onPick(item);
  };

  const pickFirst = async () => {
    try {
      const [first] = await find(typed);
      if (first) pick(first);
      else void message.warning(t('document.itemNotFound', { term: typed }));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const onEnter = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || !typed || isCurrent) return;
    event.preventDefault();
    event.stopPropagation();
    void pickFirst();
  };

  return (
    <Select<number, { value: number; label: string; disabled?: boolean; item: Item }>
      ref={ref}
      className="erp-w-full"
      aria-label={label}
      value={picked?.ItemId ?? null}
      labelRender={() => picked?.ItemName}
      allowClear={!!picked}
      onClear={onClear}
      open={open}
      onOpenChange={setOpen}
      showSearch
      filterOption={false}
      searchValue={term}
      onSearch={setTerm}
      onInputKeyDown={onEnter}
      disabled={!warehouseId}
      prefix={<AppIcon name="search" />}
      suffix={null}
      placeholder={
        warehouseId ? t('document.itemPlaceholder') : (waitingText ?? t('document.warehouseFirst'))
      }
      options={items.data?.map((item) => ({
        value: item.ItemId,
        label: item.ItemName,
        disabled: isBlocked?.(item),
        item,
      }))}
      optionRender={({ data: { item } }) => {
        const tag = tagOf?.(item);
        return (
          <span className="erp-option">
            <span className="erp-option__row">
              {item.ItemName}
              {tag && <SoftTag>{tag}</SoftTag>}
            </span>
            <span className="erp-cell-sub">{detailOf(item)}</span>
          </span>
        );
      }}
      notFoundContent={
        items.isFetching || !isCurrent ? (
          <Spin size="small" />
        ) : (
          items.error?.message || t('field.noMatches')
        )
      }
      onSelect={(_value, option) => pick(option.item)}
    />
  );
}
