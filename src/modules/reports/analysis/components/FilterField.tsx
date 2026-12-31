import { Form, Select, Spin, type SelectProps } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useDebouncedValue } from '@/shared/hooks';
import { Field, TitleCell } from '@/shared/ui';
import { useFilterOptions } from '../api';
import { filterLabel } from '../columns';
import { FILTER_CHILDREN } from '../constants';
import { endingOn, spanOf } from '../request';
import type { AnalysisReport, AnalysisValues, FilterKey } from '../types';

export function FilterField({
  report,
  filter,
  isSingle = false,
  max,
}: {
  report: AnalysisReport;
  filter: FilterKey;
  isSingle?: boolean;
  max?: number;
}) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<AnalysisValues>();
  const chosen = Form.useWatch((values) => values, { form, preserve: true }) ?? {};
  const [term, setTerm] = useState('');
  const { options, isSearched, isFetching, error } = useFilterOptions(
    report,
    filter,
    chosen,
    useDebouncedValue(term.trim()),
  );

  type Option = NonNullable<typeof options>[number];
  const select: SelectProps<never, Option> = {
    allowClear: true,
    options,
    loading: isFetching,
    optionFilterProp: 'label',
    filterOption: isSearched ? false : undefined,
    onSearch: setTerm,
    optionRender: ({ data }) =>
      data.detail ? <TitleCell title={data.label} subtitle={data.detail} /> : data.label,
    notFoundContent: isFetching ? <Spin size="small" /> : messageOf(error, t('field.noMatches')),
  };
  const label = t(filterLabel(report, filter));
  const required = [{ required: true, message: t('field.required', { label }) }];

  if (isSingle)
    return (
      <Field
        name={filter}
        label={label}
        rules={required}
        getValueProps={(ids?: number[]) => ({ value: ids?.[0] })}
        normalize={(id?: number) => (id ? [id] : undefined)}
      >
        <Select
          {...select}
          showSearch
          placeholder={t('analysis.chooseOne')}
          onChange={(_id, option) => {
            const date = [option].flat()[0]?.date;
            if (date) form.setFieldValue('period', endingOn(date));
          }}
        />
      </Field>
    );

  return (
    <Field name={filter} label={label} rules={max ? required : undefined}>
      <Select
        {...select}
        mode="multiple"
        maxTagCount="responsive"
        maxCount={max}
        placeholder={max ? t('analysis.chooseUpTo', { max }) : t('analysis.all')}
        onSelect={(_id, { date, until }) => {
          const current = chosen.documentIds?.length ? chosen.period : undefined;
          if (date && until) form.setFieldValue('period', spanOf(date, until, current));
        }}
        onChange={() =>
          form.setFieldsValue(
            Object.fromEntries((FILTER_CHILDREN[filter] ?? []).map((child) => [child, undefined])),
          )
        }
      />
    </Field>
  );
}
