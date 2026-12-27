export interface CounterMessageDto {
  MessageID: number;
  MessageCode: string;
  MessageText: string;
  AccountID: number;
  BusinessUnitID: number;
  BranchID: number;
  BranchName: string;
  isActive: boolean;
  IsAllCounters: boolean;
  AssignedCounterCount: number;
  AssignedCounterIds: number[];
  CreatedByID: number;
  CreatedByName: string;
  CreatedAt: string;
  ModifiedByID: number | null;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface CounterMessageListResponse {
  success: boolean;
  message: string;
  data?: CounterMessageDto[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface CounterMessageStatsDto {
  TotalMessages: number;
  ActiveMessages: number;
  InactiveMessages: number;
}

export interface CounterLookupDto {
  CounterID: number;
  CounterName: string;
  CounterCode: string;
  BranchID: number;
  BranchName: string;
  MessageID: number | null;
  isActive: boolean;
}

export interface CounterMessageRequestDto {
  AccountID: number;
  BusinessUnitID: number;
  BranchID: number;
  MessageText: string;
  isActive: boolean;
  IsAllCounters: boolean;
  SelectedCounterIds: number[];
}

export type CounterScope = 'all' | 'selected';

export interface CounterMessageFormValues {
  MessageText: string;
  isActive: boolean;
  scope: CounterScope;
  SelectedCounterIds: number[];
}
