import type { Envelope, Paged } from '@/shared/api';
import type { DepartmentDto } from './types';

export const departmentListResponse: Envelope<Paged<DepartmentDto>> = {
  success: true,
  message: 'Department list fetched successfully.',
  data: {
    Items: [
      {
        DepartmentID: 1,
        DepartmentCode: 'PBD',
        DepartmentName: 'PB_Department',
        Serial: 0,
        ImageSource: null,
        IsActive: true,
        CategoryCount: 58,
        ItemCount: 56194,
        AccountID: 1,
        BusinessUnitID: 1,
        CreatedByID: 1,
        CreatedByName: 'System Administrator',
        CreatedAt: '2025-05-14T20:59:38.917',
        ModifiedByID: 1,
        ModifiedByName: 'System Administrator',
        ModifiedAt: '2025-05-14T20:59:38.917',
      },
    ],
    TotalCount: 1,
    Page: 1,
    PageSize: 10,
    TotalPages: 1,
  },
};
