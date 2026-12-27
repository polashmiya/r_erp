import { Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect } from '@/kits/lookups';
import { Field, FieldGrid } from '@/shared/ui';
import { formatNumber } from '@/shared/utils';
import { useLocationTypeOptions } from '../api';
import { LOCATION_GROUP_MAX_LENGTH } from '../constants';
import type { LocationGroupDto } from '../types';

export function LocationGroupFormFields({ editing }: { editing?: LocationGroupDto }) {
  const { t } = useTranslation();
  const types = useLocationTypeOptions();
  const used = editing?.LocationCount ?? 0;
  const required = (label: string) => ({
    required: true,
    message: t('field.required', { label }),
  });

  return (
    <FieldGrid columns={2}>
      <Field
        name="LocationGroupName"
        label={t('locationGroup.fieldName')}
        rules={[{ ...required(t('locationGroup.fieldName')), whitespace: true }]}
      >
        <Input
          placeholder={t('locationGroup.namePlaceholder')}
          maxLength={LOCATION_GROUP_MAX_LENGTH.name}
          autoFocus
        />
      </Field>
      <Field
        name="LocationTypeID"
        label={t('locationGroup.fieldType')}
        rules={[required(t('locationGroup.fieldType'))]}
        extra={used > 0 ? t('locationGroup.typeLocked', { used: formatNumber(used) }) : undefined}
      >
        <OptionSelect source={types} disabled={used > 0} />
      </Field>
    </FieldGrid>
  );
}
