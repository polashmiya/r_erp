import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { APPROVALS, STOCK_CHANGES } from './constants';

const changePages = () => import('./pages/ChangePages');
const approvalPages = () => import('./pages/ApprovalPages');

const { itemDispose, stockAdjustment } = STOCK_CHANGES;
const { itemDisposeApproval, stockAdjustmentApproval } = APPROVALS;
const dispose = { feature: itemDispose.list };
const adjustment = { feature: stockAdjustment.list };
const disposeApproval = { feature: itemDisposeApproval.list };
const adjustmentApproval = { feature: stockAdjustmentApproval.list };

export const stockChangeRoutes: RouteObject[] = [
  { path: itemDispose.list, handle: dispose, lazy: lazyPage(changePages, 'DisposeListPage') },
  { path: itemDispose.create, handle: dispose, lazy: lazyPage(changePages, 'DisposeCreatePage') },
  { path: itemDispose.edit, handle: dispose, lazy: lazyPage(changePages, 'DisposeEditPage') },
  { path: itemDispose.view, handle: dispose, lazy: lazyPage(changePages, 'DisposeViewPage') },
  {
    path: stockAdjustment.list,
    handle: adjustment,
    lazy: lazyPage(changePages, 'AdjustmentListPage'),
  },
  {
    path: stockAdjustment.create,
    handle: adjustment,
    lazy: lazyPage(changePages, 'AdjustmentCreatePage'),
  },
  {
    path: stockAdjustment.edit,
    handle: adjustment,
    lazy: lazyPage(changePages, 'AdjustmentEditPage'),
  },
  {
    path: stockAdjustment.view,
    handle: adjustment,
    lazy: lazyPage(changePages, 'AdjustmentViewPage'),
  },
  {
    path: itemDisposeApproval.list,
    handle: disposeApproval,
    lazy: lazyPage(approvalPages, 'DisposeApprovalListPage'),
  },
  {
    path: itemDisposeApproval.view,
    handle: disposeApproval,
    lazy: lazyPage(approvalPages, 'DisposeApprovalViewPage'),
  },
  {
    path: stockAdjustmentApproval.list,
    handle: adjustmentApproval,
    lazy: lazyPage(approvalPages, 'AdjustmentApprovalListPage'),
  },
  {
    path: stockAdjustmentApproval.view,
    handle: adjustmentApproval,
    lazy: lazyPage(approvalPages, 'AdjustmentApprovalViewPage'),
  },
];
