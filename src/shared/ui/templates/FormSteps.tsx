import { Button } from 'antd';
import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import type { ActionItem } from '@/shared/ui/actions/types';
import { ActionGroup } from '@/shared/ui/actions/ActionGroup';
import { TotalList, type TotalRow } from '@/shared/ui/data-display/TotalList';
import { FormCards, type FormSection } from './FormCards';

export interface FormStep {
  key: string;
  label: string;
  fields?: string[];
  summary?: ReactNode;
  sections: FormSection[];
}

export interface FormProblem {
  field: string;
  text: string;
}

export function StepBar({
  steps,
  current,
  onStep,
}: {
  steps: FormStep[];
  current: number;
  onStep: (index: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <nav className="erp-fsteps" aria-label={t('common.steps')}>
      {steps.map((step, index) => (
        <button
          key={step.key}
          type="button"
          aria-current={index === current ? 'step' : undefined}
          className={index <= current ? 'is-reached' : undefined}
          onClick={() => onStep(index)}
        >
          {step.label}
        </button>
      ))}
    </nav>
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

export function StepReview({
  steps,
  totals,
  onStep,
}: {
  steps: FormStep[];
  totals: TotalRow[];
  onStep: (index: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <FormCards
      sections={[
        ...steps.map((step, index) => ({
          key: step.key,
          content: (
            <div className="erp-ffold">
              <span className="erp-ffold__text">
                <strong>{step.label}</strong>
                {step.summary}
              </span>
              <Button
                size="small"
                aria-label={`${t('common.edit')}: ${step.label}`}
                onClick={() => onStep(index)}
              >
                {t('common.edit')}
              </Button>
            </div>
          ),
        })),
        { key: 'totals', content: <TotalList rows={totals} className="erp-totals is-card" /> },
      ]}
    />
  );
}

export function FormBar({
  ref,
  totals,
  short,
  problems,
  onProblem,
  actions,
}: {
  ref?: Ref<HTMLDivElement>;
  totals: TotalRow[];
  short: boolean;
  problems: FormProblem[];
  onProblem: (field: string) => void;
  actions: ActionItem[];
}) {
  const { t } = useTranslation();
  const shown = short ? totals.filter((total, index) => total.strong || !index) : totals;
  return (
    <div className="erp-fbar" ref={ref}>
      {problems.length > 0 && (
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
      <TotalList rows={shown} className="erp-sums" />
      <ActionGroup actions={actions} className="erp-fbar__actions" />
    </div>
  );
}
