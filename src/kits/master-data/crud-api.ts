import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import type { ApiError, Paged } from '@/shared/api';
import type { ListFilters } from '@/shared/hooks';

export interface SaveInput<Row, Values> {
  row?: Row;
  values: Values;
}

export interface StatusInput<Row> {
  row: Row;
  isActive: boolean;
}

export interface StatusCounts {
  all: number;
  active: number;
  inactive: number;
}

export interface ServerQuery {
  search: string;
  status?: 'active' | 'inactive';
  page: number;
  pageSize: number;
  filters: ListFilters;
}

interface RowMutations<Row> {
  useSetStatus: () => UseMutationResult<unknown, ApiError, StatusInput<Row>>;
  useDelete: () => UseMutationResult<unknown, ApiError, Row> | null;
}

export interface ClientListApi<Row> extends RowMutations<Row> {
  mode: 'client';
  useList: () => UseQueryResult<Row[], ApiError>;
}

export interface ServerListApi<Row> extends RowMutations<Row> {
  mode: 'server';
  useList: (query: ServerQuery) => UseQueryResult<Paged<Row>, ApiError>;
  useCounts: () => UseQueryResult<StatusCounts | null, ApiError>;
  useFetchPage: () => (query: ServerQuery) => Promise<Paged<Row>>;
}

export type ListApi<Row> = ClientListApi<Row> | ServerListApi<Row>;

export interface SaveApi<Row, Values> {
  useSave: () => UseMutationResult<Row, ApiError, SaveInput<Row, Values>>;
}

export type CrudApi<Row, Values> = ListApi<Row> & SaveApi<Row, Values>;
