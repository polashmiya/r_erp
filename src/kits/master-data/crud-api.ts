import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import type { ApiError } from '@/shared/api';

export interface SaveInput<Row, Values> {
  row?: Row;
  values: Values;
}

export interface StatusInput<Row> {
  row: Row;
  isActive: boolean;
}

export interface CrudApi<Row, Values> {
  mode: 'client';
  useList: () => UseQueryResult<Row[], ApiError>;
  useSave: () => UseMutationResult<Row, ApiError, SaveInput<Row, Values>>;
  useSetStatus: () => UseMutationResult<Row, ApiError, StatusInput<Row>>;
}
