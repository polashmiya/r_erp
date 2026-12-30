import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageStore } from '@/shared/i18n';
import { useBu } from '@/shared/session';
import { PrintSheet } from '@/shared/ui';
import { amountInWords } from '@/shared/utils';
import { PrintTable, type PrintColumn } from './PrintTable';

const SIGNATURES = ['preparedBy', 'checkedBy', 'authorisedBy'];

export type PrintField = [label: string, value: ReactNode];

export interface DocumentPrintProps<Line> {
  code: string;
  title: string;
  place: (string | null | undefined)[];
  info: PrintField[];
  columns: PrintColumn<Line>[];
  lines: Line[];
  amount?: number;
  remarks?: string | null;
  sums: PrintField[];
  onDone: () => void;
}

export function DocumentPrint<Line>({
  code,
  title,
  place,
  info,
  columns,
  lines,
  amount,
  remarks,
  sums,
  onDone,
}: DocumentPrintProps<Line>) {
  const { t } = useTranslation();
  const language = useLanguageStore((state) => state.language);
  const bu = useBu();

  return (
    <PrintSheet title={code} onDone={onDone}>
      <header>
        <h1>{bu.name}</h1>
        <p>{place.filter(Boolean).join(' · ')}</p>
        <h2>{title}</h2>
      </header>
      <dl>
        {info.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
          </div>
        ))}
      </dl>
      <PrintTable columns={columns} lines={lines} />
      <section className="erp-print__end">
        <div>
          {amount !== undefined && (
            <p>
              <b>{t('document.inWords')}:</b> {amountInWords(amount, language)}
            </p>
          )}
          {remarks && (
            <p>
              <b>{t('document.remarks')}:</b> {remarks}
            </p>
          )}
        </div>
        <dl>
          {sums.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <footer>
        {SIGNATURES.map((role) => (
          <span key={role}>{t(`document.${role}`)}</span>
        ))}
      </footer>
    </PrintSheet>
  );
}
