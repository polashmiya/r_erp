import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { messagesOf, toCounterCopy, toCounterForm, toCounterRequest, userNamesOf } from './request';
import type { PosCounterDetailsDto } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const row = {
  CounterID: 5,
  CounterName: 'Test counter',
  BranchID: 1,
  WarehouseID: 2,
  LocationID: null,
  MessageID: 7,
  IsActive: false,
  UserNames: 'User One [0], User Two [12]',
  Users: [{ UserID: 11 }, { UserID: 12 }],
} as PosCounterDetailsDto;

describe('counter request', () => {
  it('sends the whole record back when nothing changed', () => {
    expect(toCounterRequest(bu, toCounterForm(row))).toEqual({
      AccountID: 1,
      BusinessUnitID: 1,
      CounterName: 'Test counter',
      BranchID: 1,
      WarehouseID: 2,
      LocationID: null,
      MessageID: 7,
      IsActive: false,
      UserIds: [11, 12],
    });
  });

  it('copies the setup but not the name, status and users', () => {
    expect(toCounterCopy(row)).toMatchObject({
      CounterName: '',
      BranchID: 1,
      WarehouseID: 2,
      MessageID: 7,
      IsActive: true,
      UserIds: [],
    });
  });
});

describe('messagesOf', () => {
  it('keeps the messages of the branch and of all branches', () => {
    const messages = [0, 1, 2].map((BranchID) => ({
      MessageID: BranchID + 10,
      MessageText: 'Text',
      BranchID,
    }));
    expect(messagesOf(2, messages).map((message) => message.MessageID)).toEqual([10, 12]);
  });
});

describe('userNamesOf', () => {
  it('hides an employee ID that is not set', () => {
    expect(userNamesOf(row)).toBe('User One, User Two [12]');
  });
});
