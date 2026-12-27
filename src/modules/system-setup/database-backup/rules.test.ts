import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import { backupFileName, backupTypesFor, isBackupFileName } from './rules';
import type { BackupDatabaseDto } from './types';

const database = (RecoveryModel: string): BackupDatabaseDto => ({
  Name: 'Shop',
  RecoveryModel,
  CanBackup: true,
  SizeMb: 100,
  Reason: null,
});

describe('backup rules', () => {
  it('offers no log backup for a database in simple recovery', () => {
    expect(backupTypesFor(database('SIMPLE'))).toEqual(['FULL', 'DIFF']);
    expect(backupTypesFor(database('FULL'))).toEqual(['FULL', 'DIFF', 'LOG']);
  });

  it('names the file after the database, the type and the time', () => {
    expect(backupFileName('My Shop', 'FULL', dayjs('2026-01-02T03:04:05'))).toBe(
      'My_Shop_FULL_20260102_030405',
    );
  });

  it('accepts only the names the server accepts', () => {
    expect(isBackupFileName('Shop_FULL (1).bak')).toBe(true);
    expect(isBackupFileName('a'.repeat(120))).toBe(true);
    expect(isBackupFileName('a'.repeat(121))).toBe(false);
    for (const bad of ['', '_shop', 'shop..1', 'shop.', 'shop/1', 'দোকান']) {
      expect(isBackupFileName(bad)).toBe(false);
    }
  });
});
