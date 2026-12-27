import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import { fieldErrors, toUserPage, toUserUpdate } from './api';
import { EMPTY_SCOPE } from './scope';
import type { UserDetailsDto, UserFormValues } from './types';

const tree = { BusinessUnits: [], Branches: [], Warehouses: [] };

const row = {
  UserId: 5,
  UserLoginId: 'old login ',
  Email: '12345 ',
  BusinessUnitMode: 1,
  BranchMode: 1,
  WarehouseMode: 1,
  AccessScopes: [],
} as unknown as UserDetailsDto;

const values: UserFormValues = {
  UserLoginId: 'old login ',
  UserFirstName: ' Demo ',
  UserLastName: 'Person',
  Email: '12345 ',
  PhoneNumber: ' 01000000000 ',
  RoleId: 3,
  ConfirmPassword: '',
  ExpiryDate: null,
  MustChangePassword: false,
  IsActive: false,
  IsLocked: true,
  scope: EMPTY_SCOPE,
};

describe('user requests', () => {
  it('keeps an untouched login and email exactly as loaded', () => {
    expect(toUserUpdate({ row, values, roleName: 'Demo role', tree })).toMatchObject({
      UserLoginId: 'old login ',
      Email: '12345 ',
      UserName: 'Demo Person',
      PhoneNumber: '01000000000',
      RoleId: 3,
      RoleName: 'Demo role',
      ExpiryDate: null,
      IsActive: false,
      IsLocked: true,
    });
  });

  it('trims a changed login and email', () => {
    const changed = { ...values, UserLoginId: ' demo.person ', Email: ' demo@example.com ' };
    expect(toUserUpdate({ row, values: changed, roleName: '', tree })).toMatchObject({
      UserLoginId: 'demo.person',
      Email: 'demo@example.com',
    });
  });

  it('keeps the total that the server sends next to the rows', () => {
    const body = { data: [], totalCount: 346, page: 2, pageSize: 25, totalPages: 14 };
    expect(toUserPage(body)).toEqual({
      Items: [],
      TotalCount: 346,
      Page: 2,
      PageSize: 25,
      TotalPages: 14,
    });
  });

  it('reads field messages from a validation body and nothing from other errors', () => {
    const body = { UserFirstName: ['The UserFirstName field is required.'] };
    expect(fieldErrors(new ApiError('', 400, body))).toEqual([
      { name: 'UserFirstName', errors: ['The UserFirstName field is required.'] },
    ]);
    expect(fieldErrors(new ApiError('Email already exists', 400))).toEqual([]);
    expect(fieldErrors(new Error('offline'))).toEqual([]);
  });
});
