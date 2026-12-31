import { Form } from 'antd';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ReportPage } from '@/kits/reports';
import { useAnalysis } from '../api';
import { ANALYSIS_PAGE_SIZE } from '../constants';
import { idsOfRow, newAnalysisValues, usedValues } from '../request';
import type { AnalysisReport, AnalysisRow, AnalysisValues } from '../types';
import { AnalysisDrill, type DrillTarget } from './AnalysisDrill';
import { AnalysisFields } from './AnalysisFields';
import { AnalysisTable } from './AnalysisTable';
import { BillDialog } from './BillDialog';
import { Statement, StatementPrint } from './Statement';
import { useAnalysisOutput } from './useAnalysisOutput';
import { useAnalysisSheet } from './useAnalysisSheet';

export function AnalysisView({
  report,
  title,
  tabs,
}: {
  report: AnalysisReport;
  title?: string;
  tabs?: ReactNode;
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm<AnalysisValues>();
  const [initialValues] = useState(() => newAnalysisValues(report));
  const [run, setRun] = useState<{ id: number; values: AnalysisValues }>();
  const [paging, setPaging] = useState({ page: 1, pageSize: ANALYSIS_PAGE_SIZE });
  const [target, setTarget] = useState<DrillTarget>();
  const { data, error, isFetching, refetch } = useAnalysis(report, run, paging);
  const [isVatDeducted, setVatDeducted] = useState(true);
  const { statement } = report;
  const linesOf = ([first]: AnalysisRow[] = []) => statement?.toLines(first, isVatDeducted) ?? [];
  const lines = linesOf(data?.rows);
  const { exportRows, print, sheet } = useAnalysisOutput(report, {
    footOf: (rows) =>
      statement &&
      lines.length > 0 && <StatementPrint title={statement.title} lines={linesOf(rows)} />,
  });
  const sheetOf = useAnalysisSheet(report);
  const values = run?.values;

  return (
    <>
      <ReportPage<AnalysisValues>
        title={title ?? t(`analysis.${report.key}.title`)}
        tabs={tabs}
        subtitle={t(`analysis.${report.key}.subtitle`)}
        form={form}
        initialValues={initialValues}
        filters={<AnalysisFields report={report} />}
        details={values && sheetOf(values, data?.rows ?? []).details}
        report={{
          values,
          error,
          isFetching,
          retry: () => void refetch(),
          view: (next) => {
            setPaging({ ...paging, page: 1 });
            setRun({ id: (run?.id ?? 0) + 1, values: usedValues(report, next) });
          },
          clear: () => setRun(undefined),
        }}
        isEmpty={!data?.rows.length}
        onPrint={() => print(values!)}
        onExport={() => exportRows(values!)}
      >
        {values && (
          <AnalysisTable
            fill
            report={report}
            values={values}
            data={data}
            loading={isFetching}
            paging={paging}
            onPagingChange={setPaging}
            onDrill={
              report.isSummaryOnly
                ? undefined
                : (row) =>
                    setTarget({
                      ids: idsOfRow(report, values, row),
                      name: String(row.DimName).trim(),
                      values,
                      row,
                    })
            }
          />
        )}
        {statement && lines.length > 0 && (
          <Statement
            title={statement.title}
            lines={lines}
            loading={isFetching}
            isVatDeducted={isVatDeducted}
            onVatChange={statement.hasVatChoice ? setVatDeducted : undefined}
          />
        )}
      </ReportPage>
      {target && !report.itemsOf && (
        <AnalysisDrill report={report} target={target} onClose={() => setTarget(undefined)} />
      )}
      {target && report.itemsOf && (
        <BillDialog bill={target.row} onClose={() => setTarget(undefined)} />
      )}
      {sheet}
    </>
  );
}
