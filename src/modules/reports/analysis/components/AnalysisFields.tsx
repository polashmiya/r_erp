import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { PeriodPicker, type Period } from '@/kits/reports';
import { AppSelect, Field, FieldInput } from '@/shared/ui';
import {
  dimensionLabel,
  filtersOf,
  firstView,
  groupsOf,
  measuresOf,
  modeLabel,
  modesOf,
  singleFilterOf,
  viewsOf,
} from '../columns';
import { fittingValues } from '../request';
import type { AnalysisReport, AnalysisValues, Dimension } from '../types';
import { FilterField } from './FilterField';
import { LimitFields } from './LimitFields';

export function AnalysisFields({ report }: { report: AnalysisReport }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<AnalysisValues>();
  const view = Form.useWatch('view', { form, preserve: true }) ?? firstView(report);
  const mode = Form.useWatch('mode', { form, preserve: true }) ?? 'summary';
  const views = mode === 'movement' ? [] : viewsOf(report, mode);
  const groups = groupsOf(report, { view, mode });
  const measures = measuresOf(report, { view, mode });
  const modes = modesOf(report);
  const optionOf = (value: Dimension) => ({ value, label: t(dimensionLabel(report, value)) });
  const fit = () => form.setFieldsValue(fittingValues(report, form.getFieldsValue(true)));

  return (
    <>
      {!report.dates && (
        <Field
          name="period"
          label={t(report.hasComparison ? 'analysis.boughtIn' : 'report.period')}
          className="erp-report__period"
        >
          <PeriodPicker byMonth={mode === 'months'} />
        </Field>
      )}
      {report.hasComparison && (
        <Field
          name="comparePeriod"
          label={t('analysis.notBoughtIn')}
          className="erp-report__period"
        >
          <PeriodPicker />
        </Field>
      )}
      {report.dates === 'asOf' && (
        <Field
          name="period"
          label={t('analysis.asOf')}
          rules={[{ required: true, message: t('field.required', { label: t('analysis.asOf') }) }]}
          getValueProps={(period?: Period) => ({ value: period?.[1] })}
          normalize={(date?: string) => (date ? [date, date] : undefined)}
        >
          <FieldInput dataType="date" />
        </Field>
      )}
      {views.length > 1 && (
        <Field name="view" label={t('analysis.viewBy')}>
          <AppSelect options={views.map(optionOf)} onChange={fit} />
        </Field>
      )}
      {groups.length > 0 && (
        <Field name="group" label={t('analysis.groupBy')}>
          <AppSelect
            allowClear
            placeholder={t('analysis.noGroup')}
            options={groups.map(optionOf)}
          />
        </Field>
      )}
      {modes.length > 1 && (
        <Field name="mode" label={t('analysis.show')}>
          <AppSelect
            options={modes.map((value) => ({ value, label: t(modeLabel(report, value)) }))}
            onChange={fit}
          />
        </Field>
      )}
      {report.hasUnsold && mode === 'details' && (
        <Field name="withUnsold" label={t('analysis.withUnsold')}>
          <FieldInput dataType="boolean" />
        </Field>
      )}
      {filtersOf(report, { view, mode }).map((filter) => (
        <FilterField
          key={filter}
          report={report}
          filter={filter}
          isSingle={filter === singleFilterOf(report, mode)}
          max={filter === report.required?.filter ? report.required.max : undefined}
        />
      ))}
      {measures.length > 0 && <LimitFields measures={measures} />}
    </>
  );
}
