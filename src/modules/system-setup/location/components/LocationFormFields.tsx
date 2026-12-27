import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withCurrent, type LookupItem, type OptionSource } from '@/kits/lookups';
import {
  useLocationGroupOptions,
  useLocationTypeOptions,
} from '@/modules/system-setup/location-group/api';
import { Field, FieldGrid, FieldInput } from '@/shared/ui';
import { formatNumber } from '@/shared/utils';
import { useBranchOptions, useWarehouseOptions } from '../api';
import { LOCATION_MAX_LENGTH } from '../constants';
import type { LocationDto, LocationFormValues } from '../types';

const including = (source: OptionSource, current: LookupItem | false | undefined) =>
  current ? { ...source, data: withCurrent(source.data ?? [], current) } : source;

export function LocationFormFields({ editing }: { editing?: LocationDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<LocationFormValues>();
  const branchId = Form.useWatch('BranchID', form);
  const typeId = Form.useWatch('LocationTypeID', form);
  const branches = useBranchOptions();
  const warehouses = useWarehouseOptions(branchId);
  const types = useLocationTypeOptions();
  const groups = useLocationGroupOptions(typeId);
  const used = editing?.CounterCount ?? 0;
  const locked = used > 0;
  const required = (label: string) => ({
    required: true,
    message: t('field.required', { label }),
  });

  return (
    <FieldGrid columns={2}>
      <Field
        name="LocationName"
        label={t('location.fieldName')}
        rules={[{ ...required(t('location.fieldName')), whitespace: true }]}
        className="erp-field-span-2"
        extra={locked ? t('location.locked', { used: formatNumber(used) }) : undefined}
      >
        <Input
          placeholder={t('location.namePlaceholder')}
          maxLength={LOCATION_MAX_LENGTH.name}
          autoFocus
        />
      </Field>
      <Field
        name="BranchID"
        label={t('location.fieldBranch')}
        rules={[required(t('location.fieldBranch'))]}
      >
        <OptionSelect
          source={including(
            branches,
            editing && { value: editing.BranchID, label: editing.BranchName },
          )}
          disabled={locked}
          onChange={() => form.setFieldValue('WarehouseID', undefined)}
        />
      </Field>
      <Field
        name="WarehouseID"
        label={t('location.fieldWarehouse')}
        rules={[required(t('location.fieldWarehouse'))]}
      >
        <OptionSelect
          source={including(
            warehouses,
            editing?.BranchID === branchId &&
              editing && { value: editing.WarehouseID, label: editing.WarehouseName },
          )}
          waitingFor={branchId ? undefined : t('location.branchFirst')}
          disabled={locked}
        />
      </Field>
      <Field
        name="LocationTypeID"
        label={t('location.fieldType')}
        rules={[required(t('location.fieldType'))]}
      >
        <OptionSelect
          source={types}
          disabled={locked}
          onChange={() => form.setFieldValue('LocationGroupID', undefined)}
        />
      </Field>
      <Field name="LocationGroupID" label={t('location.fieldGroup')}>
        <OptionSelect
          source={including(
            groups,
            editing?.LocationTypeID === typeId &&
              !!editing?.LocationGroupID && {
                value: editing.LocationGroupID,
                label: editing.LocationGroupName ?? '',
              },
          )}
          waitingFor={typeId ? undefined : t('location.typeFirst')}
        />
      </Field>
      <Field name="Remarks" label={t('location.fieldRemarks')} className="erp-field-span-2">
        <FieldInput
          dataType="textarea"
          placeholder={t('location.remarksPlaceholder')}
          maxLength={LOCATION_MAX_LENGTH.remarks}
        />
      </Field>
    </FieldGrid>
  );
}
