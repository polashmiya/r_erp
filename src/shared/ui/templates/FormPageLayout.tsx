import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { App, Form, type FormInstance } from 'antd';
import { useReducer, useRef, useState, type ReactNode } from 'react';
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
import { FoldBar, FormBar, FormTabs, type FormProblem, type FormStep } from './FormSteps';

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
  const [checksLive, setChecksLive] = useState(false);
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const [stepIndex, setStepIndex] = useState(0);
  const [folded, setFolded] = useState(false);
  const [problem, setProblem] = useState<string>();
  const dirtyRef = useRef(false);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const phone = useIsPhone();
  const parts = phone && steps ? toTabs(steps, aside) : steps;

  const goBack = useGoBack(cancelTo ?? '/');

  useUnsavedGuard(guard ? () => dirtyRef.current : false, guard && dirty);

  const markDirty = (value: boolean) => {
    dirtyRef.current = value;
    setDirty(value);
  };

  const readProblems = (): FormProblem[] =>
    form
      .getFieldsError()
      .filter((field) => field.errors.length)
      .map((field) => ({ field: field.name.join('.'), text: field.errors[0]! }));
  const problems = checksLive ? readProblems() : [];
  const errorCount = problems.length;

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
        focus: !phone,
      });
    const panel = panels.current[place];
    panel?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    panel
      ?.querySelector<HTMLInputElement>('.ant-input-number-status-error input')
      ?.focus({ preventScroll: true });
  };

  const revealErrors = () => {
    const [first] = readProblems();
    refresh();
    if (first) reveal(first.field);
  };

  const submit = async (action: FormSubmitAction) => {
    setChecksLive(true);
    try {
      if (action.validate === undefined || action.validate === 'all') await form.validateFields();
      else await form.validateFields(action.validate);
    } catch {
      revealErrors();
      if (!phone) void message.error(t('common.formInvalid'));
      return;
    }
    const values = form.getFieldsValue(true) as T;
    dirtyRef.current = false;
    try {
      await onSubmit(values, action.key);
      setChecksLive(false);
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
  const draftItems: ActionItem[] = draft
    ? [
        {
          key: 'draft',
          label: t('common.saveDraft'),
          icon: <AppIcon name="file-text" />,
          description: t('common.saveDraftHint'),
          onClick: saveDraft,
        },
      ]
    : [];
  const extra: ActionItem[] = [
    ...others.map(toItem),
    ...draftItems,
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
          split: !phone,
          menu: phone ? undefined : menu,
          onClick: () => submit(saveAction),
        },
      ]
    : cancelTo
      ? [{ ...cancel, variant: 'text' }]
      : [];
  const beside = phone ? others.filter((action) => action.phoneButton) : [];
  const more = phone
    ? [...others.filter((action) => !action.phoneButton).map(toItem), ...draftItems]
    : [];
  const otherItems = [...beside, ...standalone].map((action) => ({
    ...toItem(action),
    variant: action.variant,
    disabled: saving,
  }));
  const actions = mainAction ? [...saveItem, ...otherItems] : [...otherItems, ...saveItem];

  const fold: ActionItem = {
    key: 'fold',
    label: t('common.hideDetails'),
    hidden: folded || !steps?.[0]?.summary,
    onClick: () => setFolded(true),
  };
  const headerActions = phone ? [] : steps ? [fold] : actions;

  const statusText = [
    dirty ? t('common.unsaved') : null,
    errorCount ? t('common.needsAttention', { count: errorCount }) : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const stepPanels = parts?.map((part, index) => {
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
        {phone ? <JoinedCard sections={part.sections} /> : <FormCards sections={part.sections} />}
        {phone && !!part.count && (
          <TotalList rows={totals} className="erp-card erp-totals is-card" />
        )}
      </div>
    );
  });

  const page = (
    <PageContainer
      sticky={!phone}
      title={title}
      subTitle={phone ? undefined : subTitle}
      status={
        status ?? (draft?.continuing ? { tone: 'warning', label: t('common.draft') } : undefined)
      }
      backTo={backTo}
      crumbs={crumbs}
      extra={
        statusText &&
        !phone && (
          <span className="erp-status-dot erp-status-dot--warning erp-text-sm">{statusText}</span>
        )
      }
      actions={headerActions}
    >
      {phone && parts && (
        <FormTabs tabs={parts} current={stepIndex} problems={problems} onTab={setStepIndex} />
      )}
      <Form<T>
        form={form}
        layout="vertical"
        className="erp-form"
        initialValues={initialValues}
        validateTrigger={steps && !checksLive ? false : 'onChange'}
        onValuesChange={() => markDirty(true)}
        onFieldsChange={() => checksLive && refresh()}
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
      {(phone || steps) && (
        <FormBar
          phone={phone}
          totals={totals}
          more={more}
          problems={problems}
          problem={problem}
          onProblem={reveal}
          actions={actions}
        />
      )}
    </PageContainer>
  );

  return (
    <FormChecksContext value={!steps || checksLive}>
      <PhoneForm active={phone}>{page}</PhoneForm>
    </FormChecksContext>
  );
}
