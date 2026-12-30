import { Form, Input, Select } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { SearchBox, useRequired } from '@/kits/documents';
import { LEDGER } from '@/kits/ledger';
import { OptionSelect, useBranchOptions } from '@/kits/lookups';
import { PeriodPicker, type Period } from '@/kits/reports';
import { Field, FieldInput } from '@/shared/ui';
import { useLedgerAccounts, usePartnerGroups, usePartnerSearch } from '../api';
import { LEDGER_TYPES, MAX_MONTHS, VIEWS } from '../constants';
import { hasPartner, hasPartnerGroup, isAsOf } from '../request';
import type { PartnerOption, ReportType, StatementFilters } from '../types';

function PartnerField({
  typeCode,
  value,
  onChange,
  ...props
}: {
  id?: string;
  typeCode: 'Customer' | 'Supplier';
  value?: PartnerOption;
  onChange?: (partner?: PartnerOption) => void;
}) {
  const { t } = useTranslation();
  return (
    <SearchBox<PartnerOption>
      {...props}
      label={t(`statement.partner${typeCode}`)}
      placeholder={t(`statement.all${typeCode}s`)}
      optionsFor={usePartnerSearch(typeCode)}
      picked={value}
      idOf={(row) => row.Value}
      nameOf={(row) => row.Label}
      detailOf={(row) => row.Code ?? ''}
      onPick={onChange!}
      onClear={() => onChange?.()}
    />
  );
}

function LedgerFields() {
  const { t } = useTranslation();
  const required = useRequired();
  const form = Form.useFormInstance<StatementFilters>();
  const type = Form.useWatch('ledgerType', { form, preserve: true }) ?? LEDGER.account;
  const isMixed = type === LEDGER.partnersOfAccount;
  const accounts = useLedgerAccounts(isMixed);
  const groups = usePartnerGroups(type);
  const typeCode = type === LEDGER.customer ? 'Customer' : 'Supplier';

  return (
    <>
      <Field name="ledgerType" label={t('statement.ledgerOf')}>
        <Select
          options={LEDGER_TYPES.map((value) => ({
            value,
            label: t(
              value === LEDGER.partnersOfAccount ? 'statement.byAccount' : `ledger.type_${value}`,
            ),
          }))}
          onChange={() => form.setFieldsValue({ partner: undefined, partnerGroupId: undefined })}
        />
      </Field>
      {type === LEDGER.account && (
        <Field name="accountIds" label={t('statement.accounts')}>
          <Select
            mode="multiple"
            maxTagCount="responsive"
            allowClear
            optionFilterProp="label"
            placeholder={t('statement.allAccounts')}
            options={accounts.data}
            loading={accounts.isFetching}
          />
        </Field>
      )}
      {isMixed && (
        <Field
          name="accountId"
          label={t('statement.account')}
          rules={required('statement.account')}
        >
          <OptionSelect source={accounts} />
        </Field>
      )}
      {hasPartner(type) && (
        <Field name="partner" label={t(`statement.partner${typeCode}`)}>
          <PartnerField typeCode={typeCode} />
        </Field>
      )}
      {hasPartnerGroup(type) && (
        <>
          <Field name="partnerGroupId" label={t('statement.partnerGroup')}>
            <OptionSelect source={groups} placeholder={t('statement.allGroups')} />
          </Field>
          <Field name="search" label={t('statement.search')}>
            <Input allowClear placeholder={t('statement.searchPlaceholder')} />
          </Field>
        </>
      )}
    </>
  );
}

export function StatementFields({ report }: { report: ReportType }) {
  const { t } = useTranslation();
  const required = useRequired();
  const form = Form.useFormInstance<StatementFilters>();
  const view = Form.useWatch('view', { form, preserve: true }) ?? 'standard';
  const branches = useBranchOptions();

  return (
    <>
      <Field name="view" label={t('statement.viewBy')}>
        <Select
          options={VIEWS[report].map((value) => ({ value, label: t(`statement.view.${value}`) }))}
        />
      </Field>
      {report === 'ledger' && <LedgerFields />}
      {view === 'byBranch' ? (
        <Field name="branchIds" label={t('statement.branches')}>
          <Select
            mode="multiple"
            maxTagCount="responsive"
            allowClear
            optionFilterProp="label"
            placeholder={t('report.allBranches')}
            options={branches.data}
            loading={branches.isFetching}
          />
        </Field>
      ) : (
        <Field name="branchId" label={t('document.branch')}>
          <OptionSelect source={branches} placeholder={t('report.allBranches')} />
        </Field>
      )}
      {isAsOf(report, { view }) && (
        <Field name="asOf" label={t('statement.asOf')} rules={required('statement.asOf')}>
          <FieldInput dataType="date" />
        </Field>
      )}
      {!isAsOf(report, { view }) && view !== 'byMonth' && (
        <Field name="period" label={t('report.period')} className="erp-report__period">
          <PeriodPicker />
        </Field>
      )}
      {view === 'byMonth' && (
        <Field
          name="months"
          label={t('statement.months')}
          className="erp-report__period"
          rules={[
            {
              validator: (_rule, [from, to]: Period) =>
                report === 'trial' && dayjs(to).diff(from, 'month') >= MAX_MONTHS
                  ? Promise.reject(new Error(t('statement.tooManyMonths', { count: MAX_MONTHS })))
                  : Promise.resolve(),
            },
          ]}
        >
          <PeriodPicker byMonth />
        </Field>
      )}
    </>
  );
}
