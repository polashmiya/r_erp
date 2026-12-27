import { Alert, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useDebouncedValue } from '@/shared/hooks';
import { DescriptionList, DetailSection } from '@/shared/ui';
import { useMetalProfileCheck } from '../api';
import { metalProfileEditPath, metalProfileListPath } from '../constants';
import { isComplete } from '../rules';
import type { MetalProfileFormValues, MetalType } from '../types';

export function ProfilePreview({
  metal,
  mixed,
  profileId,
  saving,
}: {
  metal: MetalType;
  mixed: boolean;
  profileId?: number;
  saving: boolean;
}) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<MetalProfileFormValues>();
  const values = useDebouncedValue(Form.useWatch([], form) as MetalProfileFormValues | undefined);
  const { data: check } = useMetalProfileCheck(saving ? undefined : values, profileId);
  const problems = check && values && isComplete(metal, mixed, values) ? check.Errors : [];
  const twin = check?.IsDuplicate && check.DuplicateProfileCode;

  return (
    <DetailSection
      title={t('metalProfile.sectionPreview')}
      description={t('metalProfile.previewText')}
    >
      <DescriptionList
        columns={1}
        items={[
          { key: 'name', label: t('metalProfile.fieldName'), value: check?.ProfileName },
          {
            key: 'code',
            label: t('metalProfile.fieldCode'),
            value: values?.ProfileCode || check?.NextAutoCode,
            code: true,
          },
        ]}
      />
      <div className="erp-stack" role="status">
        {problems.map((problem) => (
          <Alert key={problem} type="warning" showIcon title={problem} />
        ))}
        {twin && (
          <Link
            to={
              check.DuplicateIsActive
                ? metalProfileEditPath(check.DuplicateProfileId ?? 0)
                : metalProfileListPath(metal.MetalTypeId, twin)
            }
          >
            {t('metalProfile.openTwin', { code: twin })}
          </Link>
        )}
      </div>
    </DetailSection>
  );
}
