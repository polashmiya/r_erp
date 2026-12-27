import type { ListFilters } from '@/shared/hooks';
import type { BACKUP_TYPES } from './constants';

export type BackupType = (typeof BACKUP_TYPES)[number];

export type BackupStatus = 'Running' | 'Verified' | 'Failed' | 'Cancelled';

export interface BackupDatabaseDto {
  Name: string;
  RecoveryModel: string;
  CanBackup: boolean;
  SizeMb: number | null;
  Reason: string | null;
}

export interface BackupDestinationDto {
  Key: string;
  Label: string;
  Path: string;
  Note: string;
  Downloads: boolean;
  ReadAccessible: boolean;
  SqlStream: boolean;
}

export interface BackupSetupDto {
  ServerName: string;
  Engine: string;
  CompressionSupported: boolean;
  CopyOnly: boolean;
  RetentionDays: number;
  Databases: BackupDatabaseDto[];
  Destinations: BackupDestinationDto[];
}

export interface BackupEstimateDto {
  EstimatedSizeBytes: number | null;
  EstimatedSeconds: number | null;
  FromHistory: boolean;
}

export interface BackupStartRequestDto {
  DatabaseName: string;
  BackupType: BackupType;
  Destination: string;
  FileName: string;
}

export interface BackupHistoryItemDto {
  BackupId: number;
  DatabaseName: string;
  BackupType: BackupType;
  Destination: string;
  FileName: string;
  FilePath: string | null;
  FileSizeBytes: number | null;
  Status: BackupStatus;
  IsVerified: boolean;
  ErrorMessage: string | null;
  CreatedBy: string;
  CreatedAt: string;
  DurationSeconds: number | null;
}

export interface BackupJobDto {
  BackupId: number;
  DatabaseName: string;
  BackupType: BackupType;
  Destination: string;
  FileName: string;
  FilePath: string | null;
  FileSizeBytes: number | null;
  Status: BackupStatus;
  Stage: string | null;
  Percent: number;
  IsVerified: boolean;
  ErrorMessage: string | null;
  Remarks: string | null;
  CreatedBy: string;
  StartedAt: string | null;
  CompletedAt: string | null;
  ElapsedSeconds: number | null;
  DurationSeconds: number | null;
  CanDownload: boolean;
}

export interface BackupStatsDto {
  TotalBackups: number;
  VerifiedBackups: number;
  FailedBackups: number;
  CancelledBackups: number;
  TotalSizeBytes: number;
  LastBackupAt: string | null;
}

export interface BackupFilters extends ListFilters {
  type: string | null;
  createdBy: string | null;
  from: string | null;
  to: string | null;
}

export type BackupView = 'all' | Exclude<BackupStatus, 'Running'>;
