import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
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
}

export interface PageContainerProps extends Omit<PageHeaderProps, 'title'> {
  title?: ReactNode | false;
  crumbs?: string[];
  fill?: boolean;
  children?: ReactNode;
}

function useMenuTitle() {
  const { trail } = useShell();
  const language = useLanguageStore((s) => s.language);
  const leaf = trail.at(-1);
  return leaf ? localize(leaf.label, language) : null;
}

export function CompactActions({ title, actions }: { title?: ReactNode; actions: ActionItem[] }) {
  const menuTitle = useMenuTitle();
  const visible = actions.filter((action) => !action.hidden);
  const main = visible.find((action) => action.variant === 'primary' && action.icon);
  const others = visible.filter((action) => action !== main);

  return (
    <div className="erp-action-group is-compact">
      {others.length > 0 && <ActionSheet title={title ?? menuTitle} actions={others} />}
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
}: PageHeaderProps) {
  const { barSlot } = useShell();
  const hasActions = !!extra || !!actions?.some((a) => !a.hidden);

  const titles = (
    <>
      {backTo && <BackButton to={backTo} />}
      <h1 className="erp-page__title">{title}</h1>
      {status && (
        <StatusTag tone={status.tone} dot>
          {status.label}
        </StatusTag>
      )}
      {tags}
    </>
  );
  const buttons = hasActions && (
    <div className="erp-page__actions">
      {extra}
      {actions &&
        (barSlot ? (
          <CompactActions title={title} actions={actions} />
        ) : (
          <ActionGroup actions={actions} />
        ))}
    </div>
  );

  if (barSlot)
    return (
      <>
        {createPortal(titles, barSlot)}
        {buttons}
      </>
    );

  return (
    <div className={`erp-page__head${sticky ? ' is-sticky' : ''}`}>
      <div className="erp-page__titles">
        <div className="erp-page__titlerow">{titles}</div>
        {subTitle && <p className="erp-page__sub">{subTitle}</p>}
      </div>
      {buttons}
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
  const { barSlot } = useShell();
  const menuTitle = useMenuTitle();
  useShellCrumbs(crumbs);

  const heading = title === false ? null : (title ?? menuTitle);
  const hasHeader = !!heading || !!header.extra || !!header.actions?.length;

  return (
    <div className={`erp-page${fill ? ' is-fill' : ''}`}>
      {hasHeader && <PageHeader title={heading} {...header} />}
      {!hasHeader &&
        barSlot &&
        createPortal(
          <>
            {header.backTo && <BackButton to={header.backTo} />}
            <span className="erp-page__title">{menuTitle}</span>
          </>,
          barSlot,
        )}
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
