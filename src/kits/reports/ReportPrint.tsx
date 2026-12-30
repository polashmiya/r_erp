import type { ReactNode } from 'react';
import { useBu } from '@/shared/session';
import { PrintSheet } from '@/shared/ui';

export function ReportPrint({
  title,
  details,
  landscape,
  onDone,
  children,
}: {
  title: string;
  details: string[];
  landscape?: boolean;
  onDone: () => void;
  children: ReactNode;
}) {
  const bu = useBu();
  return (
    <PrintSheet title={title} landscape={landscape} onDone={onDone}>
      <header>
        <h1>{bu.name}</h1>
        <p>{bu.address}</p>
        <h2>{title}</h2>
        <p>{details.join(' · ')}</p>
      </header>
      {children}
    </PrintSheet>
  );
}
