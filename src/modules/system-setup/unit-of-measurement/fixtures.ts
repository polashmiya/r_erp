import type { Envelope } from '@/shared/api';
import type { UomDto } from './types';

export const uomListResponse: Envelope<UomDto[]> = {
  success: true,
  message: 'UOM list fetched successfully.',
  data: [
    {
      UomID: 11,
      UomCode: 'ROTI',
      UomName: 'Roni',
      UomDescription: null,
      RoundingLen: 2,
      IsDecimalAllowed: true,
      IsActive: true,
      ItemCount: 0,
      AccountID: 1,
      BranchID: 1,
      CreatedByID: 1,
      CreatedByName: 'System Administrator',
      CreatedAt: '2026-10-22T20:12:38.07',
      ModifiedByID: 0,
      ModifiedByName: '',
      ModifiedAt: null,
    },
  ],
};

export const uomCreateResponse: Envelope<UomDto> = {
  success: true,
  message: 'UOM created successfully.',
  data: {
    UomID: 18,
    UomCode: 'ZZT1',
    UomName: 'ZZT probe',
    UomDescription: null,
    RoundingLen: 2,
    IsDecimalAllowed: true,
    IsActive: true,
    ItemCount: 0,
    AccountID: 1,
    BranchID: 1,
    CreatedByID: 1,
    CreatedByName: 'System Administrator',
    CreatedAt: '2026-12-10T18:11:51.1774052+06:00',
    ModifiedByID: 0,
    ModifiedByName: '',
    ModifiedAt: null,
  },
};

export const uomDuplicateResponse: Envelope<null> = {
  success: false,
  message: 'This UOM Code already exists.',
  data: null,
};
