import { Form, Select, Spin } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useDebouncedValue } from '@/shared/hooks';
import { Field, TitleCell } from '@/shared/ui';
import { useFilterOptions } from '../api';
import { filterLabel } from '../columns';
import { FILTER_CHILDREN } from '../constants';
import type { AnalysisReport, AnalysisValues, FilterKey } from '../types';

export function FilterField({ report, filter }: { report: AnalysisReport; filter: FilterKey }) {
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

  return (
    <Field name={filter} label={t(filterLabel(report, filter))}>
      <Select<number[]>
        mode="multiple"
        maxTagCount="responsive"
        allowClear
        placeholder={t('analysis.all')}
        options={options}
        loading={isFetching}
        optionFilterProp="label"
        filterOption={isSearched ? false : undefined}
        onSearch={setTerm}
        optionRender={({ data }) =>
          data.detail ? <TitleCell title={data.label} subtitle={data.detail} /> : data.label
        }
        notFoundContent={
          isFetching ? <Spin size="small" /> : messageOf(error, t('field.noMatches'))
        }
        onChange={() =>
          form.setFieldsValue(
            Object.fromEntries((FILTER_CHILDREN[filter] ?? []).map((child) => [child, undefined])),
          )
        }
      />
    </Field>
  );
}
