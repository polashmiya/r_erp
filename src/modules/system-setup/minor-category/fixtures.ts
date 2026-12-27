import type { Envelope, Paged } from '@/shared/api';
import type { MinorCategoryDto } from './types';

export const minorCategoryListResponse: Envelope<Paged<MinorCategoryDto>> = {
  success: true,
  message: 'Minor Category list fetched successfully.',
  data: {
    Items: [
      {
        MinorCategoryID: 2570,
        MinorCategoryName: 'Plain Curd',
        SubCategoryID: 205,
        SubCategoryName: 'Sour Curd',
        CategoryID: 28,
        ImageSource: null,
        IsActive: true,
        ItemCount: 1,
        AccountID: 1,
        BusinessUnitID: 1,
        CreatedByID: 0,
        CreatedByName: '',
        CreatedAt: '2026-09-25T17:52:51.217',
        ModifiedByID: 0,
        ModifiedByName: '',
        ModifiedAt: null,
      },
    ],
    TotalCount: 1,
    Page: 1,
    PageSize: 10,
    TotalPages: 1,
  },
};
