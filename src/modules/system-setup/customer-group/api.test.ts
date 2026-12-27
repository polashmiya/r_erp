import { describe, expect, it } from 'vitest';
import { toCustomerGroupRequest } from './api';
import { customerGroupRow } from './fixtures';

describe('toCustomerGroupRequest', () => {
  it('trims the name and creates an active group', () => {
    expect(toCustomerGroupRequest(undefined, { GroupName: ' Wholesale ' })).toEqual({
      GroupName: 'Wholesale',
      IsActive: true,
    });
  });

  it('keeps the status of the loaded group on edit', () => {
    const loaded = { ...customerGroupRow, IsActive: false };
    expect(toCustomerGroupRequest(loaded, { GroupName: 'Wholesale' })).toEqual({
      GroupName: 'Wholesale',
      IsActive: false,
    });
  });
});
