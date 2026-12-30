import type { ListSort } from '@/shared/hooks';
import { PAGE_SIZE_ALL } from '@/shared/ui';

export type StatusView = 'all' | 'active' | 'inactive';

type SortValue = string | number | null | undefined;

export type RowLocks = Partial<Record<'edit' | 'delete' | 'status', string | null>>;

export interface MasterRecord<Row> {
  id: (row: Row) => number;
  name: (row: Row) => string;
  isActive: (row: Row) => boolean;
  updatedAt?: (row: Row) => string | null;
  locks?: (row: Row) => RowLocks;
  search?: (row: Row) => (string | null | undefined)[];
  sort?: Record<string, (row: Row) => SortValue>;
}

export interface ClientListQuery {
  search: string;
  view?: StatusView;
  sort?: ListSort;
  page: number;
  pageSize: number;
}

export const ID_SORT = 'id';
export const STATUS_SORT = 'status';
export const UPDATED_SORT = 'updatedAt';

function compare(a: SortValue, b: SortValue) {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

export function clientList<Row>(all: Row[], query: ClientListQuery, record: MasterRecord<Row>) {
  const text = query.search.trim().toLowerCase();
  const matches = text
    ? all.filter((row) => record.search?.(row).some((value) => value?.toLowerCase().includes(text)))
    : all;
  const active = matches.filter(record.isActive);
  const counts = {
    all: matches.length,
    active: active.length,
    inactive: matches.length - active.length,
  };

  const viewed =
    query.view === 'active'
      ? active
      : query.view === 'inactive'
        ? matches.filter((row) => !record.isActive(row))
        : matches;

  const getters: Record<string, (row: Row) => SortValue> = {
    [ID_SORT]: record.id,
    [STATUS_SORT]: (row) => Number(record.isActive(row)),
    [UPDATED_SORT]: (row) => {
      const updated = record.updatedAt?.(row);
      return updated ? Date.parse(updated) : null;
    },
    ...record.sort,
  };
  const sortBy = query.sort && getters[query.sort.field];
  const direction = query.sort?.order === 'desc' ? -1 : 1;
  const rows = sortBy
    ? [...viewed].sort((a, b) => {
        const [x, y] = [sortBy(a), sortBy(b)];
        return x == null || y == null ? compare(x, y) : compare(x, y) * direction;
      })
    : viewed;

  const pageRows =
    query.pageSize === PAGE_SIZE_ALL
      ? rows
      : rows.slice((query.page - 1) * query.pageSize, query.page * query.pageSize);

  return { rows, pageRows, total: rows.length, counts };
}
