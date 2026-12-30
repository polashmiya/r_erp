import { Select, Spin, type SelectProps } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { withCurrent, type LookupItem } from '@/kits/lookups';
import { useDebouncedValue } from '@/shared/hooks';
import { useLedgers } from '../api';

export function LedgerSelect({
  saved,
  value,
  onChange,
  ...props
}: Omit<SelectProps<number, LookupItem>, 'onChange'> & {
  saved?: LookupItem;
  onChange?: (value?: number) => void;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState(saved);
  const ledgers = useLedgers(useDebouncedValue(search.trim()));
  const current = picked?.value === value ? picked : saved;

  return (
    <Select<number, LookupItem>
      allowClear
      placeholder={t('lookup.select')}
      {...props}
      value={value}
      showSearch
      filterOption={false}
      onSearch={setSearch}
      options={search ? ledgers.data : withCurrent(ledgers.data, current)}
      labelRender={({ label }) => label ?? current?.label}
      loading={ledgers.isFetching}
      notFoundContent={
        ledgers.isFetching ? <Spin size="small" /> : ledgers.error?.message || t('field.noMatches')
      }
      onChange={(next, option) => {
        setPicked(option as LookupItem | undefined);
        onChange?.(next);
      }}
    />
  );
}
