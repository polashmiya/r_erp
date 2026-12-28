import { Select, Spin } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebouncedValue } from '@/shared/hooks';
import { TitleCell } from '@/shared/ui';
import { formatDate, formatQuantity } from '@/shared/utils';
import { useGrns, type ReturnSource } from '../api';

export interface PickedGrn {
  value: number;
  label: string;
}

export function GrnSelect({
  source,
  value,
  onChange,
}: {
  source: ReturnSource;
  value: PickedGrn[];
  onChange: (value: PickedGrn[]) => void;
}) {
  const { t } = useTranslation();
  const [term, setTerm] = useState('');
  const grns = useGrns(source, useDebouncedValue(term.trim()));

  return (
    <Select<PickedGrn[], PickedGrn & { detail: string }>
      mode="multiple"
      labelInValue
      allowClear
      showSearch
      filterOption={false}
      popupMatchSelectWidth={false}
      maxTagCount="responsive"
      aria-label={t('purchaseReturn.grn')}
      placeholder={t('purchaseReturn.grnPlaceholder')}
      value={value}
      searchValue={term}
      onSearch={setTerm}
      loading={grns.isFetching}
      options={grns.data?.map((grn) => ({
        value: grn.PurchaseReceiveId,
        label: grn.GrnCode,
        detail: [
          formatDate(grn.TransactionDate),
          grn.ChallanNo && t('document.challanIs', { no: grn.ChallanNo }),
          t('purchaseReturn.returnableIs', { qty: formatQuantity(grn.ReturnableQty) }),
        ]
          .filter(Boolean)
          .join(' · '),
      }))}
      optionRender={({ data }) => <TitleCell title={data.label} subtitle={data.detail} />}
      notFoundContent={
        grns.isFetching ? <Spin size="small" /> : grns.error?.message || t('field.noMatches')
      }
      onChange={(next) => {
        setTerm('');
        onChange(next);
      }}
    />
  );
}
