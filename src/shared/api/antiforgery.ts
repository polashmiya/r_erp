import axios from 'axios';
import { appConfig } from '@/config/app.config';
import { env } from '@/config/env';
import { unwrap } from './unwrap';
import { ANTIFORGERY_URL } from './urls';

export const ajaxHeaders = {
  'X-Requested-With': 'XMLHttpRequest',
  Accept: 'application/json',
};

export interface AntiforgeryToken {
  token: string;
  headerName: string;
}

const DEFAULT_HEADER = 'RequestVerificationToken';

let current: Promise<AntiforgeryToken> | null = null;

async function fetchToken(): Promise<AntiforgeryToken> {
  const response = await axios.get(ANTIFORGERY_URL, {
    baseURL: env.apiOrigin,
    withCredentials: true,
    timeout: appConfig.requestTimeout,
    headers: ajaxHeaders,
  });
  const data = unwrap<{ Token: string; HeaderName?: string }>(response.data);
  return { token: data.Token, headerName: data.HeaderName || DEFAULT_HEADER };
}

export const antiforgery = {
  get(): Promise<AntiforgeryToken> {
    current ??= fetchToken().catch((error: unknown) => {
      current = null;
      throw error;
    });
    return current;
  },
  refresh(): Promise<AntiforgeryToken> {
    current = null;
    return antiforgery.get();
  },
  clear() {
    current = null;
  },
};
