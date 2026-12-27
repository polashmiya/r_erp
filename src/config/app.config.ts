export const appConfig = {
  name: 'Retail ERP',
  requestTimeout: 30_000,
  uploadTimeout: 5 * 60_000,
  staleTime: 60_000,
  keepAliveMs: 10 * 60_000,
  activityWindowMs: 10 * 60_000,
  healthCheckMs: 60_000,
  pageSize: 20,
  pageSizes: [10, 20, 50, 100],
  avatarSize: 160,
  avatarMaxBytes: 2 * 1024 * 1024,
  switchBusinessUnitOnServer: false,
} as const;
