import type { MouseEvent } from 'react';

export const inControl = (event: MouseEvent) =>
  !!(event.target as HTMLElement).closest('a, button, input, label, .ant-checkbox-wrapper');
