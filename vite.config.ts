/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import type { IncomingMessage } from 'node:http';
import { fileURLToPath, URL } from 'node:url';
import { msw } from 'msw/vite';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

const BACKEND_PATHS = '^/(?:[A-Z]|health)';
const LEGACY_PREFIX = '/__legacy';
const LOGIN_PAGE = '/Account/Login';

const isPageLoad = (req: IncomingMessage) =>
  req.method === 'GET' && (req.headers.accept ?? '').includes('text/html');

function backendProxy(target: string): Record<string, ProxyOptions> {
  const shared = { target, changeOrigin: true, autoRewrite: true, cookieDomainRewrite: '' };
  return {
    [`^${LEGACY_PREFIX}/`]: {
      ...shared,
      rewrite: (path) => path.slice(LEGACY_PREFIX.length),
      bypass: (req, res) => {
        if (!res || !isPageLoad(req)) return undefined;
        res.writeHead(302, { Location: LOGIN_PAGE }).end();
        return req.url;
      },
    },
    [BACKEND_PATHS]: {
      ...shared,
      bypass: (req) => (isPageLoad(req) ? '/index.html' : undefined),
    },
  };
}

const vendorChunks = (names: string) => new RegExp(`[\\/]node_modules[\\/](${names})[\\/]`);

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET;

  return {
    plugins: [react(), command === 'serve' && msw({ mode: 'worker-only' })],
    cacheDir: env.VITE_CACHE_DIR || undefined,
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: target ? backendProxy(target) : undefined,
    },
    preview: {
      port: 4173,
      strictPort: true,
      proxy: target ? backendProxy(target) : undefined,
    },
    build: {
      chunkSizeWarningLimit: 700,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'react', test: vendorChunks('react|react-dom|react-router|scheduler') },
              { name: 'antd', test: vendorChunks('antd|@ant-design|@rc-component|rc-[a-z-]+') },
              { name: 'data', test: vendorChunks('@tanstack|zustand|axios|i18next|react-i18next') },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: false,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: false,
    },
  };
});
