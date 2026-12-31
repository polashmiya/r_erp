import { Form, InputNumber } from 'antd';
import { useTranslation } from 'react-i18next';
import { PeriodPicker } from '@/kits/reports';
import { AppSelect, Field } from '@/shared/ui';
import { TOP_COUNT } from '../constants';
import type { AnalysisMeasure, AnalysisValues } from '../types';

export function LimitFields({ measures }: { measures: AnalysisMeasure[] }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<AnalysisValues>();
  const chosen = Form.useWatch('measure', { form, preserve: true });
  const measureOf = (id?: number) => measures.find((measure) => measure.id === id);
  const measure = measureOf(chosen);
  const optionsOf = (list: AnalysisMeasure[]) =>
    list.map(({ id, label }) => ({ value: id, label: t(label) }));

  const start = (id?: number) => {
    const { topBy, isDate } = measureOf(id) ?? {};
    form.setFieldsValue({
      min: undefined,
      max: undefined,
      topBy: topBy?.[0]?.id,
      topCount: topBy && TOP_COUNT,
      limitPeriod: isDate ? form.getFieldValue('period') : undefined,
    });
  };

  const valueFields = () => {
    if (!measure) return null;
    if (measure.isDate)
      return (
        <Field name="limitPeriod" label={t(measure.label)} className="erp-report__period">
          <PeriodPicker />
        </Field>
      );
    if (measure.topBy)
      return (
        <>
          <Field name="topBy" label={t('analysis.topBy')}>
            <AppSelect options={optionsOf(measure.topBy)} />
          </Field>
          <Field
            name="topCount"
            label={t('analysis.topCount')}
            rules={[
              {
                required: true,
                message: t('field.required', { label: t('analysis.topCount') }),
              },
            ]}
          >
            <InputNumber className="erp-w-full" controls={false} min={1} precision={0} />
          </Field>
        </>
      );
    return (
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
    );
  };

  return (
    <>
      <Field name="measure" label={t('analysis.limitBy')}>
        <AppSelect
          allowClear
          placeholder={t('analysis.noLimit')}
          options={optionsOf(measures)}
          onChange={start}
        />
      </Field>
      {valueFields()}
    </>
  );
}
