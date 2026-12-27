import { App, type FormInstance, type UploadFile } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  ATTACHMENT_ACCEPT,
  AttachmentsPanel,
  filesOf,
  type AttachmentsApi,
} from '@/kits/attachments';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import {
  AppIcon,
  Dropzone,
  Field,
  FieldSection,
  FormPageLayout,
  type FormSection,
} from '@/shared/ui';

export interface ProfileFormProps<Values> {
  form: FormInstance<Values>;
  initialValues: Values;
  title: string;
  location: string;
  createPath: string;
  editPath: (id: number) => string;
  id?: number;
  saving: boolean;
  onSave: (values: Values) => Promise<{ id: number; name: string }>;
  attachments: AttachmentsApi;
  attachmentsHint: string;
  sections: FormSection[];
}

export function ProfileForm<Values extends { files: UploadFile[] }>({
  form,
  initialValues,
  title,
  location,
  createPath,
  editPath,
  id,
  saving,
  onSave,
  attachments,
  attachmentsHint,
  sections,
}: ProfileFormProps<Values>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const goBack = useGoBack(location);
  const bu = useBu();
  const access = usePermission(location);
  const upload = attachments.useUpload();

  const saveRecord = async (values: Values) => {
    try {
      const saved = await onSave(values);
      void message.success(t(id ? 'master.updated' : 'master.created', { name: saved.name }));
      return saved.id;
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  const submit = async (values: Values, action: string) => {
    const ownerId = await saveRecord(values);
    const files = filesOf(values.files);
    if (files.length) {
      try {
        await upload.mutateAsync({ ownerId, files });
      } catch (error) {
        const reason = messageOf(error, t('master.failed'));
        void message.error(t('attachments.uploadFailed', { reason }));
        void navigate(editPath(ownerId), { replace: true });
        return;
      }
    }
    if (action !== 'another') {
      goBack();
      return;
    }
    form.resetFields();
    void navigate(createPath, { replace: true });
  };

  return (
    <FormPageLayout<Values>
      form={form}
      initialValues={initialValues}
      title={title}
      crumbs={[title]}
      subTitle={t('party.formSubtitle', { unit: bu.name })}
      backTo={location}
      cancelTo={location}
      saving={saving || upload.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'save',
          label: id ? t('master.save') : t('master.create'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
          hidden: id ? !access.edit : !access.create,
        },
        {
          key: 'another',
          label: t('master.createAnother'),
          icon: <AppIcon name="plus" />,
          description: t('common.saveNewHint'),
          hidden: !!id || !access.create,
        },
      ]}
      sections={[
        ...sections,
        {
          key: 'attachments',
          content: (
            <FieldSection title={t('attachments.title')} description={attachmentsHint} columns={1}>
              {id ? (
                <AttachmentsPanel api={attachments} ownerId={id} editable={access.edit} />
              ) : (
                <Field name="files">
                  <Dropzone accept={ATTACHMENT_ACCEPT} hint={t('attachments.hint')} />
                </Field>
              )}
            </FieldSection>
          ),
        },
      ]}
    />
  );
}
