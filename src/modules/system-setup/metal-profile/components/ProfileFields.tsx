import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { toItems } from '@/kits/lookups';
import { AppSelect, Field, FieldSection } from '@/shared/ui';
import { upperText } from '@/shared/utils';
import { PROFILE_CODE_MAX_LENGTH } from '../constants';
import { attributeId, attributesOf, MM_FIELDS, PURITY_FIELDS, SIZE_FIELDS } from '../rules';
import type {
  MetalProfileDto,
  MetalProfileFormValues,
  MetalProfileLookupsDto,
  MetalType,
} from '../types';

export function ProfileFields({
  lookups,
  metal,
  row,
}: {
  lookups: MetalProfileLookupsDto;
  metal: MetalType;
  row?: MetalProfileDto;
}) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<MetalProfileFormValues>();
  const types = row ? [metal] : lookups.MetalTypes;
  const useAsLabel = t('metalProfile.fieldUseAs');

  const clearDetails = () =>
    form.resetFields([
      ...attributesOf(metal).map(attributeId),
      ...PURITY_FIELDS,
      ...SIZE_FIELDS,
      ...MM_FIELDS,
    ]);

  return (
    <FieldSection title={t('metalProfile.sectionProfile')} columns={2}>
      <Field name="MetalTypeId" label={t('metalProfile.fieldMetalType')}>
        <AppSelect
          options={toItems(
            types,
            (type) => type.MetalTypeId,
            (type) => type.MetalName,
          )}
          disabled={!!row}
          onChange={clearDetails}
        />
      </Field>
      <Field
        name="UseAsItemTypeId"
        label={useAsLabel}
        rules={[{ required: true, message: t('field.required', { label: useAsLabel }) }]}
        extra={t('metalProfile.useAsHint')}
      >
        <AppSelect
          options={toItems(
            lookups.UseAsOptions,
            (option) => option.ItemTypeId,
            (option) => option.Name,
          )}
          disabled={row?.IdentityLocked}
        />
      </Field>
      <Field
        name="ProfileCode"
        label={t('metalProfile.fieldCode')}
        normalize={upperText}
        extra={t(row ? 'metalProfile.codeLocked' : 'metalProfile.codeHint')}
      >
        <Input
          maxLength={PROFILE_CODE_MAX_LENGTH}
          placeholder={t('metalProfile.codePlaceholder')}
          disabled={!!row}
        />
      </Field>
    </FieldSection>
  );
}
