import type { ReactNode } from 'react';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import { ActionButton } from '@/shared/ui/actions/ActionButton';
import { ActionGroup } from '@/shared/ui/actions/ActionGroup';
import { BackButton } from '@/shared/ui/actions/BackButton';
import type { ActionItem } from '@/shared/ui/actions/types';
import { StatusTag, type StatusTone } from '@/shared/ui/data-display/StatusTag';
import { ActionSheet } from '@/shared/ui/overlays/ActionSheet';
import { useLanguageStore } from '@/shared/i18n/i18n';
import { localize } from '@/shared/i18n/language';
import { useShell, useShellCrumbs } from '@/shared/ui/shell/ShellContext';

export interface PageStatus {
  label: ReactNode;
  tone: StatusTone;
}

export interface PageHeaderProps {
  title?: ReactNode;
  subTitle?: ReactNode;
  status?: PageStatus;
  tags?: ReactNode;
  actions?: ActionItem[];
  extra?: ReactNode;
  backTo?: string;
  sticky?: boolean;
  compact?: boolean;
}

export interface PageContainerProps extends Omit<PageHeaderProps, 'title' | 'compact'> {
  title?: ReactNode | false;
  crumbs?: string[];
  fill?: boolean;
  children?: ReactNode;
}

function CompactActions({ title, actions }: { title: ReactNode; actions: ActionItem[] }) {
  const visible = actions.filter((action) => !action.hidden);
  const main = visible.find((action) => action.variant === 'primary' && action.icon);
  const others = visible.filter((action) => action !== main);

  return (
    <div className="erp-action-group">
      {others.length > 0 && <ActionSheet title={title} actions={others} />}
      {main?.menu ? (
        <ActionSheet
          type="primary"
          title={main.label}
          label={String(main.label)}
          icon={main.icon}
          actions={main.menu}
        />
      ) : (
        main && <ActionButton action={{ ...main, iconOnly: true }} />
      )}
    </div>
  );
}

export function PageHeader({
  title,
  subTitle,
  status,
  tags,
  actions,
  extra,
  backTo,
  sticky = false,
  compact = false,
}: PageHeaderProps) {
  const hasActions = !!extra || !!actions?.some((a) => !a.hidden);

  return (
    <div className={`erp-page__head${sticky ? ' is-sticky' : ''}${compact ? ' is-compact' : ''}`}>
      <div className="erp-page__titles">
        <div className="erp-page__titlerow">
          {backTo && <BackButton to={backTo} />}
          <h1 className="erp-page__title">{title}</h1>
          {status && (
            <StatusTag tone={status.tone} dot>
              {status.label}
            </StatusTag>
          )}
          {tags}
        </div>
        {subTitle && !compact && <p className="erp-page__sub">{subTitle}</p>}
      </div>
      {hasActions && (
        <div className="erp-page__actions">
          {extra}
          {actions &&
            (compact ? (
              <CompactActions title={title} actions={actions} />
            ) : (
              <ActionGroup actions={actions} />
            ))}
        </div>
      )}
    </div>
  );
}

export function PageContainer({
  title,
  crumbs = [],
  fill = false,
  children,
  ...header
}: PageContainerProps) {
  const { trail } = useShell();
  const compact = useIsPhone() && fill;
  const language = useLanguageStore((s) => s.language);
  const leaf = trail.at(-1);
  useShellCrumbs(crumbs);

  const heading =
    title === false ? null : (title ?? (leaf ? localize(leaf.label, language) : null));
  const hasHeader = !!heading || !!header.extra || !!header.actions?.length;

  return (
    <div className={`erp-page${fill ? ' is-fill' : ''}`}>
      {hasHeader && <PageHeader title={heading} compact={compact} {...header} />}
      {children}
    </div>
  );
}

export function ActionBar({ status, actions }: { status?: ReactNode; actions: ActionItem[] }) {
  return (
    <div className="erp-actionbar">
      <span className="erp-actionbar__status">{status}</span>
      <ActionGroup actions={actions} className="erp-actionbar__actions" />
    </div>
  );
}
