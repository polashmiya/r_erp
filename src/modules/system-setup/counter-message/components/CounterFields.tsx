import type { UseQueryResult } from '@tanstack/react-query';
import { Form, TreeSelect } from 'antd';
import { useTranslation } from 'react-i18next';
import type { ApiError } from '@/shared/api';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { countReplaced, toCounterTree } from '../counters';
import type { CounterLookupDto, CounterMessageFormValues } from '../types';

export function CounterFields({
  source,
  messageId,
}: {
  source: UseQueryResult<CounterLookupDto[], ApiError>;
  messageId?: number;
}) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<CounterMessageFormValues>();
  const all = Form.useWatch('scope', form) === 'all';
  const selected = Form.useWatch('SelectedCounterIds', form) ?? [];
  const counters = source.data ?? [];
  const replaced = countReplaced(counters, selected, messageId);

  return (
    <FieldSection
      title={t('counterMessage.sectionCounters')}
      description={t('counterMessage.sectionCountersText')}
      columns={2}
    >
      <Field
        name="scope"
        label={t('counterMessage.fieldScope')}
        className="erp-field-span-2"
        extra={all && t('counterMessage.scopeAllHint', { count: counters.length })}
      >
        <FieldInput
          dataType="select"
          widget="segmented"
          options={[
            { value: 'selected', label: t('counterMessage.scopeSelected') },
            { value: 'all', label: t('counterMessage.scopeAll') },
          ]}
        />
      </Field>
      {!all && (
        <Field
          name="SelectedCounterIds"
          label={t('counterMessage.fieldCounters')}
          className="erp-field-span-2"
          rules={[{ required: true, type: 'array', message: t('counterMessage.countersRequired') }]}
          extra={replaced > 0 && t('counterMessage.replaced', { count: replaced })}
        >
          <TreeSelect
            treeCheckable
            treeDefaultExpandAll
            showSearch={{ treeNodeFilterProp: 'title' }}
            allowClear
            treeData={toCounterTree(counters)}
            loading={source.isFetching}
            placeholder={t('counterMessage.countersPlaceholder')}
            notFoundContent={source.error?.message || t('field.noMatches')}
          />
        </Field>
      )}
    </FieldSection>
  );
}
