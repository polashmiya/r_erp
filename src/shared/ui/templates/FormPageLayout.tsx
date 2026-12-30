import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { App, Form, type FormInstance } from 'antd';
import { useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { ActionItem, ActionVariant } from '@/shared/ui/actions/types';
import { isInDialog, useHotkey } from '@/shared/hooks/useHotkey';
import { useGoBack } from '@/shared/hooks/useGoBack';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import { useUnsavedGuard } from '@/shared/hooks/useUnsavedGuard';
import { PageContainer, type PageStatus } from '@/shared/ui/page/PageContainer';
import { SplitLayout } from '@/shared/ui/page/CardGrid';
import type { TotalRow } from '@/shared/ui/data-display/TotalList';
import type { FormDraft } from './drafts';
import { FormCards, type FormSection } from './FormCards';
import {
  FoldBar,
  FormBar,
  StepBar,
  StepReview,
  type FormProblem,
  type FormStep,
} from './FormSteps';

export interface FormSubmitAction {
  key: string;
  label: string;
  icon?: ReactNode;
  description?: string;
  variant?: ActionVariant;
  validate?: 'all' | string[];
  hidden?: boolean;
  standalone?: boolean;
}

export interface FormPageLayoutProps<T> {
  form: FormInstance<T>;
  initialValues?: Partial<T>;
  title: ReactNode;
  subTitle?: ReactNode;
  status?: PageStatus;
  backTo?: string;
  crumbs?: string[];
  sections?: FormSection[];
  steps?: FormStep[];
  totals?: TotalRow[];
  aside?: FormSection[];
  children?: ReactNode;
  submitActions: FormSubmitAction[];
  cancelTo?: string;
  saving?: boolean;
  guard?: boolean;
  onSubmit: (values: T, actionKey: string) => Promise<unknown>;
  draft?: FormDraft<T>;
}

export function FormPageLayout<T extends object>({
  form,
  initialValues,
  title,
  subTitle,
  status,
  backTo,
  crumbs,
  sections,
  steps,
  totals = [],
  aside = [],
  children,
  submitActions,
  cancelTo,
  saving,
  guard = true,
  onSubmit,
  draft,
}: FormPageLayoutProps<T>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [dirty, setDirty] = useState(false);
  const [problems, setProblems] = useState<FormProblem[]>([]);
  const [checksLive, setChecksLive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [folded, setFolded] = useState(false);
  const dirtyRef = useRef(false);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const phone = useIsPhone();
  const errorCount = problems.length;

  const goBack = useGoBack(cancelTo ?? '/');

  useUnsavedGuard(guard ? () => dirtyRef.current : false, guard && dirty);

  const markDirty = (value: boolean) => {
    dirtyRef.current = value;
    setDirty(value);
  };

  const readProblems = () =>
    form
      .getFieldsError()
      .filter((field) => field.errors.length)
      .map((field) => ({ field: field.name.join('.'), text: field.errors[0]! }));

  const reveal = (field: string) => {
    const place = Math.max(steps?.findIndex((step) => step.fields?.includes(field)) ?? 0, 0);
    flushSync(() => {
      setStepIndex(place);
      if (!place) setFolded(false);
    });
    if (form.getFieldInstance(field))
      return form.scrollToField(field, { block: 'center', behavior: 'smooth', focus: true });
    const panel = panels.current[place];
    panel?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    panel
      ?.querySelector<HTMLInputElement>('.ant-input-number-status-error input')
      ?.focus({ preventScroll: true });
  };

  const clearProblems = () => {
    setProblems([]);
    setChecksLive(false);
  };

  const revealErrors = () => {
    const found = readProblems();
    setProblems(found);
    if (found[0]) reveal(found[0].field);
  };

  const goToStep = async (index: number) => {
    const fields = steps?.slice(stepIndex, index).flatMap((step) => step.fields ?? []) ?? [];
    setChecksLive(true);
    try {
      if (fields.length) await form.validateFields(fields);
      clearProblems();
      setStepIndex(index);
    } catch {
      revealErrors();
    }
  };

  const submit = async (action: FormSubmitAction) => {
    setChecksLive(true);
    try {
      if (action.validate === undefined || action.validate === 'all') await form.validateFields();
      else await form.validateFields(action.validate);
    } catch {
      revealErrors();
      void message.error(t('common.formInvalid'));
      return;
    }
    const values = form.getFieldsValue(true) as T;
    dirtyRef.current = false;
    try {
      await onSubmit(values, action.key);
      clearProblems();
      setStepIndex(0);
      setDirty(false);
    } catch {
      dirtyRef.current = dirty;
      revealErrors();
    }
  };

  const saveAction =
    submitActions.find((a) => a.variant === 'primary' && !a.hidden) ??
    submitActions.find((a) => !a.hidden);

  useHotkey('s', (event) => saveAction && !isInDialog(event.target) && void submit(saveAction), {
    mod: true,
    enabled: !saving,
  });

  const toItem = (action: FormSubmitAction): ActionItem => ({
    key: action.key,
    label: action.label,
    icon: action.icon,
    description: action.description,
    onClick: () => submit(action),
  });

  const standalone = submitActions.filter(
    (action) => action.standalone && !action.hidden && action !== saveAction,
  );

  useHotkey(
    'Enter',
    (event) => standalone[0] && !isInDialog(event.target) && void submit(standalone[0]),
    { mod: true, enabled: !saving && standalone.length > 0 },
  );

  const saveDraft = async () => {
    if (!draft) return;
    try {
      await draft.onSave(form.getFieldsValue(true) as T);
      markDirty(false);
      void message.success(t('common.draftSaved'));
    } catch {
      void message.error(t('common.draftFailed'));
    }
  };

  const cancel: ActionItem = { key: 'cancel', label: t('common.cancel'), onClick: goBack };
  const extra: ActionItem[] = [
    ...submitActions
      .filter((action) => action !== saveAction && !action.hidden && !action.standalone)
      .map(toItem),
    ...(draft
      ? [
          {
            key: 'draft',
            label: t('common.saveDraft'),
            icon: <AppIcon name="file-text" />,
            description: t('common.saveDraftHint'),
            onClick: saveDraft,
          },
        ]
      : []),
    ...(cancelTo
      ? [
          { key: 'cancel-divider', label: '', divider: true },
          {
            ...cancel,
            icon: <AppIcon name="close" />,
            danger: true,
            description: t('common.cancelHint'),
          },
        ]
      : []),
  ];
  const mainAction = standalone.find((action) => action.variant === 'primary');
  const menu: ActionItem[] =
    saveAction && extra.length
      ? [{ ...toItem(saveAction), description: t('common.saveHint') }, ...extra]
      : [];

  const saveItem: ActionItem[] = saveAction
    ? [
        {
          key: saveAction.key,
          label: saveAction.label,
          icon: saveAction.icon,
          variant: mainAction ? undefined : 'primary',
          loading: saving,
          split: true,
          menu,
          onClick: () => submit(saveAction),
        },
      ]
    : cancelTo
      ? [{ ...cancel, variant: 'text' }]
      : [];
  const otherItems = standalone.map((action) => ({
    ...toItem(action),
    variant: action.variant,
    disabled: saving,
  }));
  const actions = mainAction ? [...saveItem, ...otherItems] : [...otherItems, ...saveItem];
  const isLastStep = !steps || stepIndex === steps.length - 1;
  const nextStep: ActionItem = {
    key: 'next',
    label: t('common.next'),
    variant: 'primary',
    onClick: () => goToStep(stepIndex + 1),
  };

  const fold: ActionItem = {
    key: 'fold',
    label: t('common.hideDetails'),
    hidden: phone || folded || !steps?.[0]?.summary,
    onClick: () => setFolded(true),
  };
  const headerActions = !steps ? actions : phone && mainAction ? saveItem : [fold];

  const statusText = [
    dirty ? t('common.unsaved') : null,
    errorCount ? t('common.needsAttention', { count: errorCount }) : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const stepPanels = steps?.map((step, index) => {
    const isLast = index === steps.length - 1;
    const isHidden = phone ? index !== stepIndex : !index && folded;
    return (
      <div
        key={step.key}
        ref={(element) => {
          panels.current[index] = element;
        }}
        hidden={isHidden}
        className="erp-form-stack"
      >
        {phone && isLast && (
          <StepReview steps={steps.slice(0, -1)} totals={totals} onStep={setStepIndex} />
        )}
        <FormCards sections={phone && isLast ? [...step.sections, ...aside] : step.sections} />
      </div>
    );
  });

  return (
    <PageContainer
      sticky={!(steps && phone)}
      title={title}
      subTitle={
        steps && phone
          ? [t('common.stepOf', { current: stepIndex + 1, total: steps.length }), statusText]
              .filter(Boolean)
              .join(' · ')
          : subTitle
      }
      status={
        status ?? (draft?.continuing ? { tone: 'warning', label: t('common.draft') } : undefined)
      }
      backTo={backTo}
      crumbs={crumbs}
      extra={
        statusText &&
        !(steps && phone) && (
          <span className="erp-status-dot erp-status-dot--warning erp-text-sm">{statusText}</span>
        )
      }
      actions={headerActions}
    >
      {steps && phone && (
        <StepBar steps={steps} current={stepIndex} onStep={(index) => void goToStep(index)} />
      )}
      <Form<T>
        form={form}
        layout="vertical"
        className="erp-form"
        initialValues={initialValues}
        validateTrigger={steps && !checksLive ? false : 'onChange'}
        onValuesChange={() => markDirty(true)}
        onFieldsChange={() => checksLive && setProblems(readProblems())}
      >
        <SplitLayout
          aside={aside.length && !(steps && phone) ? <FormCards sections={aside} /> : undefined}
          main={
            stepPanels ? (
              <div className="erp-form-stack">
                {!phone && folded && (
                  <FoldBar summary={steps?.[0]?.summary} onOpen={() => setFolded(false)} />
                )}
                {stepPanels}
              </div>
            ) : sections ? (
              <FormCards sections={sections} />
            ) : (
              <section className="erp-card erp-form-block">{children}</section>
            )
          }
        />
      </Form>
      {steps && (
        <FormBar
          totals={totals}
          short={phone}
          problems={problems}
          onProblem={reveal}
          actions={!phone ? actions : !isLastStep ? [nextStep] : mainAction ? otherItems : actions}
        />
      )}
    </PageContainer>
  );
}
