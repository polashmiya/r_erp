import type { CounterLookupDto, CounterMessageDto, CounterMessageListResponse } from './types';

export const counterMessageListResponse: CounterMessageListResponse = {
  success: true,
  message: 'List fetched successfully.',
  data: [
    {
      MessageID: 26,
      MessageCode: 'MSG-2611026',
      MessageText: 'RAMADAN MUBARAK',
      AccountID: 1,
      BusinessUnitID: 1,
      BranchID: 2,
      BranchName: 'North Branch',
      isActive: true,
      IsAllCounters: false,
      AssignedCounterCount: 2,
      AssignedCounterIds: [],
      CreatedByID: 1,
      CreatedByName: 'System Administrator',
      CreatedAt: '2026-11-07T15:58:38.443',
      ModifiedByID: 1,
      ModifiedByName: '',
      ModifiedAt: '2026-11-07T16:47:28.317',
    },
  ],
  totalCount: 27,
  page: 1,
  pageSize: 10,
};

export const counterMessageRow = counterMessageListResponse.data![0] as CounterMessageDto;

const counter = (
  CounterID: number,
  BranchID: number,
  MessageID: number | null,
): CounterLookupDto => ({
  CounterID,
  CounterName: `POS-0${CounterID}`,
  CounterCode: `00${CounterID}`,
  BranchID,
  BranchName: BranchID === 1 ? 'South Branch' : 'North Branch',
  MessageID,
  isActive: true,
});

export const counterRows = [counter(1, 2, 26), counter(2, 2, 0), counter(3, 1, 11)];
