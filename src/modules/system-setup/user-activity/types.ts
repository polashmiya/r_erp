import type { ListFilters } from '@/shared/hooks';

export interface ActivityCountDto {
  label: string;
  value: number;
}

export interface ActivityUserCountDto {
  userId: number;
  userName: string;
  totalCount: number;
}

export interface ActivityRowDto {
  activityLogID: number;
  userId: number | null;
  userLoginId: string | null;
  userName: string | null;
  eventType: string;
  activityType: string | null;
  moduleName: string | null;
  screenName: string | null;
  actionName: string | null;
  description: string | null;
  referenceType: string | null;
  referenceID: number | null;
  referenceNo: string | null;
  oldValue: string | null;
  newValue: string | null;
  deviceName: string | null;
  deviceIPAddress: string | null;
  browserName: string | null;
  deviceType: string | null;
  activityDate: string;
  activityTime: string;
  durationSeconds: number | null;
  isSuccess: boolean;
  errorMessage: string | null;
}

export interface ActivityReportDto {
  summary: { totalActivity: number; activeUsers: number };
  userWise: ActivityUserCountDto[];
  eventWise: ActivityCountDto[];
  screenWise: ActivityCountDto[];
  reportWise: ActivityCountDto[];
  details: ActivityRowDto[];
  totalRecords: number;
}

export interface ActivityUserDto {
  Value: number;
  Label: string;
  Code: string;
}

export interface ActivityFilters extends ListFilters {
  user: string | null;
  event: string | null;
  from: string | null;
  to: string | null;
}

export type ActivitySort = 'date' | 'user' | 'event' | 'module' | 'screen' | 'action' | 'reference';
