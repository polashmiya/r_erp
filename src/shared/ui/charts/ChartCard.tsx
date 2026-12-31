import { Button } from 'antd';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionCard } from '@/shared/ui/data-display/SectionCard';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { ChartLegend, type ChartKey } from './ChartTip';

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  legend?: ChartKey[];
  head: string[];
  rows: string[][];
  className?: string;
  children: ReactNode;
}

export function ChartCard({
  title,
  subtitle,
  legend,
  head,
  rows,
  className,
  children,
}: ChartCardProps) {
  const { t } = useTranslation();
  const [asTable, setAsTable] = useState(false);
  const text = t(asTable ? 'chart.asChart' : 'chart.asTable');

  return (
    <SectionCard
      title={title}
      subtitle={subtitle}
      className={className}
      extra={
        <Button
          type="text"
          size="small"
          icon={<AppIcon name={asTable ? 'bar-chart' : 'layout'} />}
          title={text}
          aria-label={`${title}: ${text}`}
          onClick={() => setAsTable(!asTable)}
        />
      }
    >
      {legend && <ChartLegend items={legend} />}
      {asTable ? (
        <div className="erp-chart__tablewrap">
          <table className="erp-chart__table">
            <thead>
              <tr>
                {head.map((text) => (
                  <th key={text}>{text}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((text, index) => (
                    <td key={head[index]}>{text}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </SectionCard>
  );
}
