import { Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { StatementReport } from '../components/StatementReport';
import { REPORTS } from '../constants';

export function FinancialStatementsPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const report = REPORTS.find((name) => name === params.get('type')) ?? REPORTS[0];

  return (
    <StatementReport
      key={report}
      report={report}
      tabs={
        <Segmented
          className="erp-tabs"
          value={report}
          options={REPORTS.map((value) => ({ value, label: t(`statement.report.${value}`) }))}
          onChange={(type) => setParams({ type })}
        />
      }
    />
  );
}
