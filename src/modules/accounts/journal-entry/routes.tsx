import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  JOURNAL_APPROVAL,
  JOURNAL_CREATE,
  JOURNAL_EDIT,
  JOURNAL_LOCATION,
  JOURNAL_PENDING,
} from './constants';

const handle = { feature: JOURNAL_LOCATION };

export const journalEntryRoutes: RouteObject[] = [
  {
    path: JOURNAL_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/JournalListPages'), 'PostedListPage'),
  },
  {
    path: JOURNAL_PENDING,
    handle,
    lazy: lazyPage(() => import('./pages/JournalListPages'), 'PendingListPage'),
  },
  {
    path: JOURNAL_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/VoucherFormPages'), 'VoucherCreatePage'),
  },
  {
    path: JOURNAL_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/VoucherFormPages'), 'VoucherEditPage'),
  },
  {
    path: JOURNAL_APPROVAL,
    handle: { feature: JOURNAL_APPROVAL },
    lazy: lazyPage(() => import('./pages/JournalApprovalPage'), 'JournalApprovalPage'),
  },
];
