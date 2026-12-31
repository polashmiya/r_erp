import { idFilterOf, price, text } from '../columns';
import { CLASS_FILTERS, PLACE_FILTERS } from '../constants';
import type { AnalysisReport, AnalysisRow, Dimension, FilterKey } from '../types';

const NAMES: Partial<Record<Dimension, string>> = {
  department: 'DepartmentName',
  category: 'Category',
  subCategory: 'SubCategory',
  minorCategory: 'MinorCategory',
  supplier: 'Supplier',
};
const IDS: Partial<Record<FilterKey, string>> = {
  departmentIds: 'DepartmentId',
  categoryIds: 'CategoryId',
  subCategoryIds: 'SubCategoryId',
  minorCategoryIds: 'MinorCategoryId',
  supplierIds: 'SupplierId',
};

export const classColumns = [
  text('DepartmentName', 'analysis.Department'),
  text('CategoryName', 'analysis.Category'),
  text('SubCategoryName', 'analysis.SubCategory'),
  text('MinorCategoryName', 'analysis.MinorCategory'),
];

export const classNames = (row: AnalysisRow): AnalysisRow => ({
  DimDeptName: row.DepartmentName,
  DimCatName: row.CategoryName,
  DimSubCatName: row.SubCategoryName,
  DimMinorCatName: row.MinorCategoryName,
});

export const salesRow: NonNullable<AnalysisReport['toRow']> = (row, { view, group }) => ({
  ...row,
  DimId: row[IDS[idFilterOf(view)]!],
  DimName: row[NAMES[view]!],
  DimDeptName: row.DepartmentName,
  DimCatName: row.CategoryId ? row.Category : undefined,
  DimSubCatName: row.SubCategory,
  GrpName: group && row[NAMES[group]!],
  Department: row.DepartmentName,
});

export const salesViews: Pick<
  AnalysisReport,
  'filters' | 'viewParam' | 'rowIds' | 'views' | 'groups' | 'groupsOf' | 'measures'
> = {
  filters: [...PLACE_FILTERS, ...CLASS_FILTERS, 'supplierIds'],
  viewParam: 'basedOnTypeId',
  rowIds: IDS,
  views: { department: 1, category: 2, subCategory: 3, minorCategory: 4, supplier: 5 },
  groups: { supplier: 1, department: 2, category: 3 },
  groupsOf: (view) => (view === 'supplier' ? ['department', 'category'] : ['supplier']),
  measures: [
    { id: 1, label: 'analysis.QTY' },
    { id: 2, label: 'analysis.NetSaleAmt' },
  ],
};

export const soldItemColumns = [
  text('ItemCode'),
  text('BarCode', 'analysis.Barcode'),
  text('ItemName'),
  text('Department'),
  text('Category'),
  text('SubCategory'),
  text('MinorCategory'),
  text('Supplier'),
  { ...price('AverageCostPrice'), label: 'analysis.AvgCost' },
  { ...price('CurrentSalePrice'), label: 'analysis.CurrentSalesPrice' },
];
