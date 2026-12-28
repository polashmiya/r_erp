import { App, Select, Spin, type RefSelectProps } from 'antd';
import { useState, type KeyboardEvent, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useDebouncedValue } from '@/shared/hooks';
import { AppIcon, SoftTag } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { useItemSearch, type ItemClasses } from '../api';
import type { PurchaseItemDto } from '../types';

const NO_CLASSES: ItemClasses = {};

export function ItemSearch({
  ref,
  label,
  warehouseId,
  classes = NO_CLASSES,
  isAdded,
  onPick,
}: {
  ref?: Ref<RefSelectProps>;
  label: string;
  warehouseId?: number;
  classes?: ItemClasses;
  isAdded: (itemId: number) => boolean;
  onPick: (item: PurchaseItemDto) => void;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const typed = term.trim();
  const search = useDebouncedValue(typed);
  const { items, find } = useItemSearch(search, warehouseId, classes, open);
  const isCurrent = search === typed && !items.isFetching;

  const pick = (item: PurchaseItemDto) => {
    setTerm('');
    setOpen(false);
    onPick(item);
  };

  const pickFirst = async () => {
    try {
      const [first] = await find(typed);
      if (first) pick(first);
      else void message.warning(t('purchaseReceive.itemNotFound', { term: typed }));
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
    <Select<number, { value: number; label: string; item: PurchaseItemDto }>
      ref={ref}
      className="erp-w-full"
      aria-label={label}
      value={null}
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
        warehouseId ? t('purchaseReceive.itemPlaceholder') : t('purchaseReceive.warehouseFirst')
      }
      options={items.data?.map((item) => ({ value: item.ItemId, label: item.ItemName, item }))}
      optionRender={({ data: { item } }) => (
        <span className="erp-option">
          <span className="erp-option__row">
            {item.ItemName}
            {isAdded(item.ItemId) && <SoftTag>{t('purchaseReceive.added')}</SoftTag>}
          </span>
          <span className="erp-cell-sub">
            {t('purchaseReceive.itemOption', {
              code: item.ItemCode || item.BarCode,
              stock: formatQuantity(item.WarehouseStock),
              unit: item.UomName,
              cost: formatMoney(item.LastCostPrice),
              average: formatMoney(item.AverageCostPrice),
            })}
          </span>
        </span>
      )}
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
