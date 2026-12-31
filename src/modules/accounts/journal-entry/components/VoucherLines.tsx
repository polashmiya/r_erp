import { App, type RefSelectProps } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ITEM_SEARCH_KEY, LineAdder, LineTable, SearchBox, useLines } from '@/kits/documents';
import { useHotkey } from '@/shared/hooks';
import { AppSelect, Field, usePhoneForm } from '@/shared/ui';
import { useHeadCategories, useHeadSearch } from '../api';
import { VOUCHER } from '../constants';
import { isAdded, newLine } from '../lines';
import type { JournalOptionDto, VoucherLine, VoucherType } from '../types';
import { useVoucherLayout } from './useVoucherLayout';

const NO_LINES: VoucherLine[] = [];

export function VoucherLines({
  value: lines = NO_LINES,
  onChange,
  type,
  needsAccount,
  excludedId,
  branchId,
  date,
}: {
  value?: VoucherLine[];
  onChange?: (lines: VoucherLine[]) => void;
  type: VoucherType;
  needsAccount: boolean;
  excludedId?: number;
  branchId?: number;
  date?: string;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const phoneForm = usePhoneForm();
  const search = useRef<RefSelectProps>(null);
  const [categoryId, setCategoryId] = useState<number>();
  const categories = useHeadCategories();
  const optionsFor = useHeadSearch(type, categoryId, excludedId);
  const layout = useVoucherLayout({ type, lines, branchId, date });
  const { table, add } = useLines({ layout, lines, onChange, qtyKey: 'Amount', append: true });
  const focusSearch = () => search.current?.focus();

  useHotkey(ITEM_SEARCH_KEY, focusSearch, { allowInInputs: true });

  const pick = (head: JournalOptionDto) => {
    if (isAdded(lines, head.Value))
      void message.info(t('document.alreadyAdded', { name: head.Label }));
    else add([newLine(type, head, lines)]);
  };

  const waiting = needsAccount && t('journal.accountFirst');
  const heads = {
    placeholder: waiting || t('journal.headPlaceholder'),
    optionsFor,
    idOf: (head: JournalOptionDto) => head.Value,
    nameOf: (head: JournalOptionDto) => head.Label,
    detailOf: (head: JournalOptionDto) => head.Code ?? '',
    tagOf: (head: JournalOptionDto) => isAdded(lines, head.Value) && t('document.added'),
  };
  const category = type === VOUCHER.journal && (
    <AppSelect
      className="erp-w-full"
      aria-label={t('journal.category')}
      placeholder={t('journal.allCategories')}
      allowClear
      showSearch
      optionFilterProp="label"
      loading={categories.isFetching}
      options={categories.data}
      value={categoryId}
      onChange={setCategoryId}
    />
  );

  return (
    <div className="erp-stack">
      {phoneForm ? (
        <LineAdder<JournalOptionDto, VoucherLine>
          label={t('journal.addLine')}
          waiting={waiting}
          layout={layout}
          search={{
            ...heads,
            isBlocked: (head) => isAdded(lines, head.Value),
            toLine: (head) => newLine(type, head, lines),
          }}
          filters={
            category && (
              <Field wide label={t('journal.category')}>
                {category}
              </Field>
            )
          }
          onReset={() => setCategoryId(undefined)}
          onAdd={(line) => add([line])}
        />
      ) : (
        <div className="erp-lines__tools">
          <SearchBox<JournalOptionDto>
            {...heads}
            ref={search}
            label={t('journal.headSearch')}
            disabled={needsAccount}
            onPick={pick}
          />
          {category}
        </div>
      )}
      <LineTable {...table} empty={false} onEnter={focusSearch} />
    </div>
  );
}
