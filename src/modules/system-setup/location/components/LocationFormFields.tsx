import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import {
  useLocationGroupOptions,
  useLocationTypeOptions,
} from '@/modules/system-setup/location-group/api';
import { Field, FieldGrid, FieldInput } from '@/shared/ui';
import { formatNumber } from '@/shared/utils';
import { useBranchOptions, useWarehouseOptions } from '../api';
import { LOCATION_MAX_LENGTH } from '../constants';
import type { LocationDto, LocationFormValues } from '../types';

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
          source={withSaved(branches, editing?.BranchID, editing?.BranchName)}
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
          source={
            editing?.BranchID === branchId
              ? withSaved(warehouses, editing?.WarehouseID, editing?.WarehouseName)
              : warehouses
          }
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
          source={
            editing?.LocationTypeID === typeId
              ? withSaved(groups, editing?.LocationGroupID, editing?.LocationGroupName)
              : groups
          }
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
