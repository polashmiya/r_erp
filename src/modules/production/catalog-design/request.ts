import type { BusinessUnit } from '@/shared/session';
import type { DesignDto, DesignFormValues, DesignRequestDto } from './types';

export const NEW_DESIGN: DesignFormValues = {
  DesignCode: '',
  DesignName: '',
  metals: [],
  SpecificationNotes: '',
  IsActive: true,
  image: [],
};

export const toDesignValues = (row: DesignDto): DesignFormValues => ({
  DesignCode: row.DesignCode,
  DesignName: row.DesignName,
  ItemCategoryId: row.ItemCategoryId,
  ItemSubCategoryId: row.ItemSubCategoryId,
  ItemMinorCategoryId: row.ItemMinorCategoryId,
  metals: row.Metals.map(({ MetalId, ApproxWeight, ApproxPieces }) => ({
    MetalId,
    ApproxWeight,
    ApproxPieces,
  })),
  SpecificationNotes: row.SpecificationNotes ?? '',
  IsActive: row.IsActive,
  image: row.ImagePath ? [{ uid: row.ImagePath, name: row.DesignName, url: row.ImagePath }] : [],
});

export const toDesignCopy = (row: DesignDto): DesignFormValues => ({
  ...toDesignValues(row),
  DesignCode: '',
  IsActive: true,
  image: [],
});

export const toDesignRequest = (bu: BusinessUnit, values: DesignFormValues): DesignRequestDto => ({
  AccountId: bu.accountId,
  BusinessUnitId: bu.businessUnitId,
  DesignCode: values.DesignCode.trim() || null,
  DesignName: values.DesignName.trim(),
  ItemCategoryId: values.ItemCategoryId ?? 0,
  ItemSubCategoryId: values.ItemSubCategoryId ?? 0,
  ItemMinorCategoryId: values.ItemMinorCategoryId ?? 0,
  MetalIds: values.metals.map((metal) => metal.MetalId),
  ApproxAmounts: values.metals.filter(
    (metal) => metal.ApproxWeight !== null || metal.ApproxPieces !== null,
  ),
  SpecificationNotes: values.SpecificationNotes.trim() || null,
  IsActive: values.IsActive,
});

export const metalNames = (row: DesignDto) => row.Metals.map((metal) => metal.MetalName).join(', ');

export const classText = (row: DesignDto) =>
  [row.ItemCategoryName, row.ItemSubCategoryName, row.ItemMinorCategoryName]
    .filter(Boolean)
    .join(' › ');
