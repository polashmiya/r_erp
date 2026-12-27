import { useTranslation } from 'react-i18next';
import { Field, FieldSection, UnitInput } from '@/shared/ui';
import { MAX_PURITY } from '../constants';
import { isStone, MM_FIELDS, PURITY_FIELDS, SIZE_FIELDS } from '../rules';
import type { MetalType, RangeValues } from '../types';

export function RangeFields({
  metal,
  mixed,
  locked,
}: {
  metal: MetalType;
  mixed: boolean;
  locked?: boolean;
}) {
  const { t } = useTranslation();
  const required = (label: string) => ({ required: true, message: t('field.required', { label }) });

  const field = (name: keyof RangeValues, unit: string, props: object, needed = true) => {
    const label = t(`metalProfile.field${name}`);
    return (
      <Field key={name} name={name} label={label} rules={needed ? [required(label)] : undefined}>
        <UnitInput unit={unit} min={0} {...props} />
      </Field>
    );
  };

  if (isStone(metal))
    return (
      <FieldSection
        title={t('metalProfile.sectionSize')}
        description={t('metalProfile.sizeText')}
        columns={2}
      >
        {SIZE_FIELDS.map((name) => field(name, t('metalProfile.unitCarat'), { disabled: locked }))}
        {MM_FIELDS.map((name) => field(name, t('metalProfile.unitMm'), {}, false))}
      </FieldSection>
    );

  return (
    <FieldSection
      title={t('metalProfile.sectionPurity')}
      description={t(mixed ? 'metalProfile.mixedText' : 'metalProfile.purityText')}
      columns={2}
    >
      {PURITY_FIELDS.map((name) => {
        const perTransaction = mixed && name === 'StdPurity';
        return field(name, '%', { max: MAX_PURITY, disabled: perTransaction }, !perTransaction);
      })}
    </FieldSection>
  );
}
