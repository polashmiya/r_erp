import { expect, test, type Page } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const PAGE_URL = '/SystemSetup/Backup/Index';
const HISTORY_URL = '**/SystemSetup/Backup/GetBackupHistory?*';
const BACKUP_URL = '**/SystemSetup/Backup/*';
const OPERATOR = 'backup';
const FAKE_ID = 999999990;
const NEW_ID = FAKE_ID + 2;

const DONE = {
  BackupId: FAKE_ID,
  DatabaseName: 'ZztShop',
  BackupType: 'FULL',
  Destination: 'local',
  FileName: 'ZztShop_FULL_20260102_030405.bak',
  FilePath: 'D:\\ZztBackup\\ZztShop_FULL_20260102_030405.bak',
  FileSizeBytes: 1610612736,
  Status: 'Verified',
  Stage: 'finalize',
  Percent: 100,
  IsVerified: true,
  ErrorMessage: null,
  Remarks: null,
  CreatedBy: 'ZZT operator',
  CreatedAt: '2026-01-02T03:04:05',
  StartedAt: '2026-01-02T03:04:05',
  CompletedAt: '2026-01-02T03:06:10',
  ElapsedSeconds: 125,
  DurationSeconds: 125,
  CanDownload: true,
};

const FAILED = {
  ...DONE,
  BackupId: FAKE_ID + 1,
  FileName: 'ZztShop_DIFF_20260101_030405.bak',
  BackupType: 'DIFF',
  FileSizeBytes: null,
  Status: 'Failed',
  IsVerified: false,
  ErrorMessage: 'ZZT disk is full.',
  CanDownload: false,
};

const SETUP = {
  ServerName: 'ZZT-SQL',
  Engine: 'SQL Server',
  CompressionSupported: true,
  CopyOnly: true,
  RetentionDays: 7,
  Databases: [
    { Name: 'ZztShop', RecoveryModel: 'SIMPLE', CanBackup: true, SizeMb: 5120, Reason: null },
    { Name: 'ZztOther', RecoveryModel: 'FULL', CanBackup: false, SizeMb: null, Reason: null },
  ],
  Destinations: [
    {
      Key: 'local',
      Label: 'This computer',
      Path: 'D:\\ZztBackup',
      Note: '',
      Downloads: true,
      ReadAccessible: true,
      SqlStream: false,
    },
  ],
};

async function fakeBackupServer(page: Page) {
  const started: unknown[] = [];
  let polls = 0;
  const running = { ...DONE, BackupId: NEW_ID, Status: 'Running', CanDownload: false, Percent: 40 };
  const job = (id: string | null) => {
    if (id !== String(NEW_ID)) return id === String(FAILED.BackupId) ? FAILED : DONE;
    polls += 1;
    return polls > 1
      ? { ...DONE, BackupId: NEW_ID }
      : { ...running, Stage: 'backup', FileSizeBytes: null, CompletedAt: null };
  };

  await page.context().route(BACKUP_URL, async (route) => {
    const url = new URL(route.request().url());
    const answers: Record<string, () => unknown> = {
      GetBackupSetup: () => SETUP,
      GetBackupEstimate: () => ({
        EstimatedSizeBytes: 1610612736,
        EstimatedSeconds: 120,
        FromHistory: true,
      }),
      GetActiveBackup: () => null,
      GetBackupStats: () => ({
        TotalBackups: 2,
        VerifiedBackups: 1,
        FailedBackups: 1,
        CancelledBackups: 0,
        TotalSizeBytes: 1610612736,
        LastBackupAt: DONE.CompletedAt,
      }),
      GetBackupCreators: () => [DONE.CreatedBy],
      GetBackupHistory: () => ({ Items: [DONE, FAILED], TotalCount: 2, Page: 1, PageSize: 25 }),
      GetBackupStatus: () => job(url.searchParams.get('id')),
      StartBackup: () => {
        started.push(route.request().postDataJSON());
        return running;
      },
    };
    const answer = answers[url.pathname.split('/').at(-1) ?? ''];
    if (!answer) return route.fallback();
    return route.fulfill({ json: { success: true, message: 'ZZT', data: answer() } });
  });
  return started;
}

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('Database Backup on the real server: an account that is not the operator is told so', async ({
  page,
}) => {
  await signIn(page, OPERATOR);
  const answer = page.waitForResponse(HISTORY_URL);
  await page.goto(PAGE_URL);
  test.skip((await answer).ok(), 'This account is a backup operator');
  await expect(page.getByText('This account cannot use backups')).toBeVisible();
  await expect(page.getByRole('button', { name: 'New backup' })).toBeDisabled();
});

test('Database Backup with made-up answers: history, failed job, new backup until download', async ({
  page,
}) => {
  await signIn(page, OPERATOR);
  const started = await fakeBackupServer(page);
  await page.goto(PAGE_URL);

  await page.getByText(FAILED.FileName).click();
  await expect(page.getByRole('dialog').getByText(FAILED.ErrorMessage)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download' })).toHaveCount(0);
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).last().click();

  await page.getByRole('button', { name: 'New backup' }).click();
  const form = page.getByRole('dialog');
  await expect(form.getByText('Transaction log')).toHaveCount(0);
  await expect(form.getByLabel('File name')).toHaveValue(/^ZztShop_FULL_\d{8}_\d{6}$/);
  await form.getByText('Differential').click();
  await expect(form.getByLabel('File name')).toHaveValue(/^ZztShop_DIFF_/);
  await form.getByLabel('File name').fill('zzt/bad');
  await form.getByRole('button', { name: 'Start backup' }).click();
  await expect(form.getByText('Use letters, numbers')).toBeVisible();
  expect(started).toHaveLength(0);
  await form.getByLabel('File name').fill('ZZT test');
  await form.getByRole('button', { name: 'Start backup' }).click();

  await expect(page.getByText('Backing up: 40%')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download' }).click();
  expect((await download).url()).toContain(`/DownloadBackup?id=${NEW_ID}`);
  expect(started).toEqual([
    { DatabaseName: 'ZztShop', BackupType: 'DIFF', Destination: 'local', FileName: 'ZZT test' },
  ]);
});
