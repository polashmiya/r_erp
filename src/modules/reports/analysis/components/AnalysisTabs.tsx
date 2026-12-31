import { Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import type { AnalysisReport } from '../types';
import { AnalysisView } from './AnalysisView';

export function AnalysisTabs({ title, reports }: { title: string; reports: AnalysisReport[] }) {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const report = reports.find(({ key }) => key === params.get('type')) ?? reports[0]!;

  return (
    <AnalysisView
      key={report.key}
      report={report}
      title={t(title)}
      tabs={
        <Segmented
          className="erp-tabs"
          value={report.key}
          options={reports.map(({ key }) => ({ value: key, label: t(`analysis.${key}.title`) }))}
          onChange={(type) => setParams({ type })}
        />
      }
    />
  );
}
