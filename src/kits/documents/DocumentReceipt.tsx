import { useTranslation } from 'react-i18next';
import { useBu } from '@/shared/session';
import { PrintSheet } from '@/shared/ui';
import { formatDateTime } from '@/shared/utils';
import type { PrintField } from './DocumentPrint';

export interface ReceiptLine {
  key: string | number;
  name: string;
  detail: string;
  amount: string;
}

export interface DocumentReceiptProps {
  code: string;
  title: string;
  place: (string | null | undefined)[];
  info: PrintField[];
  lines: ReceiptLine[];
  sums: PrintField[];
  onDone: () => void;
}

export function DocumentReceipt({
  code,
  title,
  place,
  info,
  lines,
  sums,
  onDone,
}: DocumentReceiptProps) {
  const { t } = useTranslation();
  const bu = useBu();

  const fields = (items: PrintField[]) => (
    <dl>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <PrintSheet title={code} receipt onDone={onDone}>
      <header>
        <h1>{bu.name}</h1>
        <p>{place.filter(Boolean).join(' · ')}</p>
        <h2>{title}</h2>
      </header>
      {fields(info)}
      <ol>
        {lines.map((line) => (
          <li key={line.key}>
            <b>{line.name}</b>
            <span>{line.detail}</span>
            <span className="is-num">{line.amount}</span>
          </li>
        ))}
      </ol>
      {fields(sums)}
      <p>{t('document.printedAt', { time: formatDateTime(new Date()) })}</p>
    </PrintSheet>
  );
}
