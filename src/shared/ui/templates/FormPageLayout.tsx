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
import { PhoneForm } from '@/shared/ui/fields/PhoneForm';
import { PageContainer, type PageStatus } from '@/shared/ui/page/PageContainer';
import { SplitLayout } from '@/shared/ui/page/CardGrid';
import { TotalList, type TotalRow } from '@/shared/ui/data-display/TotalList';
import type { FormDraft } from './drafts';
import { FormChecksContext } from './form-checks';
import { FormCards, JoinedCard, type FormSection } from './FormCards';
import { toTabs } from './form-tabs';
import {
  FoldBar,
  FormBar,
  FormTabs,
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
  phoneButton?: boolean;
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
  phoneTabs?: boolean;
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
  phoneTabs = false,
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
  const [problem, setProblem] = useState<string>();
  const dirtyRef = useRef(false);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const phone = useIsPhone();
  const tabbed = phone && phoneTabs && !!steps;
  const stepped = phone && !phoneTabs && !!steps;
  const parts = tabbed ? toTabs(steps, aside) : steps;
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
    const place = Math.max(parts?.findIndex((part) => part.fields?.includes(field)) ?? 0, 0);
    flushSync(() => {
      setProblem(field);
      setStepIndex(place);
      if (!place) setFolded(false);
    });
    if (form.getFieldInstance(field))
      return form.scrollToField(field, {
        block: 'center',
        behavior: 'smooth',
        focus: !tabbed,
      });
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
      if (!tabbed) void message.error(t('common.formInvalid'));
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
  const others = submitActions.filter(
    (action) => action !== saveAction && !action.hidden && !action.standalone,
  );
  const extra: ActionItem[] = [
    ...others.map(toItem),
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
          split: !tabbed,
          menu: tabbed ? undefined : menu,
          onClick: () => submit(saveAction),
        },
      ]
    : cancelTo
      ? [{ ...cancel, variant: 'text' }]
      : [];
  const beside = tabbed ? others.filter((action) => action.phoneButton) : [];
  const otherItems = [...beside, ...standalone].map((action) => ({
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
  const headerActions = !steps ? actions : stepped && mainAction ? saveItem : [fold];

  const statusText = [
    dirty ? t('common.unsaved') : null,
    errorCount && !tabbed ? t('common.needsAttention', { count: errorCount }) : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const stepPanels = parts?.map((part, index) => {
    const isLast = index === parts.length - 1;
    const isHidden = phone ? index !== stepIndex : !index && folded;
    return (
      <div
        key={part.key}
        ref={(element) => {
          panels.current[index] = element;
        }}
        hidden={isHidden}
        className="erp-form-stack"
      >
        {stepped && isLast && (
          <StepReview steps={parts.slice(0, -1)} totals={totals} onStep={setStepIndex} />
        )}
        {tabbed ? (
          <JoinedCard sections={part.sections} />
        ) : (
          <FormCards sections={stepped && isLast ? [...part.sections, ...aside] : part.sections} />
        )}
        {tabbed && !!part.count && (
          <TotalList rows={totals} className="erp-card erp-totals is-card" />
        )}
      </div>
    );
  });

  const page = (
    <PageContainer
      sticky={!(steps && phone)}
      title={title}
      subTitle={
        stepped
          ? [t('common.stepOf', { current: stepIndex + 1, total: steps.length }), statusText]
              .filter(Boolean)
              .join(' · ')
          : tabbed
            ? undefined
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
      {stepped && (
        <StepBar steps={steps} current={stepIndex} onStep={(index) => void goToStep(index)} />
      )}
      {tabbed && (
        <FormTabs tabs={parts ?? []} current={stepIndex} problems={problems} onTab={setStepIndex} />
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
          tabbed={tabbed}
          more={tabbed ? others.filter((action) => !action.phoneButton).map(toItem) : []}
          problems={problems}
          problem={problem}
          onProblem={reveal}
          actions={
            !stepped ? actions : !isLastStep ? [nextStep] : mainAction ? otherItems : actions
          }
        />
      )}
    </PageContainer>
  );

  return (
    <FormChecksContext value={!steps || checksLive}>
      <PhoneForm active={tabbed}>{page}</PhoneForm>
    </FormChecksContext>
  );
}
