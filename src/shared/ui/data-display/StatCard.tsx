import type { Tint } from '@/shared/theme/design-tokens';
import type { KeyboardEvent, ReactNode } from 'react';
import { Sparkline } from '@/shared/ui/charts/Sparkline';
import { StatusTag, type StatusTone } from './StatusTag';

export type StatTint = Tint;

export interface StatCardProps {
  icon: ReactNode;
  tint?: StatTint;
  label: ReactNode;
  value: ReactNode;
  caption?: ReactNode;
  delta?: { text: string; tone: StatusTone };
  trend?: number[];
  onClick?: () => void;
}

const ACTIVATE_KEYS = ['Enter', ' '];

export function StatCard({
  icon,
  tint = 'primary',
  label,
  value,
  caption,
  delta,
  trend,
  onClick,
}: StatCardProps) {
  const clickable = onClick && {
    role: 'button',
    tabIndex: 0,
    onClick,
    onKeyDown: (event: KeyboardEvent) => {
      if (!ACTIVATE_KEYS.includes(event.key)) return;
      event.preventDefault();
      onClick();
    },
  };

  return (
    <section className={`erp-card erp-stat${onClick ? ' is-clickable' : ''}`} {...clickable}>
      <div className="erp-stat__head">
        <div className="erp-stat__values">
          <span className="erp-stat__label">{label}</span>
          <span className="erp-stat__value">{value}</span>
          {caption && <span className="erp-stat__caption">{caption}</span>}
        </div>
        <span className={`erp-tile erp-tile--${tint}`}>{icon}</span>
      </div>
      {(delta || trend) && (
        <div className="erp-stat__body">
          {delta && <StatusTag tone={delta.tone}>{delta.text}</StatusTag>}
          {trend && (
            <Sparkline
              values={trend}
              color={tint === 'primary' ? 'var(--erp-primary)' : `var(--erp-tint-${tint}-fg)`}
            />
          )}
        </div>
      )}
    </section>
  );
}

export function MiniStat({
  label,
  value,
  caption,
}: {
  label: ReactNode;
  value: ReactNode;
  caption?: ReactNode;
}) {
  return (
    <div className="erp-ministat">
      <span className="erp-ministat__label">{label}</span>
      <span className="erp-ministat__value">{value}</span>
      {caption && <span className="erp-ministat__caption">{caption}</span>}
    </div>
  );
}
