import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  OptionSelect,
  toItems,
  useBranchOptions,
  useWarehouseOptions,
  withSaved,
  type OptionSource,
} from '@/kits/lookups';
import { useLocationOptions } from '@/modules/system-setup/location/api';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { useCounterMessages, useNextCounterCode } from '../api';
import { COUNTER_LOCATION_TYPE, COUNTER_NAME_MAX } from '../constants';
import { messagesOf } from '../request';
import type { PosCounterDetailsDto, PosCounterFormValues } from '../types';

const CODE_ID = 'pos-counter-code';

export function CounterFields({ code, saved }: { code?: string; saved?: PosCounterDetailsDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<PosCounterFormValues>();
  const branchId = Form.useWatch('BranchID', form);
  const warehouseId = Form.useWatch('WarehouseID', form);
  const nextCode = useNextCounterCode(!code);
  const branches = useBranchOptions();
  const warehouses = useWarehouseOptions(branchId);
  const locations = useLocationOptions(branchId, warehouseId, COUNTER_LOCATION_TYPE);
  const messages = useCounterMessages();
  const sameBranch = branchId === saved?.BranchID;
  const sameWarehouse = sameBranch && warehouseId === saved?.WarehouseID;
  const messageSource: OptionSource = {
    ...messages,
    data: toItems(
      messagesOf(branchId, messages.data),
      (row) => row.MessageID,
      (row) => row.MessageText,
    ),
  };

  const required = (label: string) => ({
    required: true,
    message: t('field.required', { label }),
  });

  const changeBranch = (branch?: number) => {
    const messageId = form.getFieldValue('MessageID');
    const kept = messagesOf(branch, messages.data).some((row) => row.MessageID === messageId);
    form.setFieldsValue({
      WarehouseID: undefined,
      LocationID: undefined,
      MessageID: branch && kept ? messageId : undefined,
    });
  };

  return (
    <FieldSection title={t('posCounter.sectionDetails')} columns={2}>
      <Field
        label={t('posCounter.code')}
        htmlFor={CODE_ID}
        extra={t(code ? 'posCounter.codeLocked' : 'posCounter.codeAuto')}
      >
        <Input id={CODE_ID} value={code ?? nextCode.data} disabled />
      </Field>
      <Field
        name="CounterName"
        label={t('posCounter.name')}
        rules={[{ ...required(t('posCounter.name')), whitespace: true }]}
      >
        <Input
          maxLength={COUNTER_NAME_MAX}
          placeholder={t('posCounter.namePlaceholder')}
          autoFocus
        />
      </Field>
      <Field
        name="BranchID"
        label={t('posCounter.branch')}
        rules={[required(t('posCounter.branch'))]}
      >
        <OptionSelect
          source={withSaved(branches, saved?.BranchID, saved?.BranchName)}
          onChange={changeBranch}
        />
      </Field>
      <Field
        name="WarehouseID"
        label={t('posCounter.warehouse')}
        rules={[required(t('posCounter.warehouse'))]}
      >
        <OptionSelect
          source={
            sameBranch
              ? withSaved(warehouses, saved?.WarehouseID, saved?.WarehouseName)
              : warehouses
          }
          waitingFor={branchId ? undefined : t('posCounter.branchFirst')}
          onChange={() => form.setFieldValue('LocationID', undefined)}
        />
      </Field>
      <Field
        name="LocationID"
        label={t('posCounter.location')}
        extra={t('posCounter.locationHint')}
      >
        <OptionSelect
          source={
            sameWarehouse ? withSaved(locations, saved?.LocationID, saved?.LocationName) : locations
          }
          waitingFor={warehouseId ? undefined : t('posCounter.warehouseFirst')}
        />
      </Field>
      <Field
        name="MessageID"
        label={t('posCounter.message')}
        rules={[required(t('posCounter.message'))]}
        extra={t('posCounter.messageHint')}
      >
        <OptionSelect
          source={
            sameBranch
              ? withSaved(messageSource, saved?.MessageID, saved?.MessageText)
              : messageSource
          }
          waitingFor={branchId ? undefined : t('posCounter.branchFirst')}
        />
      </Field>
      <Field name="IsActive" label={t('posCounter.active')} extra={t('posCounter.activeHint')}>
        <FieldInput dataType="boolean" />
      </Field>
    </FieldSection>
  );
}
