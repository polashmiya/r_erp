import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Input, Spin } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppModal, EmptyState, StatusTag, TitleCell } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { PASTE_AT_ONCE, PASTE_MAX } from '../constants';
import { exactFirst, parsePaste } from '../entry-text';
import type { SearchOptions } from '../SearchBox';
import type { SearchedItem } from '../types';

export interface PastedRow<Item> {
  item: Item;
  numbers: (number | null)[];
}

export interface PasteItemsProps<Item extends SearchedItem> {
  open: boolean;
  text: string;
  hint: string;
  onText: (text: string) => void;
  optionsFor: (term: string) => SearchOptions<Item>;
  isAdded: (item: Item) => boolean;
  onAdd: (rows: PastedRow<Item>[]) => void;
  onClose: () => void;
}

const TONES = { ready: 'success', added: 'neutral', missing: 'danger' } as const;

const namesOf = (item: SearchedItem) => [item.ItemCode, item.BarCode, item.Barcode, item.ItemName];
const isNamed = (item: SearchedItem, term: string) =>
  namesOf(item).some((name) => name?.trim().toLowerCase() === term.toLowerCase());

export function PasteItems<Item extends SearchedItem>({
  open,
  text,
  hint,
  onText,
  optionsFor,
  isAdded,
  onAdd,
  onClose,
}: PasteItemsProps<Item>) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const rows = parsePaste(text).slice(0, PASTE_MAX);
  const terms = [...new Set(rows.map((row) => row.term))];

  const found = useQuery({
    queryKey: [...optionsFor('').queryKey, 'paste', terms],
    enabled: open && terms.length > 0,
    queryFn: async () => {
      const items = new Map<string, Item>();
      const find = async (term: string) => {
        const { queryKey, queryFn } = optionsFor(term);
        const [item] = exactFirst(await client.fetchQuery({ queryKey, queryFn }), term, namesOf);
        if (item && isNamed(item, term)) items.set(term, item);
      };
      for (let from = 0; from < terms.length; from += PASTE_AT_ONCE)
        await Promise.all(terms.slice(from, from + PASTE_AT_ONCE).map(find));
      return items;
    },
  });

  const seen = new Set<number>();
  const results = rows.map(({ term, numbers }) => {
    const item = found.data?.get(term);
    const state = !item
      ? ('missing' as const)
      : isAdded(item) || seen.has(item.ItemId)
        ? ('added' as const)
        : ('ready' as const);
    if (item) seen.add(item.ItemId);
    return { term, numbers, item, state };
  });
  const ready = results.filter((row) => row.state === 'ready') as (PastedRow<Item> & object)[];

  return (
    <AppModal
      open={open}
      onClose={onClose}
      size="lg"
      title={t('document.paste')}
      subtitle={hint}
      actions={[
        { key: 'cancel', label: t('common.cancel'), onClick: onClose },
        {
          key: 'add',
          label: ready.length
            ? t('document.addItems', { count: ready.length })
            : t('document.pasteNothing'),
          variant: 'primary',
          disabled: !ready.length || found.isFetching,
          onClick: () => {
            onAdd(ready.map(({ item, numbers }) => ({ item, numbers })));
            onClose();
          },
        },
      ]}
    >
      <div className="erp-paste">
        <Input.TextArea
          autoFocus
          aria-label={t('document.pasteRows')}
          placeholder={t('document.pasteRows')}
          value={text}
          onChange={(event) => onText(event.target.value)}
        />
        <Spin spinning={found.isFetching}>
          {results.length ? (
            <ul className="erp-pick" aria-label={t('document.pasteFound')}>
              {results.map(({ term, numbers, item, state }, index) => (
                <li key={index}>
                  <TitleCell
                    title={item?.ItemName ?? term}
                    subtitle={numbers
                      .map((number) => (number === null ? '—' : formatQuantity(number)))
                      .join(' · ')}
                  />
                  <StatusTag tone={TONES[state]}>{t(`document.paste_${state}`)}</StatusTag>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title={t('document.pasteFound')}
              description={
                found.error ? messageOf(found.error, t('master.failed')) : t('document.pasteHint')
              }
            />
          )}
        </Spin>
      </div>
    </AppModal>
  );
}
