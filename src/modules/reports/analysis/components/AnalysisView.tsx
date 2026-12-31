import { Form } from 'antd';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ReportPage } from '@/kits/reports';
import { useAnalysis } from '../api';
import { ANALYSIS_PAGE_SIZE } from '../constants';
import { toProfitLines } from '../profit-statement';
import { idsOfRow, newAnalysisValues, usedValues } from '../request';
import type { AnalysisReport, AnalysisRow, AnalysisValues } from '../types';
import { AnalysisDrill, type DrillTarget } from './AnalysisDrill';
import { AnalysisFields } from './AnalysisFields';
import { AnalysisTable } from './AnalysisTable';
import { ProfitStatement, ProfitStatementPrint } from './ProfitStatement';
import { useAnalysisOutput } from './useAnalysisOutput';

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
  const profitOf = ([first]: AnalysisRow[] = []) =>
    report.hasStatement ? toProfitLines(first, isVatDeducted) : [];
  const profit = profitOf(data?.rows);
  const { exportRows, print, sheet } = useAnalysisOutput(report, {
    footOf: (rows) => profit.length > 0 && <ProfitStatementPrint lines={profitOf(rows)} />,
  });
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
                    })
            }
          />
        )}
        {profit.length > 0 && (
          <ProfitStatement
            lines={profit}
            loading={isFetching}
            isVatDeducted={isVatDeducted}
            onVatChange={setVatDeducted}
          />
        )}
      </ReportPage>
      {target && (
        <AnalysisDrill report={report} target={target} onClose={() => setTarget(undefined)} />
      )}
      {sheet}
    </>
  );
}
