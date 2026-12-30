import { Alert, Button, Typography } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppIcon, AppModal, Dropzone } from '@/shared/ui';
import { downloadCsv, formatQuantity } from '@/shared/utils';
import { useFetchByBarcodes } from '../api';
import { stockKeyOf } from '../calculation';
import { LINE_LABELS, REPORT_ROWS, STOCK_CHANGES, type StockChangeKind } from '../constants';
import { mergeCsv, readCsv, type SkippedRow } from '../csv-import';
import type { StockLine, StockSource } from '../types';

interface Report {
  added: number;
  notFound: string[];
  skipped: SkippedRow[];
  error?: string;
}

export function ImportModal({
  kind,
  open,
  source,
  lines,
  onImport,
  onClose,
}: {
  kind: StockChangeKind;
  open: boolean;
  source: StockSource;
  lines: StockLine[];
  onImport: (lines: StockLine[]) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const fetchByBarcodes = useFetchByBarcodes();
  const [isReading, setIsReading] = useState(false);
  const [report, setReport] = useState<Report>();

  const close = () => {
    setReport(undefined);
    onClose();
  };

  const read = async (file?: File) => {
    if (!file) return;
    setIsReading(true);
    try {
      const { quantities, skipped } = readCsv(kind, await file.text());
      const items = quantities.size ? await fetchByBarcodes(source, [...quantities.keys()]) : [];
      const merged = mergeCsv(kind, lines, quantities, items, stockKeyOf(source));
      if (merged.added) onImport(merged.lines);
      setReport({ ...merged, skipped: [...skipped, ...merged.skipped] });
    } catch (error) {
      setReport({
        added: 0,
        notFound: [],
        skipped: [],
        error: messageOf(error, t('master.failed')),
      });
    } finally {
      setIsReading(false);
    }
  };

  const downloadTemplate = () =>
    downloadCsv(
      `${STOCK_CHANGES[kind].exportFile}_Template`,
      [],
      [
        { header: t('stockChange.barcode'), value: () => null },
        { header: t(LINE_LABELS[kind].entered), value: () => null },
      ],
    );

  const rowsOf = (key: string, rows: string[]) =>
    rows.length > 0 && (
      <Alert
        type="warning"
        showIcon
        title={t(key, { count: rows.length })}
        description={
          <div className="erp-stack is-tight">
            {rows.slice(0, REPORT_ROWS).map((row, index) => (
              <span key={index}>{row}</span>
            ))}
            {rows.length > REPORT_ROWS && (
              <span>{t('stockChange.importMore', { count: rows.length - REPORT_ROWS })}</span>
            )}
          </div>
        }
      />
    );

  const skippedText = ({ name, problem }: SkippedRow) =>
    `${name.trim()}: ${t(`stockChange.problem.${problem.key}`, { max: formatQuantity(problem.max) })}`;

  return (
    <AppModal
      open={open}
      onClose={close}
      title={t('stockChange.import')}
      subtitle={t('stockChange.importHint')}
      hideFooter
    >
      <div className="erp-stack">
        <Dropzone
          accept=".csv"
          multiple={false}
          disabled={isReading}
          onChange={(files) => void read(files[0]?.originFileObj)}
        />
        <Typography.Text>
          <Button type="link" icon={<AppIcon name="download" />} onClick={downloadTemplate}>
            {t('stockChange.template')}
          </Button>
        </Typography.Text>
        {report && (
          <Alert
            type={report.added ? 'success' : 'error'}
            showIcon
            title={
              report.error ??
              (report.added
                ? t('stockChange.imported', { count: report.added })
                : t('stockChange.importEmpty'))
            }
          />
        )}
        {report && rowsOf('stockChange.importNotFound', report.notFound)}
        {report && rowsOf('stockChange.importSkipped', report.skipped.map(skippedText))}
      </div>
    </AppModal>
  );
}
