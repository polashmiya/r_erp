import { App, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, FormPageLayout, useConfirm } from '@/shared/ui';
import { useSaveMetalProfile } from '../api';
import { METAL_PROFILE_LOCATION, metalProfileListPath, RAW_MATERIAL_ID } from '../constants';
import { isLooser, rangeText } from '../rules';
import type {
  MetalProfileDto,
  MetalProfileFormValues,
  MetalProfileLookupsDto,
  MetalType,
} from '../types';
import { IdentityFields } from './IdentityFields';
import { ProfileFields } from './ProfileFields';
import { ProfilePreview } from './ProfilePreview';
import { RangeFields } from './RangeFields';

export function MetalProfileForm({
  lookups,
  startType,
  row,
}: {
  lookups: MetalProfileLookupsDto;
  startType: MetalType;
  row?: MetalProfileDto;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const bu = useBu();
  const access = usePermission(METAL_PROFILE_LOCATION);
  const [form] = Form.useForm<MetalProfileFormValues>();
  const typeId = Form.useWatch('MetalTypeId', form);
  const karatId = Form.useWatch('KaratAttrId', form);
  const gradeId = Form.useWatch('GradeAttrId', form);
  const save = useSaveMetalProfile();

  const metal = lookups.MetalTypes.find((type) => type.MetalTypeId === typeId) ?? startType;
  const mixed = lookups.Attributes.some(
    (item) => item.IsMixed && (item.AttributeId === karatId || item.AttributeId === gradeId),
  );
  const listPath = metalProfileListPath(metal.MetalTypeId);
  const goBack = useGoBack(listPath);
  const title = row
    ? t('metalProfile.editTitle', { code: row.ProfileCode })
    : t('metalProfile.createTitle');

  const submit = async (values: MetalProfileFormValues, action: string) => {
    if (row && isLooser(row, values)) {
      const sure = await confirm({
        title: t('metalProfile.loosenTitle'),
        description: t('metalProfile.loosenText', {
          from: rangeText(row.MinPurity, row.MaxPurity),
          to: rangeText(values.MinPurity, values.MaxPurity),
        }),
      });
      if (!sure) throw new Error();
    }
    try {
      const saved = await save.mutateAsync({ row, values });
      void message.success(
        t(row ? 'master.updated' : 'master.created', { name: saved.ProfileCode }),
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
    if (row) goBack();
    else if (action !== 'another') void navigate(listPath, { replace: true });
    else {
      form.resetFields();
      form.setFieldValue('MetalTypeId', metal.MetalTypeId);
    }
  };

  return (
    <FormPageLayout<MetalProfileFormValues>
      form={form}
      initialValues={
        row ?? { MetalTypeId: startType.MetalTypeId, UseAsItemTypeId: RAW_MATERIAL_ID }
      }
      title={title}
      crumbs={[title]}
      subTitle={t('metalProfile.formSubtitle', { unit: bu.name })}
      backTo={listPath}
      cancelTo={listPath}
      saving={save.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'save',
          label: row ? t('master.save') : t('master.create'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
          hidden: row ? !access.edit : !access.create,
        },
        {
          key: 'another',
          label: t('master.createAnother'),
          icon: <AppIcon name="plus" />,
          description: t('common.saveNewHint'),
          hidden: !!row || !access.create,
        },
      ]}
      sections={[
        {
          key: 'profile',
          content: <ProfileFields lookups={lookups} metal={metal} row={row} />,
        },
        {
          key: 'identity',
          content: (
            <IdentityFields attributes={lookups.Attributes} metal={metal} mixed={mixed} row={row} />
          ),
        },
        {
          key: 'range',
          content: <RangeFields metal={metal} mixed={mixed} locked={row?.IdentityLocked} />,
        },
      ]}
      aside={[
        {
          key: 'preview',
          content: (
            <ProfilePreview
              metal={metal}
              mixed={mixed}
              profileId={row?.ProfileId}
              saving={save.isPending}
            />
          ),
        },
      ]}
    />
  );
}
