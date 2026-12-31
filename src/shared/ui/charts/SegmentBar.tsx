import { Tooltip } from 'antd';
import { formatPercent } from '@/shared/utils/format';

export interface SegmentItem {
  key: string;
  label: string;
  value: number;
  text: string;
  color: string;
}

export interface SegmentBarProps {
  label: string;
  items: SegmentItem[];
  isCompact?: boolean;
}

export function SegmentBar({ label, items, isCompact = false }: SegmentBarProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;

  return (
    <div className={`erp-segments${isCompact ? ' is-compact' : ''}`}>
      <div className="erp-segments__bar" role="img" aria-label={label}>
        {items.map((item) => (
          <Tooltip key={item.key} title={`${item.text} · ${item.label}`}>
            <span style={{ flexGrow: item.value, background: item.color }} />
          </Tooltip>
        ))}
      </div>
      <ul className="erp-segments__list">
        {items.map((item) => (
          <li key={item.key}>
            <i style={{ background: item.color }} />
            <span>{item.label}</span>
            <strong>{item.text}</strong>
            {!isCompact && <small>{formatPercent((item.value / total) * 100, 0)}</small>}
          </li>
        ))}
      </ul>
    </div>
  );
}
