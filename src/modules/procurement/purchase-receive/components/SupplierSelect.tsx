import { Select, Spin, type SelectProps } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebouncedValue } from '@/shared/hooks';
import { TitleCell } from '@/shared/ui';
import { useReceiveSuppliers } from '../api';
import type { PurchaseSupplierDto } from '../types';

export interface SupplierSelectProps extends Omit<SelectProps<number>, 'options' | 'onSearch'> {
  savedName?: string;
  onPick?: (supplier?: PurchaseSupplierDto) => void;
}

export function SupplierSelect({ savedName, onPick, onChange, ...props }: SupplierSelectProps) {
  const { t } = useTranslation();
  const [term, setTerm] = useState('');
  const [picked, setPicked] = useState<PurchaseSupplierDto>();
  const suppliers = useReceiveSuppliers(useDebouncedValue(term.trim()));

  const options = suppliers.data?.map((supplier) => ({
    value: supplier.SupplierId,
    label: supplier.SupplierName,
    detail: [supplier.SupplierCode, supplier.MobileNo].filter(Boolean).join(' · '),
    supplier,
  }));

  return (
    <Select<number, NonNullable<typeof options>[number]>
      allowClear
      placeholder={t('purchaseReceive.supplierPlaceholder')}
      {...(props as object)}
      showSearch
      filterOption={false}
      onSearch={setTerm}
      options={options}
      loading={suppliers.isFetching}
      labelRender={({ value, label }) =>
        label ?? (picked?.SupplierId === value ? picked?.SupplierName : (savedName ?? value))
      }
      optionRender={({ data }) => <TitleCell title={data.label} subtitle={data.detail} />}
      notFoundContent={
        suppliers.isFetching ? (
          <Spin size="small" />
        ) : (
          suppliers.error?.message || t('field.noMatches')
        )
      }
      onChange={(value, option) => {
        const supplier = Array.isArray(option) ? undefined : option?.supplier;
        setPicked(supplier);
        onChange?.(value);
        onPick?.(supplier);
      }}
    />
  );
}
