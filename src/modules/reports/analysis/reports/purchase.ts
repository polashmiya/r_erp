import { ANALYSIS_API } from '../constants';
import type { AnalysisReport, Dimension } from '../types';

const classes: Dimension[] = ['department', 'category', 'subCategory', 'minorCategory', 'item'];

const groupsOf: Partial<Record<Dimension, Dimension[]>> = {
  document: ['supplier', ...classes, 'user'],
  supplier: [...classes, 'user'],
  user: ['supplier', ...classes],
};

export const purchaseViews: Pick<AnalysisReport, 'users' | 'views' | 'groups' | 'groupsOf'> = {
  users: ANALYSIS_API.purchaseUsers,
  views: {
    document: 1,
    supplier: 2,
    department: 3,
    category: 4,
    subCategory: 5,
    minorCategory: 6,
    item: 7,
    user: 8,
  },
  groups: {
    supplier: 1,
    department: 2,
    category: 3,
    subCategory: 4,
    minorCategory: 5,
    item: 6,
    user: 7,
    document: 8,
  },
  groupsOf: (view) => groupsOf[view] ?? ['supplier', 'user', 'document'],
};
