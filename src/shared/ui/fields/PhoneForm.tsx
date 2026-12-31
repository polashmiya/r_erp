import { ConfigProvider } from 'antd';
import type { ReactNode } from 'react';
import { touchTheme } from '@/shared/theme/tokens';
import { PhoneFormContext } from './phone-form';

export function PhoneForm({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <PhoneFormContext.Provider value={active}>
      <ConfigProvider theme={active ? touchTheme : undefined}>{children}</ConfigProvider>
    </PhoneFormContext.Provider>
  );
}
