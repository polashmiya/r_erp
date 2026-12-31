import { Segmented } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMe, useSessionStore } from '@/shared/session';
import { PageContainer, StatusTag, useGreeting } from '@/shared/ui';
import { KpiGrid } from '../components/KpiGrid';
import { ModulesCard, UnitCard } from '../components/ModulesCard';
import { CashFlow, PaymentMethods, SalesAndPurchases, SalesTrend } from '../components/SalesCharts';
import { Branches, BusyHours, Categories, TopItems } from '../components/SalesDetails';
import { SalesHero } from '../components/SalesHero';
import { Approvals, Dues, LatestActivity, LowStock, StockHealth } from '../components/StockAndDues';
import { PERIODS, sampleOf, type Period } from '../sample';
import '../dashboard.css';

export function DashboardPage() {
  const { t } = useTranslation();
  const greeting = useGreeting();
  const me = useMe();
  const unit = useSessionStore((s) => s.unit);
  const [period, setPeriod] = useState<Period>('month');
  const data = sampleOf(period);

  return (
    <PageContainer
      title={t('dashboard.greeting', { greeting, name: me?.UserFirstName || me?.UserLoginId })}
      subTitle={unit && t('dashboard.workingIn', { unit: unit.name })}
      tags={<StatusTag tone="warning">{t('dashboard.sample')}</StatusTag>}
      extra={
        <Segmented<Period>
          className="erp-tabs dash-period"
          value={period}
          onChange={setPeriod}
          options={PERIODS.map((value) => ({ value, label: t(`dashboard.period_${value}`) }))}
        />
      }
    >
      <div className="dash-grid">
        <SalesHero data={data} period={period} />
        <KpiGrid kpis={data.kpis} />
        <SalesTrend data={data} period={period} />
        <PaymentMethods data={data} />
        <SalesAndPurchases />
        <CashFlow data={data} period={period} />
        <BusyHours />
        <Categories data={data} />
        <Branches data={data} />
        <TopItems data={data} />
        <StockHealth />
        <LowStock />
        <Dues />
        <Approvals />
        <LatestActivity />
      </div>
      <ModulesCard />
      <UnitCard />
    </PageContainer>
  );
}
