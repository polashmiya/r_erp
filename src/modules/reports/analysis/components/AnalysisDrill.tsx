import { Alert, Segmented } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppIcon, AppModal } from '@/shared/ui';
import { useAnalysis } from '../api';
import { ANALYSIS_PAGE_SIZE } from '../constants';
import { formatPeriod } from '../format';
import { drillValues, type idsOfRow } from '../request';
import type { AnalysisMode, AnalysisReport, AnalysisRow, AnalysisValues } from '../types';
import { AnalysisTable } from './AnalysisTable';
import { useAnalysisOutput } from './useAnalysisOutput';

export interface DrillTarget {
  ids: ReturnType<typeof idsOfRow>;
  name: string;
  values: AnalysisValues;
  row: AnalysisRow;
}

export function AnalysisDrill({
  report,
  target: { ids, name, values },
  onClose,
}: {
  report: AnalysisReport;
  target: DrillTarget;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { documents, invoices } = report;
  const modes = [
    documents && values.view !== 'document' && ('summary' as const),
    'details' as const,
    invoices && ('invoices' as const),
  ].filter((mode) => !!mode);
  const labels: Partial<Record<AnalysisMode, string>> = {
    summary: `analysis.${documents?.key ?? report.key}.documents`,
    details: 'analysis.items',
    invoices: 'analysis.bills',
  };
  const [run, setRun] = useState(() => ({ values: drillValues(values, ids, modes[0]!) }));
  const [paging, setPaging] = useState({ page: 1, pageSize: ANALYSIS_PAGE_SIZE });
  const { data, error, isFetching } = useAnalysis(report, run, paging);
  const { exportRows, print, sheet } = useAnalysisOutput(report, { name });

  return (
    <>
      <AppModal
        open
        size="xl"
        title={name}
        subtitle={formatPeriod(report, run.values)}
        actions={[
          { key: 'close', label: t('common.close'), variant: 'text', onClick: onClose },
          {
            key: 'export',
            label: t('master.export'),
            icon: <AppIcon name="download" />,
            disabled: !data?.total,
            onClick: () => exportRows(run.values),
          },
          {
            key: 'print',
            label: t('document.print'),
            icon: <AppIcon name="print" />,
            variant: 'primary',
            disabled: !data?.total,
            onClick: () => print(run.values),
          },
        ]}
        onClose={onClose}
      >
        <div className="erp-stack">
          {modes.length > 1 && (
            <Segmented<AnalysisMode>
              aria-label={t('analysis.show')}
              value={run.values.mode}
              options={modes.map((value) => ({ value, label: t(labels[value]!) }))}
              onChange={(mode) => {
                setRun({ values: drillValues(values, ids, mode) });
                setPaging({ ...paging, page: 1 });
              }}
            />
          )}
          {error && <Alert type="error" showIcon title={messageOf(error, t('master.failed'))} />}
          <AnalysisTable
            report={report}
            values={run.values}
            data={data}
            loading={isFetching}
            paging={paging}
            onPagingChange={setPaging}
          />
        </div>
      </AppModal>
      {sheet}
    </>
  );
}
