export type VatTransactionType = 'Purchase' | 'Sales';

export interface VatSetupDto {
  VatID: number;
  VatName: string;
  VatPercentage: number;
  PurchaseSupplyTypeID: string;
  SalesSupplyTypeID: string;
  TransactionType: VatTransactionType | '';
  SupplyTypeName: string;
  IsActive: boolean;
  ItemCount: number;
  AccountID: number;
  BusinessUnitID: number;
  CreatedByID: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedByID: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface VatSupplyTypeDto {
  SupplyTypeId: number;
  SupplyTypeName: string;
}

export interface VatSetupRequestDto {
  VatName: string;
  VatPercentage: number;
  PurchaseSupplyTypeID: string;
  SalesSupplyTypeID: string;
  IsActive: boolean;
  AccountID: number;
  BusinessUnitID: number;
}

export interface VatFormValues {
  VatName: string;
  VatPercentage?: number;
  TransactionType: VatTransactionType;
  SupplyTypeId?: number;
}
