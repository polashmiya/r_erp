import type { BusinessUnit } from '@/shared/session';
import type {
  CounterMessageOptionDto,
  PosCounterDetailsDto,
  PosCounterFormValues,
  PosCounterRequestDto,
  PosCounterRowDto,
} from './types';

const NO_EMPLOYEE_ID = ' [0]';

export const NEW_COUNTER: PosCounterFormValues = { CounterName: '', IsActive: true, UserIds: [] };

export const toCounterForm = (row: PosCounterDetailsDto): PosCounterFormValues => ({
  CounterName: row.CounterName,
  BranchID: row.BranchID,
  WarehouseID: row.WarehouseID,
  LocationID: row.LocationID || undefined,
  MessageID: row.MessageID || undefined,
  IsActive: row.IsActive,
  UserIds: row.Users.map((user) => user.UserID),
});

export const toCounterCopy = (row: PosCounterDetailsDto): PosCounterFormValues => ({
  ...toCounterForm(row),
  ...NEW_COUNTER,
});

export const toCounterRequest = (
  bu: BusinessUnit,
  values: PosCounterFormValues,
): PosCounterRequestDto => ({
  AccountID: bu.accountId,
  BusinessUnitID: bu.businessUnitId,
  CounterName: values.CounterName.trim(),
  BranchID: values.BranchID ?? 0,
  WarehouseID: values.WarehouseID ?? 0,
  LocationID: values.LocationID ?? null,
  MessageID: values.MessageID ?? 0,
  IsActive: values.IsActive,
  UserIds: values.UserIds,
});

export const messagesOf = (branchId?: number, messages: CounterMessageOptionDto[] = []) =>
  messages.filter((message) => !message.BranchID || message.BranchID === branchId);

export const userNamesOf = (row: PosCounterRowDto) => row.UserNames.replaceAll(NO_EMPLOYEE_ID, '');
