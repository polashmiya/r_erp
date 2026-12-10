import type { ComponentType } from 'react';

const RELOAD_KEY = 'retail-erp.chunk-reload';

export function lazyPage<M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M) {
  return async () => {
    try {
      const module = await load();
      sessionStorage.removeItem(RELOAD_KEY);
      return { Component: module[name] as ComponentType };
    } catch (error) {
      if (sessionStorage.getItem(RELOAD_KEY)) throw error;
      sessionStorage.setItem(RELOAD_KEY, '1');
      window.location.reload();
      return new Promise<never>(() => undefined);
    }
  };
}
