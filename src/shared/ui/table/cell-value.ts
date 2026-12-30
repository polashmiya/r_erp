import type { ColumnType } from 'antd/es/table';
import type { ReactNode } from 'react';
import { STATUS_COLUMN_KEYS } from './constants';

export function cellOf<T>(column: ColumnType<T>, row: T, index: number): ReactNode {
  const path = column.dataIndex as PropertyKey | PropertyKey[] | undefined;
  const value =
    path === undefined
      ? undefined
      : [path]
          .flat()
          .reduce<unknown>(
            (current, part) => (current as Record<PropertyKey, unknown> | undefined)?.[part],
            row,
          );
  return (column.render ? column.render(value, row, index) : value) as ReactNode;
}

export function partsOf<T>(columns: ColumnType<T>[]) {
  const title = columns.find((column) => column.isTitle) ?? columns[0];
  const rest = columns.filter((column) => column !== title);
  const status = rest.find((column) => STATUS_COLUMN_KEYS.includes(String(column.key)));
  const amount = rest.find((column) => column.isAmount);
  return {
    title,
    status,
    amount,
    others: rest.filter((column) => column !== status && column !== amount),
  };
}
