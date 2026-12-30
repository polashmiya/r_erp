import { App, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { filesOf } from '@/kits/attachments';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import {
  AppIcon,
  DetailSection,
  Field,
  FieldInput,
  FieldSection,
  FormPageLayout,
  ImageDrop,
} from '@/shared/ui';
import { useDesignMetals, useSaveDesign, useSaveDesignImage } from '../api';
import { amountProblem } from '../amounts';
import {
  CATALOG_DESIGN_LOCATION,
  DESIGN_CREATE,
  designEditPath,
  IMAGE_ACCEPT,
  NAME_MAX,
  NOTES_MAX,
} from '../constants';
import { NEW_DESIGN, toDesignCopy, toDesignValues } from '../request';
import type { DesignApproxAmountDto, DesignDto, DesignFormValues } from '../types';
import { DesignClassFields } from './DesignClassFields';
import { DesignCodeField } from './DesignCodeField';
import { MetalAmounts } from './MetalAmounts';

export function DesignForm({ saved, isEdit }: { saved?: DesignDto; isEdit: boolean }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const goBack = useGoBack(CATALOG_DESIGN_LOCATION);
  const bu = useBu();
  const access = usePermission(CATALOG_DESIGN_LOCATION);
  const [form] = Form.useForm<DesignFormValues>();
  const save = useSaveDesign();
  const saveImage = useSaveDesignImage();
  const activeMetals = useDesignMetals();
  const row = isEdit ? saved : undefined;

  const active = activeMetals.data ?? [];
  const retired = (row?.Metals ?? []).filter(
    (metal) => !active.some((other) => other.MetalId === metal.MetalId),
  );
  const metals = [...active, ...retired];

  const initial = saved ? (isEdit ? toDesignValues(saved) : toDesignCopy(saved)) : NEW_DESIGN;
  const title = row
    ? t('catalogDesign.editTitle', { code: row.DesignCode })
    : t('catalogDesign.new');

  const checkMetals = (_rule: unknown, amounts: DesignApproxAmountDto[]) => {
    if (!amounts.length)
      return Promise.reject(new Error(t('field.required', { label: t('catalogDesign.metals') })));
    for (const amount of amounts) {
      const metal = metals.find((other) => other.MetalId === amount.MetalId);
      const problem = metal && amountProblem(metal, amount);
      if (problem)
        return Promise.reject(
          new Error(`${metal.MetalName}: ${t(`catalogDesign.problem.${problem}`)}`),
        );
    }
    return Promise.resolve();
  };

  const syncImage = async (designId: number, values: DesignFormValues) => {
    const file = filesOf(values.image).at(-1);
    if (!file && (!row?.ImagePath || values.image.length)) return true;
    try {
      await saveImage.mutateAsync({ designId, file });
      return true;
    } catch (error) {
      const reason = messageOf(error, t('master.failed'));
      void message.error(t('catalogDesign.imageFailed', { reason }));
      return false;
    }
  };

  const submit = async (values: DesignFormValues, action: string) => {
    let design: DesignDto;
    try {
      design = await save.mutateAsync({ row, values });
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
    const name = `${design.DesignCode} · ${design.DesignName}`;
    void message.success(t(row ? 'master.updated' : 'master.created', { name }));
    if (!(await syncImage(design.DesignId, values))) {
      void navigate(designEditPath(design.DesignId), { replace: true });
    } else if (action === 'another') {
      form.resetFields();
      void navigate(DESIGN_CREATE, { replace: true });
    } else goBack();
  };

  return (
    <FormPageLayout<DesignFormValues>
      form={form}
      initialValues={initial}
      title={title}
      crumbs={[title]}
      subTitle={t('catalogDesign.formSubtitle', { unit: bu.name })}
      backTo={CATALOG_DESIGN_LOCATION}
      cancelTo={CATALOG_DESIGN_LOCATION}
      saving={save.isPending || saveImage.isPending}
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
          description: t('common.saveNewHint'),
          icon: <AppIcon name="plus" />,
          hidden: !!row || !access.create,
        },
      ]}
      sections={[
        {
          key: 'details',
          content: (
            <FieldSection title={t('catalogDesign.sectionDetails')} columns={2}>
              <DesignCodeField row={row} />
              <Field
                name="DesignName"
                label={t('catalogDesign.name')}
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: t('field.required', { label: t('catalogDesign.name') }),
                  },
                ]}
              >
                <FieldInput dataType="text" maxLength={NAME_MAX} />
              </Field>
              <Field name="SpecificationNotes" label={t('catalogDesign.notes')}>
                <FieldInput dataType="textarea" maxLength={NOTES_MAX} />
              </Field>
              <Field
                name="IsActive"
                label={t('master.active')}
                extra={t('catalogDesign.activeHint')}
              >
                <FieldInput dataType="boolean" />
              </Field>
            </FieldSection>
          ),
        },
        { key: 'class', content: <DesignClassFields saved={saved} /> },
        {
          key: 'metals',
          content: (
            <DetailSection
              title={t('catalogDesign.metals')}
              description={t('catalogDesign.metalsHint')}
            >
              <Form.Item
                name="metals"
                rules={[{ validator: checkMetals }]}
                className="erp-lines__field"
              >
                <MetalAmounts metals={metals} />
              </Form.Item>
            </DetailSection>
          ),
        },
      ]}
      aside={[
        {
          key: 'image',
          content: (
            <DetailSection title={t('catalogDesign.image')}>
              <Form.Item name="image" noStyle>
                <ImageDrop accept={IMAGE_ACCEPT} hint={t('catalogDesign.imageHint')} />
              </Form.Item>
            </DetailSection>
          ),
        },
      ]}
    />
  );
}
