import '@/shared/styles/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { appResources } from '@/app/i18n';
import { env } from '@/config/env';
import { initI18n } from '@/shared/i18n';

async function start() {
  if (import.meta.env.DEV && env.mocks !== 'off') {
    const { startMocks } = await import('@/mocks/browser');
    await startMocks(env.mocks);
  }
  initI18n(appResources);
  const { App } = await import('@/app/App');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
