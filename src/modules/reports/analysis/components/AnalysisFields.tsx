import { Form, InputNumber, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { PeriodPicker } from '@/kits/reports';
import { Field } from '@/shared/ui';
import { dimensionLabel, filtersOf, groupsOf, measuresOf, viewsOf } from '../columns';
import { fittingValues } from '../request';
import type { AnalysisMode, AnalysisReport, AnalysisValues, Dimension } from '../types';
import { FilterField } from './FilterField';

export function AnalysisFields({ report }: { report: AnalysisReport }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<AnalysisValues>();
  const view = Form.useWatch('view', { form, preserve: true }) ?? 'document';
  const measure = Form.useWatch('measure', { form, preserve: true });
  const mode = Form.useWatch('mode', { form, preserve: true }) ?? 'summary';
  const isMonths = mode === 'months';
  const modes: AnalysisMode[] = [
    'summary',
    'details',
    ...(report.months ? ['months' as const] : []),
  ];
  const optionOf = (value: Dimension) => ({ value, label: t(dimensionLabel(report, value)) });
  const fit = () => form.setFieldsValue(fittingValues(report, form.getFieldsValue(true)));

  return (
    <>
      <Field name="period" label={t('report.period')} className="erp-report__period">
        <PeriodPicker byMonth={isMonths} />
      </Field>
      <Field name="view" label={t('analysis.viewBy')}>
        <Select options={viewsOf(report, mode).map(optionOf)} onChange={fit} />
      </Field>
      <Field name="group" label={t('analysis.groupBy')}>
        <Select
          allowClear
          placeholder={t('analysis.noGroup')}
          options={groupsOf(report, { view, mode }).map(optionOf)}
        />
      </Field>
      <Field name="mode" label={t('analysis.show')}>
        <Select
          options={modes.map((value) => ({ value, label: t(`analysis.${value}`) }))}
          onChange={fit}
        />
      </Field>
      {filtersOf({ view, mode }).map((filter) => (
        <FilterField key={filter} report={report} filter={filter} />
      ))}
      {!isMonths && (
        <Field name="measure" label={t('analysis.limitBy')}>
          <Select
            allowClear
            placeholder={t('analysis.noLimit')}
            options={measuresOf(report, view).map(({ id, label }) => ({
              value: id,
              label: t(label),
            }))}
            onChange={() => form.setFieldsValue({ min: undefined, max: undefined })}
          />
        </Field>
      )}
      {!!measure && !isMonths && (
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
