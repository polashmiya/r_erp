import { describe, expect, it } from 'vitest';
import { PAGE_SIZE_ALL } from '@/shared/ui';
import { clientList, type ClientListQuery, type MasterRecord } from './client-list';

interface Row {
  Id: number;
  Code: string;
  Name: string;
  Count: number | null;
  IsActive: boolean;
  Updated: string | null;
}

const rows: Row[] = [
  { Id: 1, Code: 'PCS', Name: 'Pieces', Count: 40, IsActive: true, Updated: '2026-12-02' },
  { Id: 2, Code: 'KG', Name: 'Kilogram', Count: 7, IsActive: false, Updated: null },
  { Id: 3, Code: 'BOX', Name: 'Box of pieces', Count: null, IsActive: true, Updated: '2026-12-09' },
  { Id: 4, Code: 'LTR', Name: 'Litre', Count: 12, IsActive: true, Updated: '2026-12-05' },
];

const record: MasterRecord<Row> = {
  id: (row) => row.Id,
  name: (row) => row.Name,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.Updated,
  search: (row) => [row.Code, row.Name],
  sort: { code: (row) => row.Code, count: (row) => row.Count },
};

const query = (overrides: Partial<ClientListQuery> = {}): ClientListQuery => ({
  search: '',
  page: 1,
  pageSize: 10,
  ...overrides,
});

const ids = (list: Row[]) => list.map((row) => row.Id);

describe('clientList', () => {
  it('searches the given fields without case', () => {
    const result = clientList(rows, query({ search: '  pIeCe ' }), record);
    expect(ids(result.rows)).toEqual([1, 3]);
  });

  it('filters by status and counts the search matches per status', () => {
    const result = clientList(rows, query({ search: 'o', view: 'inactive' }), record);
    expect(ids(result.rows)).toEqual([2]);
    expect(result.counts).toEqual({ all: 2, active: 1, inactive: 1 });
  });

  it('sorts by a column in both directions and keeps empty values last', () => {
    const asc = clientList(rows, query({ sort: { field: 'count', order: 'asc' } }), record);
    const desc = clientList(rows, query({ sort: { field: 'count', order: 'desc' } }), record);
    expect(ids(asc.rows)).toEqual([2, 4, 1, 3]);
    expect(ids(desc.rows)).toEqual([1, 4, 2, 3]);
  });

  it('sorts by the updated date with empty dates last', () => {
    const sort = { field: 'updatedAt', order: 'desc' } as const;
    expect(ids(clientList(rows, query({ sort }), record).rows)).toEqual([3, 4, 1, 2]);
  });

  it('sorts by id and status without a getter from the screen', () => {
    const byId = clientList(rows, query({ sort: { field: 'id', order: 'desc' } }), record);
    const byStatus = clientList(rows, query({ sort: { field: 'status', order: 'asc' } }), record);
    expect(ids(byId.rows)).toEqual([4, 3, 2, 1]);
    expect(byStatus.rows[0]?.Id).toBe(2);
  });

  it('pages the sorted rows and returns every row for All', () => {
    const second = clientList(rows, query({ page: 2, pageSize: 3 }), record);
    const all = clientList(rows, query({ pageSize: PAGE_SIZE_ALL }), record);
    expect(ids(second.pageRows)).toEqual([4]);
    expect(second.total).toBe(4);
    expect(all.pageRows).toHaveLength(4);
  });
});
