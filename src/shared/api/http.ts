import axios, { type AxiosRequestConfig } from 'axios';
import { appConfig } from '@/config/app.config';
import { env } from '@/config/env';
import { ajaxHeaders, antiforgery } from './antiforgery';
import { toApiError } from './errors';
import { unwrap } from './unwrap';

declare module 'axios' {
  interface AxiosRequestConfig {
    allowUnauthorized?: boolean;
    retried?: boolean;
  }
}

export type RequestOptions = Pick<
  AxiosRequestConfig,
  'allowUnauthorized' | 'signal' | 'headers' | 'params' | 'timeout'
>;

export const http = axios.create({
  baseURL: env.apiOrigin,
  withCredentials: true,
  timeout: appConfig.requestTimeout,
  headers: ajaxHeaders,
});

let onUnauthorized: () => void = () => undefined;

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

const isWrite = (method?: string) => method === 'post' || method === 'put';

const isEmpty = (body: unknown) => body === undefined || body === null || body === '';

http.interceptors.request.use(async (config) => {
  if (isWrite(config.method)) {
    const { token, headerName } = await antiforgery.get();
    config.headers.set(headerName, token);
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = axios.isAxiosError(error) ? error.config : undefined;
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const body = axios.isAxiosError(error) ? error.response?.data : undefined;

    if (status === 400 && isWrite(request?.method) && !request?.retried && isEmpty(body)) {
      request.retried = true;
      await antiforgery.refresh();
      return http(request);
    }
    if (status === 401 && !request?.allowUnauthorized) onUnauthorized();
    throw toApiError(error);
  },
);

export function get<T>(url: string, params?: object, options?: RequestOptions): Promise<T> {
  return http.get(url, { params, ...options }).then((response) => unwrap<T>(response.data));
}

export function getFile(url: string, params?: object): Promise<Blob> {
  return http
    .get<Blob>(url, { params, responseType: 'blob', timeout: appConfig.uploadTimeout })
    .then((response) => response.data);
}

export function post<T>(url: string, body?: unknown, options?: RequestOptions): Promise<T> {
  return http.post(url, body, options).then((response) => unwrap<T>(response.data));
}

export function put<T>(url: string, body?: unknown, options?: RequestOptions): Promise<T> {
  return http.put(url, body, options).then((response) => unwrap<T>(response.data));
}
