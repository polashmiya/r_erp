import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useBu } from '@/shared/session';
import { AppIcon, DataTable, PageContainer, SoftTag, StatusTag } from '@/shared/ui';
import { useBusinessConfig } from '../api';
import { BUSINESS_CONFIG_LOCATION } from '../constants';
import type { BusinessConfigRow } from '../types';

export function BusinessConfigPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const config = useBusinessConfig();
  const rows: BusinessConfigRow[] = Object.entries(config.data ?? {}).map(([code, enabled]) => ({
    code,
    enabled,
  }));

  const columns: TableColumnsType<BusinessConfigRow> = [
    {
      key: 'name',
      title: t('businessConfig.colName'),
      render: (_value, { code }) => (
        <span className="erp-master-name">
          {t(`businessConfig.name.${code}`, { defaultValue: code })}
        </span>
      ),
    },
    {
      key: 'effect',
      title: t('businessConfig.colEffect'),
      render: (_value, { code }) => (
        <span className="erp-cell-whole">
          {t(`businessConfig.effect.${code}`, { defaultValue: '' })}
        </span>
      ),
    },
    {
      key: 'code',
      title: t('businessConfig.colCode'),
      render: (_value, { code }) => <SoftTag>{code}</SoftTag>,
    },
    {
      key: 'status',
      title: t('businessConfig.colStatus'),
      fixed: 'right',
      isCopy: false,
      render: (_value, { enabled }) => (
        <StatusTag tone={enabled ? 'success' : 'neutral'} dot>
          {enabled ? t('businessConfig.on') : t('businessConfig.off')}
        </StatusTag>
      ),
    },
  ];

  return (
    <PageContainer
      fill
      title={t('businessConfig.title')}
      subTitle={t('businessConfig.subtitle', { unit: bu.name })}
    >
      <DataTable<BusinessConfigRow>
        fill
        mobileCards
        settingsKey={BUSINESS_CONFIG_LOCATION}
        rowKey="code"
        columns={columns}
        dataSource={rows}
        loading={config.isFetching}
        empty={
          config.isError
            ? {
                title: t('businessConfig.loadFailed'),
                description: messageOf(config.error, t('master.failed')),
                actions: [
                  {
                    key: 'retry',
                    label: t('master.retry'),
                    icon: <AppIcon name="reload" />,
                    onClick: () => void config.refetch(),
                  },
                ],
              }
            : {
                title: t('businessConfig.emptyTitle'),
                description: t('businessConfig.emptyText'),
              }
        }
      />
    </PageContainer>
  );
}
