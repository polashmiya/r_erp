import { Form, InputNumber, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { PeriodPicker } from '@/kits/reports';
import { Field } from '@/shared/ui';
import { dimensionLabel, filtersOf } from '../columns';
import { PLACE_FILTERS } from '../constants';
import type { AnalysisReport, AnalysisValues, Dimension } from '../types';
import { FilterField } from './FilterField';

export function AnalysisFields({ report }: { report: AnalysisReport }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<AnalysisValues>();
  const view = Form.useWatch('view', { form, preserve: true }) ?? 'document';
  const measure = Form.useWatch('measure', { form, preserve: true });
  const optionOf = (value: Dimension) => ({ value, label: t(dimensionLabel(report, value)) });

  return (
    <>
      <Field name="period" label={t('report.period')} className="erp-report__period">
        <PeriodPicker />
      </Field>
      <Field name="view" label={t('analysis.viewBy')}>
        <Select
          options={(Object.keys(report.views) as Dimension[]).map(optionOf)}
          onChange={() => form.setFieldValue('group', undefined)}
        />
      </Field>
      <Field name="group" label={t('analysis.groupBy')}>
        <Select
          allowClear
          placeholder={t('analysis.noGroup')}
          options={report.groupsOf(view).map(optionOf)}
        />
      </Field>
      <Field name="mode" label={t('analysis.show')}>
        <Select
          options={(['summary', 'details'] as const).map((value) => ({
            value,
            label: t(`analysis.${value}`),
          }))}
        />
      </Field>
      {[...PLACE_FILTERS, ...filtersOf(view)].map((filter) => (
        <FilterField key={filter} report={report} filter={filter} />
      ))}
      <Field name="measure" label={t('analysis.limitBy')}>
        <Select
          allowClear
          placeholder={t('analysis.noLimit')}
          options={report.measures.map(({ id, label }) => ({ value: id, label: t(label) }))}
          onChange={() => form.setFieldsValue({ min: undefined, max: undefined })}
        />
      </Field>
      {!!measure && (
        <>
          <Field name="min" label={t('analysis.from')}>
            <InputNumber className="erp-w-full" controls={false} />
          </Field>
          <Field
            name="max"
            label={t('analysis.to')}
            dependencies={['min']}
            rules={[
              ({ getFieldValue }) => ({
                validator: (_rule, max?: number | null) =>
                  max != null && max < (getFieldValue('min') ?? max)
                    ? Promise.reject(new Error(t('analysis.toBelowFrom')))
                    : Promise.resolve(),
              }),
            ]}
          >
            <InputNumber className="erp-w-full" controls={false} />
          </Field>
        </>
      )}
    </>
  );
}
