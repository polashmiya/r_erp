import type { Envelope, Paged } from '@/shared/api';
import type { CategoryDto } from './types';

export const categoryListResponse: Envelope<Paged<CategoryDto>> = {
  success: true,
  message: 'Category list fetched successfully.',
  data: {
    Items: [
      {
        CategoryID: 58,
        CategoryCode: 'BLT',
        CategoryName: 'Belt',
        DepartmentID: 1,
        DepartmentName: 'PB_Department',
        ImageSource: null,
        IsActive: true,
        SubCategoryCount: 2,
        ItemCount: 19,
        AccountID: 1,
        BusinessUnitID: 1,
        CreatedByID: 0,
        CreatedByName: '',
        CreatedAt: '2025-10-04T18:19:56.74',
        ModifiedByID: 0,
        ModifiedByName: '',
        ModifiedAt: '2025-10-04T18:19:56.74',
      },
    ],
    TotalCount: 1,
    Page: 1,
    PageSize: 10,
    TotalPages: 1,
  },
};
