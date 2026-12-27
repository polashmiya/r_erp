import { describe, expect, it } from 'vitest';
import { toSupplierGroupRequest } from './api';
import { supplierGroupRow } from './fixtures';

describe('toSupplierGroupRequest', () => {
  it('trims the name and creates an active group', () => {
    expect(toSupplierGroupRequest(undefined, { GroupName: ' Importers ' })).toEqual({
      GroupName: 'Importers',
      IsActive: true,
    });
  });

  it('keeps the status of the loaded group on edit', () => {
    const loaded = { ...supplierGroupRow, IsActive: false };
    expect(toSupplierGroupRequest(loaded, { GroupName: 'Importers' })).toEqual({
      GroupName: 'Importers',
      IsActive: false,
    });
  });
});
