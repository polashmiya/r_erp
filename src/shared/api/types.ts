export interface Envelope<T = unknown> {
  success?: boolean;
  Success?: boolean;
  message?: string;
  Message?: string;
  data?: T;
  Data?: T;
}

export interface Paged<T> {
  Items: T[];
  TotalCount: number;
  Page: number;
  PageSize: number;
  TotalPages: number;
}

export interface FieldErrorData {
  ErrorField?: string | null;
  RemainingAttempts?: number | null;
}
