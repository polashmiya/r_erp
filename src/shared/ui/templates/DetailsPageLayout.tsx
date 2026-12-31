import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import type { ActionItem } from '@/shared/ui/actions/types';
import { RecordHeader, type RecordHeaderProps } from '@/shared/ui/data-display/RecordHeader';
import { MoneyBar, type MoneyBarProps } from '@/shared/ui/data-display/MoneyBar';
import { PageState } from '@/shared/ui/feedback/PageState';
import { PageContainer } from '@/shared/ui/page/PageContainer';
import { SplitLayout } from '@/shared/ui/page/CardGrid';
import { FormCards, type FormSection } from './FormCards';
import { SectionTabs } from './SectionTabs';

export interface DetailsTab {
  key: string;
  label: ReactNode;
  sections: FormSection[];
}

export interface DetailsPageLayoutProps {
  loading?: boolean;
  missing?: boolean;
  missingTitle?: ReactNode;
  missingActions?: ActionItem[];
  crumbs?: string[];
  header?: RecordHeaderProps;
  money?: MoneyBarProps;
  tabs?: DetailsTab[];
  aside?: FormSection[];
  children?: ReactNode;
}

export function DetailsPageLayout({
  loading,
  missing,
  missingTitle,
  missingActions,
  crumbs,
  header,
  money,
  tabs: mainTabs = [],
  aside = [],
  children,
}: DetailsPageLayoutProps) {
  const { t } = useTranslation();
  const isNarrow = useIsPhone();
  const tabs =
    isNarrow && aside.length
      ? [
          ...mainTabs.slice(0, 1),
          { key: 'aside', label: t('common.details'), sections: aside },
          ...mainTabs.slice(1),
        ]
      : mainTabs;
  const main = (
    <div className="erp-details__main">
      {tabs.length > 1 ? (
        <SectionTabs
          tabs={tabs.map((tab) => ({
            key: tab.key,
            label: tab.label,
            content: <FormCards sections={tab.sections} />,
          }))}
        />
      ) : (
        <FormCards sections={tabs.flatMap((tab) => tab.sections)} />
      )}
    </div>
  );

  return (
    <PageState
      loading={loading}
      missing={missing}
      missingTitle={missingTitle}
      missingActions={missingActions}
    >
      <PageContainer title={false} crumbs={crumbs} backTo={header?.backTo}>
        <div className="erp-details">
          {header && <RecordHeader {...header} backTo={isNarrow ? undefined : header.backTo} />}
          {money && <MoneyBar {...money} />}
          {aside.length && !isNarrow ? (
            <SplitLayout main={main} aside={<FormCards sections={aside} />} />
          ) : (
            main
          )}
        </div>
        {children}
      </PageContainer>
    </PageState>
  );
}
