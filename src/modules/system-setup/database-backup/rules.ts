import dayjs from 'dayjs';
import {
  BACKUP_FILE_EXTENSION,
  BACKUP_FILE_NAME,
  BACKUP_FILE_NAME_MAX,
  BACKUP_STAMP_FORMAT,
  BACKUP_TYPES,
  SIMPLE_RECOVERY,
} from './constants';
import type { BackupDatabaseDto, BackupSetupDto, BackupStartRequestDto, BackupType } from './types';

export const backupTypesFor = (database?: BackupDatabaseDto): BackupType[] =>
  BACKUP_TYPES.filter((type) => type !== 'LOG' || database?.RecoveryModel !== SIMPLE_RECOVERY);

export const backupFileName = (database: string, type: BackupType, at = dayjs()) =>
  [database.replace(/[^A-Za-z0-9_-]/g, '_'), type, at.format(BACKUP_STAMP_FORMAT)].join('_');

const withoutExtension = (name: string) =>
  name.trim().toLowerCase().endsWith(BACKUP_FILE_EXTENSION)
    ? name.trim().slice(0, -BACKUP_FILE_EXTENSION.length)
    : name.trim();

export function isBackupFileName(value: string) {
  const name = withoutExtension(value);
  return name.length <= BACKUP_FILE_NAME_MAX && BACKUP_FILE_NAME.test(name);
}

export function newBackup(setup: BackupSetupDto): Partial<BackupStartRequestDto> {
  const database = setup.Databases.find((row) => row.CanBackup)?.Name;
  return {
    DatabaseName: database,
    BackupType: 'FULL',
    Destination: setup.Destinations[0]?.Key,
    FileName: database && backupFileName(database, 'FULL'),
  };
}
