import { setupWorker } from 'msw/browser';
import type { MockMode } from '@/config/env';
import { endMockSession, proposedHandlers, sessionHandlers } from './auth-handlers';
import { legacyHandlers } from './legacy';

const UNAUTHORIZED = 401;

export async function startMocks(mode: Exclude<MockMode, 'off'>) {
  const handlers =
    mode === 'session'
      ? [...proposedHandlers, ...sessionHandlers]
      : [...legacyHandlers, ...proposedHandlers];
  const worker = setupWorker(...handlers);
  worker.events.on('response:bypass', ({ response }) => {
    if (response.status === UNAUTHORIZED) endMockSession();
  });
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
}
