import { Button, Form, Skeleton, Space, type FormInstance } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import type { ApiError } from '@/shared/api';
import { AppIcon, EmptyState, FieldGrid, PageContainer } from '@/shared/ui';

export interface ReportPageProps<Values extends object> {
  title: string;
  subtitle: string;
  tabs?: ReactNode;
  form: FormInstance<Values>;
  initialValues: Values;
  filters: ReactNode;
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
  report,
  isEmpty,
  onPrint,
  onExport,
  children,
}: ReportPageProps<Values>) {
  const { t } = useTranslation();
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

  return (
    <PageContainer
      fill
      title={title}
      subTitle={subtitle}
      actions={[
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
      ]}
    >
      {tabs}
      <section className="erp-card erp-card--pad erp-report__filters">
        <Form<Values>
          form={form}
          layout="vertical"
          className="erp-form"
          initialValues={initialValues}
          onFinish={() => report.view(form.getFieldsValue(true) as Values)}
        >
          <FieldGrid columns={4}>
            {filters}
            <Form.Item className="erp-report__actions">
              <Space>
                <Button
                  onClick={() => {
                    form.resetFields();
                    report.clear();
                  }}
                >
                  {t('common.reset')}
                </Button>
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
          </FieldGrid>
        </Form>
      </section>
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
