import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { Button } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ActionItem } from '@/shared/ui/actions/types';
import { ActionGroup } from '@/shared/ui/actions/ActionGroup';
import { ActionSheet } from '@/shared/ui/overlays/ActionSheet';
import { TotalList, type TotalRow } from '@/shared/ui/data-display/TotalList';
import type { FormSection } from './FormCards';

export interface FormStep {
  key: string;
  label?: string;
  fields?: string[];
  summary?: ReactNode;
  count?: number;
  inTab?: string;
  sections: FormSection[];
}

export interface FormProblem {
  field: string;
  text: string;
}

export function FormTabs({
  tabs,
  current,
  problems,
  onTab,
}: {
  tabs: FormStep[];
  current: number;
  problems: FormProblem[];
  onTab: (index: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <nav className="erp-ftabs" aria-label={t('common.formParts')}>
      {tabs.map((tab, index) => {
        const errors = problems.filter(({ field }) => tab.fields?.includes(field)).length;
        return (
          <button
            key={tab.key}
            type="button"
            aria-current={index === current ? 'true' : undefined}
            onClick={(event) => {
              event.currentTarget.closest('.erp-page')?.scrollIntoView();
              onTab(index);
            }}
          >
            {tab.count === undefined ? tab.label : `${tab.label} (${tab.count})`}
            {errors > 0 && <span className="erp-ftabs__errors">{errors}</span>}
          </button>
        );
      })}
    </nav>
  );
}

function ProblemBar({
  problems,
  current,
  onProblem,
}: {
  problems: FormProblem[];
  current?: string;
  onProblem: (field: string) => void;
}) {
  const { t } = useTranslation();
  const index = Math.max(
    problems.findIndex(({ field }) => field === current),
    0,
  );
  const { field, text } = problems[index]!;
  const step = (by: number, icon: 'arrow-left' | 'arrow-right', label: string) => (
    <Button
      icon={<AppIcon name={icon} />}
      aria-label={label}
      onClick={() => onProblem(problems.at((index + by) % problems.length)!.field)}
    />
  );
  return (
    <div className="erp-fproblems" role="alert">
      <button type="button" className="erp-fproblems__text" onClick={() => onProblem(field)}>
        <strong>{t('common.needsAttention', { count: problems.length })}</strong>
        {index + 1}. {text}
      </button>
      {problems.length > 1 && (
        <>
          {step(-1, 'arrow-left', t('common.previousProblem'))}
          {step(1, 'arrow-right', t('common.nextProblem'))}
        </>
      )}
    </div>
  );
}

export function FoldBar({ summary, onOpen }: { summary: ReactNode; onOpen: () => void }) {
  const { t } = useTranslation();
  return (
    <section className="erp-card erp-ffold">
      <span className="erp-ffold__text">{summary}</span>
      <Button size="small" onClick={onOpen}>
        {t('common.editDetails')}
      </Button>
    </section>
  );
}

export function FormBar({
  phone,
  totals,
  more,
  problems,
  problem,
  onProblem,
  actions,
}: {
  phone: boolean;
  totals: TotalRow[];
  more: ActionItem[];
  problems: FormProblem[];
  problem?: string;
  onProblem: (field: string) => void;
  actions: ActionItem[];
}) {
  const { t } = useTranslation();
  return (
    <div className={`erp-fbar${phone ? ' is-phone' : ''}`}>
      {phone && problems.length > 0 && (
        <ProblemBar problems={problems} current={problem} onProblem={onProblem} />
      )}
      {!phone && problems.length > 0 && (
        <div className="erp-fbar__problems" role="alert">
          <strong>{t('common.fixFirst')}</strong>
          {problems.map(({ field, text }) => (
            <button
              key={field}
              type="button"
              className="erp-linkbtn"
              onClick={() => onProblem(field)}
            >
              {text}
            </button>
          ))}
        </div>
      )}
      {!phone && <TotalList rows={totals} className="erp-sums" />}
      <div className="erp-fbar__actions">
        {more.length > 0 && <ActionSheet title={t('common.moreActions')} actions={more} />}
        <ActionGroup actions={actions} />
      </div>
    </div>
  );
}
