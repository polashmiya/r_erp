import { useEffect } from 'react';
import { appConfig } from '@/config/app.config';
import { authApi } from './api';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

export function useKeepAlive() {
  useEffect(() => {
    let lastActivity = Date.now();
    const markActive = () => {
      lastActivity = Date.now();
    };
    for (const event of ACTIVITY_EVENTS)
      window.addEventListener(event, markActive, { passive: true });

    const timer = window.setInterval(() => {
      const visible = document.visibilityState === 'visible';
      const active = Date.now() - lastActivity < appConfig.activityWindowMs;
      if (visible && active) void authApi.keepAlive().catch(() => undefined);
    }, appConfig.keepAliveMs);

    return () => {
      window.clearInterval(timer);
      for (const event of ACTIVITY_EVENTS) window.removeEventListener(event, markActive);
    };
  }, []);
}
