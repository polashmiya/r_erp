import { text } from '../columns';
import type { AnalysisReport, Dimension } from '../types';

const dimensions: Dimension[] = [
  'department',
  'category',
  'subCategory',
  'minorCategory',
  'supplier',
  'item',
];

export const stockViews: Pick<AnalysisReport, 'views' | 'groups' | 'groupsOf' | 'itemColumns'> = {
  views: {
    document: 1,
    department: 2,
    category: 3,
    subCategory: 4,
    minorCategory: 5,
    supplier: 6,
    item: 7,
  },
  groups: {
    department: 1,
    category: 2,
    subCategory: 3,
    minorCategory: 4,
    supplier: 5,
    item: 6,
  },
  groupsOf: (view) => dimensions.filter((dimension) => dimension !== view),
  itemColumns: [text('ItemCode'), text('Barcode')],
};

export const monthViews = { category: 2, department: 1, subCategory: 3, supplier: 4 };

export const itemFields = [
  text('Barcode'),
  text('ItemName'),
  text('Category'),
  text('SubCategory'),
  text('MinorCategory'),
  text('Supplier'),
];
