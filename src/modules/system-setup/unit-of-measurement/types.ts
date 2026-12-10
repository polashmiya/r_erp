export interface UomDto {
  UomID: number;
  UomCode: string;
  UomName: string;
  UomDescription: string | null;
  RoundingLen: number;
  IsDecimalAllowed: boolean;
  IsActive: boolean;
  ItemCount: number;
  AccountID: number;
  BranchID: number;
  CreatedByID: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedByID: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface UomRequestDto {
  UomCode: string;
  UomName: string;
  UomDescription: string | null;
  IsDecimalAllowed: boolean;
  IsActive: boolean;
  AccountID: number;
  BranchID: number;
}

export type UomFormValues = Pick<
  UomRequestDto,
  'UomCode' | 'UomName' | 'UomDescription' | 'IsDecimalAllowed'
>;
