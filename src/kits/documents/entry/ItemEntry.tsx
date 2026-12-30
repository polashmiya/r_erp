import { App, Button, type RefSelectProps } from 'antd';
import type { ReactNode, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { useDisclosure, useHotkey, useIsPhone } from '@/shared/hooks';
import { AppIcon } from '@/shared/ui';
import { ITEM_SEARCH_KEY } from '../constants';
import { ItemSearch } from '../ItemSearch';
import type { ItemPick, SearchedItem } from '../types';
import { ItemBrowser } from './ItemBrowser';
import type { ItemFinderProps } from './ItemFinder';
import { ScanSheet } from './ScanSheet';

export interface ItemEntryProps<Item extends SearchedItem> extends ItemFinderProps<Item> {
  ref: RefObject<RefSelectProps | null>;
  waitingText?: string;
  canBrowse?: boolean;
  extra?: ReactNode;
}

export function ItemEntry<Item extends SearchedItem>({
  ref,
  source,
  warehouseId,
  waitingText,
  isAdded,
  onAdd,
  canBrowse = true,
  extra,
}: ItemEntryProps<Item>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const phone = useIsPhone();
  const browser = useDisclosure();
  const scanner = useDisclosure();
  const finder = { source, warehouseId, isAdded, onAdd };

  useHotkey(ITEM_SEARCH_KEY, () => ref.current?.focus(), { allowInInputs: true });

  const pickOne = (pick: ItemPick<Item>) => {
    const blocked = source.blockedText?.(pick.item);
    if (blocked) void message.warning(blocked);
    else onAdd([pick]);
  };

  const button = (name: 'task' | 'scan', key: string, onClick: () => void) => (
    <Button
      icon={<AppIcon name={name} />}
      disabled={!warehouseId}
      block={phone}
      size={phone ? 'large' : undefined}
      onClick={onClick}
    >
      {t(key)}
    </Button>
  );

  return (
    <>
      <div className="erp-lines__tools">
        {phone ? (
          button('scan', 'document.scan', () => scanner.onOpen())
        ) : (
          <ItemSearch<Item>
            ref={ref}
            source={source}
            label={t('document.itemSearch')}
            warehouseId={warehouseId}
            waitingText={waitingText}
            tagOf={(item) => isAdded(item) && t('document.added')}
            takesQty
            onPick={(item, qty) => pickOne({ item, qty })}
          />
        )}
        {(canBrowse || phone) && button('task', 'document.browse', () => browser.onOpen())}
        {extra}
      </div>
      {phone && !warehouseId && (
        <span className="erp-cell-sub">{waitingText ?? t('document.warehouseFirst')}</span>
      )}
      <ItemBrowser<Item> {...finder} open={browser.open} onClose={browser.onClose} />
      <ScanSheet<Item> {...finder} open={scanner.open} onClose={scanner.onClose} />
    </>
  );
}
