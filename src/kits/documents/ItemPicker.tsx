import { Button, Tooltip, type RefSelectProps } from 'antd';
import { useState, type ReactNode, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { useDisclosure, useHotkey } from '@/shared/hooks';
import { AppIcon } from '@/shared/ui';
import { ITEM_SEARCH_KEY } from './constants';
import { ItemClassFilter } from './ItemClassFilter';
import { ItemSearch, type ItemSearchProps } from './ItemSearch';
import type { ItemClasses, SearchedItem } from './types';

export interface ItemPickerProps<Item extends SearchedItem> extends Omit<
  ItemSearchProps<Item>,
  'ref' | 'label' | 'classes'
> {
  ref: RefObject<RefSelectProps | null>;
  extra?: ReactNode;
}

export function ItemPicker<Item extends SearchedItem>({
  ref,
  extra,
  ...props
}: ItemPickerProps<Item>) {
  const { t } = useTranslation();
  const filter = useDisclosure();
  const [classes, setClasses] = useState<ItemClasses>({});

  useHotkey(ITEM_SEARCH_KEY, () => ref.current?.focus(), { allowInInputs: true });

  return (
    <>
      <div className="erp-lines__tools">
        <ItemSearch {...props} ref={ref} label={t('document.itemSearch')} classes={classes} />
        <Tooltip title={t('document.filterItems')}>
          <Button
            icon={<AppIcon name="filter" />}
            aria-label={t('document.filterItems')}
            aria-expanded={filter.open}
            onClick={filter.toggle}
          />
        </Tooltip>
        {extra}
      </div>
      {filter.open && <ItemClassFilter value={classes} onChange={setClasses} />}
    </>
  );
}
