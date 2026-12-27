import type { ReactNode } from 'react';
import { DescriptionList, DetailSection } from '@/shared/ui';

export type DetailRow = [label: string, value: ReactNode, kind?: 'wide' | 'code'];

export function DetailsCard({ title, rows }: { title: string; rows: DetailRow[] }) {
  return (
    <DetailSection title={title}>
      <DescriptionList
        items={rows.map(([label, value, kind]) => ({
          key: label,
          label,
          value,
          wide: kind === 'wide',
          code: kind === 'code',
        }))}
      />
    </DetailSection>
  );
}
