import { Form, Input, Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { AppSelect, Field, FieldGrid } from '@/shared/ui';
import { formatBytes, formatNumber } from '@/shared/utils';
import { useBackupEstimate } from '../api';
import { BACKUP_FILE_EXTENSION } from '../constants';
import { backupFileName, backupTypesFor, isBackupFileName } from '../rules';
import type { BackupSetupDto, BackupStartRequestDto } from '../types';

const BYTES_PER_MB = 1024 * 1024;

export function BackupFormFields({ setup }: { setup: BackupSetupDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<BackupStartRequestDto>();
  const databaseName = Form.useWatch('DatabaseName', form);
  const type = Form.useWatch('BackupType', form);
  const destinationKey = Form.useWatch('Destination', form);
  const estimate = useBackupEstimate(databaseName, type).data;
  const database = setup.Databases.find((row) => row.Name === databaseName);
  const destination = setup.Destinations.find((row) => row.Key === destinationKey);
  const types = backupTypesFor(database);

  const required = (label: string) => [
    { required: true, whitespace: true, message: t('field.required', { label }) },
  ];

  const refresh = () => {
    const values = form.getFieldsValue();
    const chosen = setup.Databases.find((row) => row.Name === values.DatabaseName);
    const allowed = backupTypesFor(chosen).includes(values.BackupType);
    const nextType = allowed ? values.BackupType : 'FULL';
    form.setFieldValue('BackupType', nextType);
    if (!form.isFieldTouched('FileName')) {
      form.setFieldValue('FileName', backupFileName(values.DatabaseName, nextType));
    }
  };

  return (
    <FieldGrid columns={1}>
      <Field
        name="DatabaseName"
        label={t('backup.database')}
        rules={required(t('backup.database'))}
        extra={database && t('backup.recovery', { model: database.RecoveryModel })}
      >
        <AppSelect
          onChange={refresh}
          options={setup.Databases.map((row) => ({
            value: row.Name,
            disabled: !row.CanBackup,
            label: row.CanBackup
              ? [row.Name, row.SizeMb !== null && formatBytes(row.SizeMb * BYTES_PER_MB)]
                  .filter(Boolean)
                  .join(' · ')
              : `${row.Name} · ${t('backup.noAccess')}`,
          }))}
        />
      </Field>
      <Field
        name="BackupType"
        label={t('backup.type')}
        extra={type && t(`backup.typeHint.${type}`)}
      >
        <Segmented
          block
          onChange={refresh}
          options={types.map((value) => ({ value, label: t(`backup.type.${value}`) }))}
        />
      </Field>
      <Field
        name="Destination"
        label={t('backup.destination')}
        rules={required(t('backup.destination'))}
        extra={
          destination &&
          t(destination.Downloads ? 'backup.toComputer' : 'backup.toServer', {
            path: destination.Path,
          })
        }
      >
        <AppSelect
          options={setup.Destinations.map((row) => ({ value: row.Key, label: row.Label }))}
        />
      </Field>
      <Field
        name="FileName"
        label={t('backup.fileName')}
        rules={[
          {
            validator: (_rule, value: string = '') =>
              isBackupFileName(value)
                ? Promise.resolve()
                : Promise.reject(new Error(t('backup.fileNameInvalid'))),
          },
        ]}
        extra={
          estimate?.FromHistory &&
          t('backup.estimate', {
            size: formatBytes(estimate.EstimatedSizeBytes),
            seconds: formatNumber(estimate.EstimatedSeconds),
          })
        }
      >
        <Input suffix={BACKUP_FILE_EXTENSION} />
      </Field>
    </FieldGrid>
  );
}
