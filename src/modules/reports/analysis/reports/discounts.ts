import {
  date,
  idFilterOf,
  money,
  percent,
  price,
  quantity,
  shareOf,
  stock,
  text,
} from '../columns';
import { ANALYSIS_API, CLASS_FILTERS, PLACE_FILTERS } from '../constants';
import type { AnalysisColumn, AnalysisReport, Dimension, FilterKey } from '../types';

const NAMES: Partial<Record<Dimension, string>> = {
  document: 'DiscountName',
  department: 'DepartmentName',
  category: 'CategoryName',
  subCategory: 'SubCategoryName',
  minorCategory: 'MinorCategoryName',
  item: 'ItemName',
  supplier: 'SupplierName',
  customer: 'CustomerName',
};
const IDS: Partial<Record<FilterKey, string>> = {
  documentIds: 'DiscountId',
  departmentIds: 'DepartmentId',
  categoryIds: 'CategoryId',
  subCategoryIds: 'SubCategoryId',
  minorCategoryIds: 'MinorCategoryId',
  itemIds: 'ItemId',
  supplierIds: 'SupplierId',
  customerIds: 'CustomerId',
};

const main = (column: AnalysisColumn): AnalysisColumn => ({ ...column, isMain: true });
const optional = (column: AnalysisColumn): AnalysisColumn => ({ ...column, isOptional: true });

const contributions = [money('SupplierContribution'), money('InternalContribution')];
const discount = [text('DiscountBy'), stock('DiscountValue')];
const discountName = [text('DiscountNo'), text('DiscountName')];
const itemName = [text('ItemCode'), text('ItemName')];
const place = [
  text('DepartmentName', 'analysis.Department'),
  text('CategoryName', 'analysis.Category'),
  text('SubCategoryName', 'analysis.SubCategory'),
  text('MinorCategoryName', 'analysis.MinorCategory'),
  text('SupplierName', 'analysis.Supplier'),
];

const base: Pick<
  AnalysisReport,
  'rowIds' | 'toRow' | 'groups' | 'groupsOf' | 'measures' | 'documents'
> = {
  documents: {
    key: 'discount',
    url: ANALYSIS_API.discounts,
    param: 'discountIds',
    field: 'DiscountNo',
    within: ['branchIds', 'warehouseIds'],
  },
  rowIds: IDS,
  toRow: (row, { view }) => ({
    ...row,
    DimId: row[IDS[idFilterOf(view)]!],
    DimName: row[NAMES[view]!],
    DimDeptName: row.DepartmentName,
    DimCatName: row.CategoryName,
    DimSubCatName: row.SubCategoryName,
    DimMinorCatName: row.MinorCategoryName,
  }),
  groups: {},
  groupsOf: () => [],
  measures: [],
};

const sales: Omit<AnalysisReport, 'key' | 'fileName' | 'url'> = {
  ...base,
  filters: [
    ...PLACE_FILTERS,
    'documentIds',
    'supplierIds',
    'customerIds',
    ...CLASS_FILTERS,
    'itemIds',
  ],
  views: {
    document: 0,
    department: 1,
    category: 2,
    subCategory: 3,
    minorCategory: 4,
    item: 5,
    supplier: 6,
    customer: 7,
  },
  documentColumns: [
    text('DiscountNo'),
    text('DiscountStatus', 'analysis.Status'),
    date('DiscountStartDate', 'analysis.StartDate'),
    date('DiscountEndDate', 'analysis.EndDate'),
    ...discount,
  ],
  itemColumns: [text('ItemCode'), text('SupplierName', 'analysis.Supplier')],
  amountColumns: [
    stock('Transactions'),
    optional(stock('UniqueCustomers')),
    quantity('Qty'),
    money('Gross'),
    money('DiscountAmt'),
    main(money('Net')),
    percent('DiscPercentage', ({ DiscountAmt, Gross }) => shareOf(DiscountAmt!, Gross!)),
    ...contributions.map(optional),
  ],
  detailColumns: [
    text('InvoiceNo'),
    date('TransactionDate'),
    text('BranchName'),
    text('WarehouseName', 'analysis.Warehouse'),
    ...discountName,
    ...discount,
    ...itemName,
    ...place,
    text('CustomerName'),
    quantity('Quantity'),
    price('SalePrice'),
    money('GrossSale', 'analysis.Gross'),
    money('DiscountAmount', 'analysis.DiscountAmt'),
    ...contributions.map(optional),
    main(money('NetSales', 'analysis.Net')),
  ],
};

const discounts: AnalysisReport = {
  ...base,
  key: 'discounts',
  fileName: 'Discounts',
  url: ANALYSIS_API.productDiscount,
  reportTypeId: 1,
  dates: 'none',
  filters: [...PLACE_FILTERS, 'documentIds'],
  views: { document: 0 },
  documentColumns: [text('DiscountNo'), text('Status'), date('StartDate'), date('EndDate')],
  amountColumns: [main(quantity('ItemsEnrolled'))],
  detailColumns: [
    ...discountName,
    text('Status'),
    ...itemName,
    ...place,
    price('RegularPrice'),
    ...discount,
    main(price('DiscountedPrice')),
    price('DiscountAmountPerUnit'),
    ...contributions.map(({ field }) => price(field)),
    date('StartDate'),
    date('EndDate'),
  ],
};

const productSales: AnalysisReport = {
  ...sales,
  key: 'productSales',
  fileName: 'ProductDiscountSales',
  url: ANALYSIS_API.productDiscount,
  reportTypeId: 2,
  hasUnsold: true,
};

const specialSales: AnalysisReport = {
  ...sales,
  documents: { ...base.documents!, url: ANALYSIS_API.specialDiscounts },
  key: 'specialSales',
  fileName: 'SpecialDiscountSales',
  url: ANALYSIS_API.specialDiscount,
  invoices: [
    text('InvoiceNo'),
    date('TransactionDate'),
    text('BranchName'),
    text('CustomerCode'),
    text('CustomerName'),
    quantity('Quantity'),
    money('GrossSale', 'analysis.Gross'),
    money('DiscountAmount', 'analysis.DiscountAmt'),
    main(money('NetSales', 'analysis.Net')),
  ],
};

const contribution: AnalysisReport = {
  ...base,
  key: 'contribution',
  fileName: 'SupplierContribution',
  url: ANALYSIS_API.productDiscount,
  reportTypeId: 3,
  hasUnsold: true,
  filters: [...PLACE_FILTERS, 'documentIds', 'supplierIds'],
  views: { supplier: 1, document: 0 },
  documentColumns: [text('DiscountNo')],
  amountColumns: [
    stock('ItemCount'),
    quantity('Qty'),
    money('Gross'),
    money('DiscountAmt'),
    money('NetSales', 'analysis.Net'),
    main(contributions[0]!),
    contributions[1]!,
  ],
  detailColumns: [
    text('SupplierName', 'analysis.Supplier'),
    ...discountName,
    ...discount,
    ...itemName,
    quantity('Quantity'),
    price('SalePrice'),
    money('GrossSale', 'analysis.Gross'),
    money('DiscountAmount', 'analysis.DiscountAmt'),
    money('NetSales', 'analysis.Net'),
    main(contributions[0]!),
    contributions[1]!,
  ],
};

const balance: AnalysisReport = {
  ...base,
  key: 'contributionBalance',
  fileName: 'SupplierContributionBalance',
  url: ANALYSIS_API.productDiscount,
  reportTypeId: 4,
  dates: 'asOf',
  isSummaryOnly: true,
  filters: [...PLACE_FILTERS, 'supplierIds'],
  views: { supplier: 0 },
  amountColumns: [
    text('SupplierCode'),
    quantity('Qty'),
    money('Gross'),
    money('DiscountAmt'),
    money('Net'),
    contributions[1]!,
    contributions[0]!,
    money('Adjustment'),
    main(money('Balance')),
  ],
  detailColumns: [],
};

export const discountReports = [discounts, productSales, specialSales, contribution, balance];
