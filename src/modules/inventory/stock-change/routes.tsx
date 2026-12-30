import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { APPROVALS, STOCK_CHANGES } from './constants';

const changePages = () => import('./pages/ChangePages');
const approvalPages = () => import('./pages/ApprovalPages');

const { itemDispose } = STOCK_CHANGES;
const { itemDisposeApproval } = APPROVALS;
const dispose = { feature: itemDispose.list };
const disposeApproval = { feature: itemDisposeApproval.list };

export const stockChangeRoutes: RouteObject[] = [
  { path: itemDispose.list, handle: dispose, lazy: lazyPage(changePages, 'DisposeListPage') },
  { path: itemDispose.create, handle: dispose, lazy: lazyPage(changePages, 'DisposeCreatePage') },
  { path: itemDispose.edit, handle: dispose, lazy: lazyPage(changePages, 'DisposeEditPage') },
  { path: itemDispose.view, handle: dispose, lazy: lazyPage(changePages, 'DisposeViewPage') },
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
];
