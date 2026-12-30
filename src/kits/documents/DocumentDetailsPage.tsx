import type { TableColumnsType } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  AppIcon,
  DataTable,
  DescriptionList,
  DetailSection,
  DetailsPageLayout,
  TotalList,
  type ActionItem,
  type MoneyProgress,
  type TotalRow,
} from '@/shared/ui';
import { formatDate } from '@/shared/utils';
import { DocumentHistory, type DocumentEvent } from './DocumentHistory';
import { DocumentStatusTag, type DocumentStatus } from './DocumentStatusTag';

export interface DocumentDetails<Line> {
  icon: ReactNode;
  code: string;
  status: DocumentStatus;
  about: { icon: ReactNode; label: string };
  date: string;
  place: string;
  actions: ActionItem[];
  money: TotalRow[];
  progress?: MoneyProgress;
  info: [label: string, value: ReactNode][];
  totals: TotalRow[];
  settingsKey: string;
  rowKey: Extract<keyof Line, string>;
  columns: TableColumnsType<Line>;
  lines: Line[];
  history?: DocumentEvent[];
}

export interface DocumentDetailsPageProps<Line> {
  loading: boolean;
  error?: string;
  missingTitle: string;
  backTo: string;
  document?: DocumentDetails<Line>;
}

export function DocumentDetailsPage<Line extends object>({
  loading,
  error,
  missingTitle,
  backTo,
  document,
}: DocumentDetailsPageProps<Line>) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <DetailsPageLayout
      loading={loading}
      missing={!document}
      missingTitle={error || missingTitle}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(backTo, { replace: true }),
        },
      ]}
      {...(document && {
        crumbs: [document.code],
        header: {
          icon: document.icon,
          title: document.code,
          backTo,
          tags: <DocumentStatusTag status={document.status} />,
          meta: [
            { key: 'about', ...document.about },
            {
              key: 'date',
              icon: <AppIcon name="calendar" />,
              label: formatDate(document.date),
            },
            { key: 'place', icon: <AppIcon name="warehouse" />, label: document.place },
          ],
          actions: document.actions,
        },
        money: { rows: document.money, progress: document.progress },
        tabs: [
          {
            key: 'items',
            label: `${t('document.sectionItems')} (${document.lines.length})`,
            sections: [
              {
                key: 'items',
                content: (
                  <DetailSection title={t('document.sectionItems')}>
                    <DataTable<Line>
                      settingsKey={document.settingsKey}
                      rowKey={document.rowKey}
                      mobileCards
                      columns={document.columns}
                      dataSource={document.lines}
                    />
                  </DetailSection>
                ),
              },
            ],
          },
          ...(document.history
            ? [
                {
                  key: 'history',
                  label: t('document.history'),
                  sections: [
                    { key: 'history', content: <DocumentHistory events={document.history} /> },
                  ],
                },
              ]
            : []),
        ],
        aside: [
          {
            key: 'details',
            content: (
              <DetailSection title={t('common.details')}>
                <DescriptionList
                  items={document.info
                    .filter(([, value]) => value)
                    .map(([label, value]) => ({ key: label, label, value }))}
                />
              </DetailSection>
            ),
          },
          {
            key: 'totals',
            content: (
              <DetailSection title={t('document.sectionTotals')}>
                <TotalList rows={document.totals} />
              </DetailSection>
            ),
          },
        ],
      })}
    />
  );
}
