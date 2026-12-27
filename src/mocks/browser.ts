import { setupWorker } from 'msw/browser';
import type { MockMode } from '@/config/env';
import { proposedHandlers, sessionHandlers } from './auth-handlers';
import { legacyAntiforgeryHandler } from './legacy-antiforgery';

const LEGACY_LOGIN = '/__legacy/Account/Login';
const UNAUTHORIZED = 401;

export async function startMocks(mode: Exclude<MockMode, 'off'>) {
  const handlers =
    mode === 'session'
      ? [...proposedHandlers, ...sessionHandlers]
      : [legacyAntiforgeryHandler, ...proposedHandlers];
  const worker = setupWorker(...handlers);
  worker.events.on('response:bypass', ({ response }) => {
    if (response.status === UNAUTHORIZED) window.location.assign(LEGACY_LOGIN);
  });
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
}
