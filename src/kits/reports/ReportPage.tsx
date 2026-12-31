import { Button, Form, Skeleton, Space, type FormInstance } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import type { ApiError } from '@/shared/api';
import { useDisclosure, useIsPhone } from '@/shared/hooks';
import {
  AppIcon,
  BottomSheet,
  CompactActions,
  EmptyState,
  FieldGrid,
  FilterLine,
  PageContainer,
  PhoneForm,
} from '@/shared/ui';

export interface ReportPageProps<Values extends object> {
  title: string;
  subtitle: string;
  tabs?: ReactNode;
  form: FormInstance<Values>;
  initialValues: Values;
  filters: ReactNode;
  details?: string[];
  report: {
    values?: Values;
    error: ApiError | null;
    isFetching: boolean;
    retry: () => void;
    view: (values: Values) => void;
    clear: () => void;
  };
  isEmpty: boolean;
  onPrint: () => void;
  onExport: () => unknown;
  children: ReactNode;
}

export function ReportPage<Values extends object>({
  title,
  subtitle,
  tabs,
  form,
  initialValues,
  filters,
  details = [],
  report,
  isEmpty,
  onPrint,
  onExport,
  children,
}: ReportPageProps<Values>) {
  const { t } = useTranslation();
  const phone = useIsPhone();
  const sheet = useDisclosure();
  const { values, error, isFetching } = report;
  const isReady = !!values && !error && !isEmpty;

  const emptyState = () => {
    if (error)
      return {
        icon: <AppIcon name="warning" />,
        title: t('master.loadFailed'),
        description: messageOf(error, t('master.failed')),
        actions: (
          <Button icon={<AppIcon name="reload" />} onClick={report.retry}>
            {t('master.retry')}
          </Button>
        ),
      };
    if (values) return { title: t('report.emptyTitle'), description: t('report.emptyText') };
    return {
      icon: <AppIcon name="filter" />,
      title: t('report.startTitle'),
      description: t('report.startText'),
    };
  };

  const reset = () => {
    form.resetFields();
    report.clear();
  };

  const filterForm = (
    <Form<Values>
      form={form}
      layout="vertical"
      className="erp-form"
      initialValues={initialValues}
      scrollToFirstError={phone}
      onFinish={() => {
        sheet.onClose();
        report.view(form.getFieldsValue(true) as Values);
      }}
    >
      <FieldGrid columns={4}>
        {filters}
        {!phone && (
          <Form.Item className="erp-report__actions">
            <Space>
              <Button onClick={reset}>{t('common.reset')}</Button>
              <Button
                type="primary"
                htmlType="submit"
                icon={<AppIcon name="eye" />}
                loading={isFetching}
              >
                {t('report.view')}
              </Button>
            </Space>
          </Form.Item>
        )}
      </FieldGrid>
    </Form>
  );

  const actions = [
    {
      key: 'print',
      label: t('document.print'),
      icon: <AppIcon name="print" />,
      disabled: !isReady || isFetching,
      onClick: onPrint,
    },
    {
      key: 'export',
      label: t('master.export'),
      icon: <AppIcon name="download" />,
      disabled: !isReady || isFetching,
      onClick: onExport,
    },
  ];

  return (
    <PageContainer fill title={title} subTitle={subtitle} actions={phone ? undefined : actions}>
      {tabs}
      {phone ? (
        <section
          className="erp-filters is-phone erp-report__filters"
          aria-label={t('filter.title')}
        >
          <div className="erp-filters__search">
            <FilterLine
              chips={details.map((text, index) => ({ key: `${index}`, text }))}
              onOpen={() => sheet.onOpen()}
            />
            <CompactActions title={title} actions={actions} />
          </div>
          <PhoneForm active>
            <BottomSheet
              open={sheet.open}
              onClose={sheet.onClose}
              title={t('filter.title')}
              actions={[
                { key: 'reset', label: t('common.reset'), onClick: reset },
                {
                  key: 'view',
                  label: t('report.view'),
                  icon: <AppIcon name="eye" />,
                  variant: 'primary',
                  onClick: () => form.submit(),
                },
              ]}
            >
              {filterForm}
            </BottomSheet>
          </PhoneForm>
        </section>
      ) : (
        <section className="erp-card erp-card--pad erp-report__filters">{filterForm}</section>
      )}
      {isReady ? (
        children
      ) : (
        <section className="erp-card erp-card--pad">
          {isFetching ? (
            <Skeleton active paragraph={{ rows: 8 }} />
          ) : (
            <EmptyState {...emptyState()} />
          )}
        </section>
      )}
    </PageContainer>
  );
}
