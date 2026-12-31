import { useQuery, useQueryClient, type QueryFunction, type QueryKey } from '@tanstack/react-query';
import { App, Select, Spin, type RefSelectProps } from 'antd';
import { useState, type KeyboardEvent, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import type { ApiError } from '@/shared/api';
import { useDebouncedValue } from '@/shared/hooks';
import { AppIcon, AppSelect, SoftTag, usePhoneForm } from '@/shared/ui';
import { exactFirst, parseEntry } from './entry-text';

export interface SearchOptions<Row> {
  queryKey: QueryKey;
  queryFn: QueryFunction<Row[]>;
  enabled?: boolean;
}

interface SearchOption<Row> {
  value: number;
  label: string;
  disabled?: boolean;
  row: Row;
}

export interface SearchBoxProps<Row> {
  ref?: Ref<RefSelectProps>;
  id?: string;
  label: string;
  placeholder: string;
  disabled?: boolean;
  optionsFor: (term: string) => SearchOptions<Row>;
  picked?: Row;
  idOf: (row: Row) => number;
  nameOf: (row: Row) => string;
  detailOf: (row: Row) => string;
  tagOf?: (row: Row) => string | false | undefined;
  isBlocked?: (row: Row) => boolean;
  codesOf?: (row: Row) => (string | null | undefined)[];
  takesQty?: boolean;
  onPick: (row: Row, qty?: number) => void;
  onClear?: () => void;
}

export function SearchBox<Row>({
  label,
  optionsFor,
  picked,
  idOf,
  nameOf,
  detailOf,
  tagOf,
  isBlocked,
  codesOf,
  takesQty,
  onPick,
  onClear,
  ...props
}: SearchBoxProps<Row>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const client = useQueryClient();
  const phoneForm = usePhoneForm();
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const { term: typed, qty } = takesQty ? parseEntry(term) : { term: term.trim() };
  const search = useDebouncedValue(typed);
  const { enabled = true, ...options } = optionsFor(search);
  const found = useQuery<Row[], ApiError>({ ...options, enabled: open && enabled });
  const isCurrent = search === typed && !found.isFetching;
  const rows = found.data && exactFirst(found.data, typed, codesOf);

  const pick = (row: Row) => {
    setTerm('');
    setOpen(false);
    onPick(row, qty);
  };

  const pickFirst = async () => {
    try {
      const { queryKey, queryFn } = optionsFor(typed);
      const [first] = exactFirst(await client.fetchQuery({ queryKey, queryFn }), typed, codesOf);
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

  if (phoneForm)
    return (
      <AppSelect<SearchOption<Row> & { detail: string }>
        {...props}
        aria-label={label}
        value={picked && idOf(picked)}
        labelRender={() => picked && nameOf(picked)}
        allowClear={!!onClear}
        loading={!isCurrent}
        notFoundContent={found.error?.message}
        options={(search === typed && rows ? rows : []).map((row) => ({
          value: idOf(row),
          label: nameOf(row),
          detail: [tagOf?.(row), detailOf(row)].filter(Boolean).join(' · '),
          disabled: isBlocked?.(row),
          row,
        }))}
        filterOption={false}
        onSearch={setTerm}
        onOpenChange={setOpen}
        onChange={(_value, option) => {
          if (!option) onClear?.();
          else if (!Array.isArray(option)) onPick(option.row);
        }}
      />
    );

  return (
    <Select<number, SearchOption<Row>>
      {...props}
      className="erp-w-full"
      aria-label={label}
      value={picked ? idOf(picked) : null}
      labelRender={() => picked && nameOf(picked)}
      allowClear={!!picked && !!onClear}
      onClear={onClear}
      open={open}
      onOpenChange={setOpen}
      showSearch
      filterOption={false}
      searchValue={term}
      onSearch={setTerm}
      onInputKeyDown={onEnter}
      prefix={<AppIcon name="search" />}
      suffix={null}
      options={rows?.map((row) => ({
        value: idOf(row),
        label: nameOf(row),
        disabled: isBlocked?.(row),
        row,
      }))}
      optionRender={({ data: { row } }) => {
        const tag = tagOf?.(row);
        return (
          <span className="erp-option">
            <span className="erp-option__row">
              {nameOf(row)}
              {tag && <SoftTag>{tag}</SoftTag>}
            </span>
            <span className="erp-cell-sub">{detailOf(row)}</span>
          </span>
        );
      }}
      notFoundContent={
        found.isFetching || !isCurrent ? (
          <Spin size="small" />
        ) : (
          found.error?.message || t('field.noMatches')
        )
      }
      onSelect={(_value, option) => pick(option.row)}
    />
  );
}
