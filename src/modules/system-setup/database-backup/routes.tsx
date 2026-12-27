import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { BACKUP_LOCATION } from './constants';

export const databaseBackupRoutes: RouteObject[] = [
  {
    path: BACKUP_LOCATION,
    handle: { feature: BACKUP_LOCATION },
    lazy: lazyPage(() => import('./pages/BackupPage'), 'BackupPage'),
  },
];
