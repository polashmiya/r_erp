import type { AnalysisRow } from './types';

const row = (values: AnalysisRow): AnalysisRow => ({
  TotalRecords: 3,
  GrpName: 'All',
  ReceiveQty: 0,
  NetPayable: 0,
  SalesAmount: 0,
  ...values,
});

export const receives: AnalysisRow[] = [
  row({ DimId: 11, DimName: 'GRN-1', GRNDate: '2026-11-03T00:00:00', Supplier: 'Rice Mill' }),
  row({ DimId: 12, DimName: 'GRN-2', GRNDate: '2026-11-04T00:00:00', Supplier: 'Oil House' }),
];

export const itemsBySupplier: AnalysisRow[] = [
  row({ GrpName: 'Rice Mill', DimName: 'Rice', ReceiveQty: 4, NetPayable: 80, SalesAmount: 100 }),
  row({ GrpName: 'Oil House', DimName: 'Oil', ReceiveQty: 1, NetPayable: 50, SalesAmount: 40 }),
  row({ GrpName: 'Rice Mill', DimName: 'Bran', ReceiveQty: 2, NetPayable: 20, SalesAmount: 100 }),
];

export const months: AnalysisRow[] = [
  { MonthKey: '2026-02', GroupName: 'Rice', DisposeQty: -2 },
  { MonthKey: '2026-02', GroupName: 'Oil', DisposeQty: -1 },
  { MonthKey: '2026-11', GroupName: 'Rice', DisposeQty: -4 },
];

export const details: AnalysisRow[] = [
  { GRNNo: 'GRN-1', Department: 'Grocery', Category: 'Rice', ItemName: 'Miniket', NetPayable: 80 },
  { GRNNo: 'GRN-2', Department: 'Grocery', Category: 'Oil', ItemName: 'Soyabean', NetPayable: 50 },
];
