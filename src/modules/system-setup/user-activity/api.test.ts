import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { toActivityParams } from './api';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

describe('toActivityParams', () => {
  it('uses the parameter names of the report endpoint', () => {
    expect(
      toActivityParams(
        bu,
        {
          search: 'po',
          filters: { user: '7', event: 'Edit', from: '2026-01-01', to: '2026-01-31' },
          sort: { field: 'screen', order: 'asc' },
        },
        { page: 2, pageSize: 25 },
      ),
    ).toEqual({
      accountId: 1,
      businessUnitId: 1,
      fromDate: '2026-01-01',
      toDate: '2026-01-31',
      userIds: '7',
      eventTypes: 'Edit',
      search: 'po',
      topN: 7,
      pageNumber: 2,
      pageSize: 25,
      sortColumn: 'screen',
      sortDirection: 'asc',
    });
  });
});
