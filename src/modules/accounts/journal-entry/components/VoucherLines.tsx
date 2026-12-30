import { App, Select, type RefSelectProps } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ITEM_SEARCH_KEY, LineTable, SearchBox, useLines } from '@/kits/documents';
import { useHotkey } from '@/shared/hooks';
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

  return (
    <div className="erp-stack">
      <div className="erp-lines__tools">
        <SearchBox<JournalOptionDto>
          ref={search}
          label={t('journal.headSearch')}
          placeholder={t(needsAccount ? 'journal.accountFirst' : 'journal.headPlaceholder')}
          disabled={needsAccount}
          optionsFor={optionsFor}
          idOf={(head) => head.Value}
          nameOf={(head) => head.Label}
          detailOf={(head) => head.Code ?? ''}
          tagOf={(head) => isAdded(lines, head.Value) && t('document.added')}
          onPick={pick}
        />
        {type === VOUCHER.journal && (
          <Select<number>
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
        )}
      </div>
      <LineTable {...table} empty={false} onEnter={focusSearch} />
    </div>
  );
}
