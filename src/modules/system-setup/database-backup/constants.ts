const base = '/SystemSetup/Backup';

export const BACKUP_LOCATION = `${base}/Index`;

export const BACKUP_API = {
  setup: `${base}/GetBackupSetup`,
  estimate: `${base}/GetBackupEstimate`,
  start: `${base}/StartBackup`,
  status: `${base}/GetBackupStatus`,
  active: `${base}/GetActiveBackup`,
  cancel: `${base}/CancelBackup`,
  history: `${base}/GetBackupHistory`,
  stats: `${base}/GetBackupStats`,
  creators: `${base}/GetBackupCreators`,
  download: `${base}/DownloadBackup`,
};

export const BACKUP_TYPES = ['FULL', 'DIFF', 'LOG'] as const;

export const SIMPLE_RECOVERY = 'SIMPLE';

export const BACKUP_POLL_MS = 1000;

export const BACKUP_EXPORT_PAGE_SIZE = 10000;

export const BACKUP_EXPORT_FILE = 'BackupHistory';

export const BACKUP_FILE_EXTENSION = '.bak';

export const BACKUP_FILE_NAME_MAX = 120;

export const BACKUP_FILE_NAME = /^[A-Za-z0-9](?!.*\.\.)[A-Za-z0-9 _.()-]*(?<!\.)$/;

export const BACKUP_STAMP_FORMAT = 'YYYYMMDD_HHmmss';
