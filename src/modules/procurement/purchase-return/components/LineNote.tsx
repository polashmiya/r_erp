import { Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { formatQuantity } from '@/shared/utils';
import type { LineProblem } from '../calculation';

export function LineNote({ problem, isError }: { problem: LineProblem; isError: boolean }) {
  const { t } = useTranslation();
  return (
    <Typography.Text type={isError ? 'danger' : 'warning'} className="erp-text-sm">
      {t(`purchaseReturn.problem.${problem.key}`, { max: formatQuantity(problem.max) })}
    </Typography.Text>
  );
}
