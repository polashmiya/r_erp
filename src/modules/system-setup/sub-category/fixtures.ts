import type { Envelope, Paged } from '@/shared/api';
import type { SubCategoryDto } from './types';

export const subCategoryListResponse: Envelope<Paged<SubCategoryDto>> = {
  success: true,
  message: 'Sub Category list fetched successfully.',
  data: {
    Items: [
      {
        SubCategoryID: 294,
        SubCategoryName: 'Hair Spray',
        CategoryID: 52,
        CategoryName: 'Toiletries',
        ImageSource: null,
        IsActive: true,
        MinorCategoryCount: 1,
        ItemCount: 2,
        AccountID: 1,
        BusinessUnitID: 1,
        CreatedByID: 0,
        CreatedByName: '',
        CreatedAt: '2026-08-27T16:24:16.233',
        ModifiedByID: 0,
        ModifiedByName: '',
        ModifiedAt: '2026-08-27T16:24:16.233',
      },
    ],
    TotalCount: 1,
    Page: 1,
    PageSize: 10,
    TotalPages: 1,
  },
};
