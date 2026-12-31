import { Alert, Form } from 'antd';
import dayjs from 'dayjs';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PrintTable, useAttempt, type PrintColumn } from '@/kits/documents';
import { PartyLedgerModal, type LedgerTarget } from '@/kits/ledger';
import { EXPORT_DATE_FORMAT } from '@/kits/master-data';
import { ReportPage, ReportPrint, useReport } from '@/kits/reports';
import { TreeLabel } from '@/shared/ui';
import { downloadXlsx, formatMoney, formatNumber } from '@/shared/utils';
import { fetchStatement } from '../api';
import {
  ACCOUNT_DEPTH,
  EXPORT_INDENT,
  LANDSCAPE_COLUMNS,
  MIN_DIFFERENCE,
  STATEMENT_FILES,
} from '../constants';
import { hasPartner, newStatementFilters } from '../request';
import { buildStatement } from '../statement';
import { visibleLines } from '../tree';
import type { ReportType, StatementFilters, StatementLine, StatementOptions } from '../types';
import { StatementFields } from './StatementFields';
import { StatementTable } from './StatementTable';
import { useStatementDetails } from './useStatementDetails';

function switchesOf(report: ReportType, { view, ledgerType }: StatementFilters) {
  const switches: (keyof StatementOptions)[] = [];
  if (report === 'ledger' && hasPartner(ledgerType)) switches.push('onlyAdvances');
  const hasZeroRows =
    report === 'trial' ? view !== 'standard' : view === 'standard' || view === 'byBranch';
  if (report !== 'ledger' && hasZeroRows) switches.push('showZero');
  return [...switches, 'whole' as const];
}

export function StatementReport({ report, tabs }: { report: ReportType; tabs: ReactNode }) {
  const { t } = useTranslation();
  const attempt = useAttempt();
  const [form] = Form.useForm<StatementFilters>();
  const [initialValues] = useState(() => newStatementFilters(report));
  const query = useReport<StatementFilters, unknown>(report, fetchStatement(report));
  const detailsOf = useStatementDetails(report);
  const [options, setOptions] = useState<StatementOptions>({
    showZero: false,
    onlyAdvances: false,
    whole: false,
  });
  const [level, setLevel] = useState<number>(ACCOUNT_DEPTH);
  const [toggled, setToggled] = useState<string[]>([]);
  const [target, setTarget] = useState<LedgerTarget>();
  const [printing, setPrinting] = useState(false);

  const { values, data } = query;
  const statement = values && data ? buildStatement(report, data, values, options, t) : undefined;
  const isOpen = ({ key, depth }: StatementLine) => toggled.includes(key) !== depth < level;
  const lines = visibleLines(statement?.lines ?? [], isOpen);
  const isTree = report !== 'ledger' && lines.some((line) => line.kind === 'group');
  const difference = Math.abs(statement?.difference ?? 0);

  const title = [
    t(`statement.report.${report}`),
    values && values.view !== 'standard' && `(${t(`statement.view.${values.view}`)})`,
  ]
    .filter(Boolean)
    .join(' ');
  const details = values ? detailsOf(values) : [];
  const format = (value: number) => {
    if (!value) return '—';
    return options.whole ? formatNumber(value) : formatMoney(value, { symbol: false });
  };

  const texts = [
    { key: 'name' as const, title: t('statement.name') },
    { key: 'code' as const, title: t('statement.code') },
    {
      key: 'detail' as const,
      title: t(report === 'ledger' ? 'statement.partnerGroup' : 'document.branch'),
    },
  ].filter(({ key }) => key === 'name' || lines.some((line) => line[key]));

  const printColumns: PrintColumn<StatementLine>[] = [
    ...texts.map(({ key, title: name }) => ({
      key,
      title: name,
      render: (line: StatementLine) =>
        key === 'name' && line.depth ? (
          <TreeLabel depth={line.depth}>{line.name}</TreeLabel>
        ) : (
          line[key]
        ),
    })),
    ...(statement?.columns ?? []).map(({ key, title: name }, index) => ({
      key,
      title: name,
      isNumber: true,
      render: (line: StatementLine) => format(line.values[index]!),
      total: statement?.total && format(statement.total.values[index] ?? 0),
    })),
  ];

  const exportRows = () =>
    attempt(() => {
      const total: StatementLine[] = statement?.total
        ? [{ ...statement.total, key: 'total', kind: 'total', depth: 0 }]
        : [];
      return downloadXlsx(
        `${STATEMENT_FILES[report]}_${dayjs().format(EXPORT_DATE_FORMAT)}`,
        [...lines, ...total],
        [
          ...texts.map(({ key, title: header }) => ({
            header,
            value: (line: StatementLine) =>
              key === 'name' ? EXPORT_INDENT.repeat(line.depth) + line.name : line[key],
          })),
          ...statement!.columns.map(({ title: header }, index) => ({
            header,
            value: (line: StatementLine) => line.values[index] ?? 0,
          })),
        ],
        {
          heading: [title, details.join(' · ')],
          isBold: (line) => line.kind === 'group' || line.kind === 'total',
        },
      );
    });

  return (
    <>
      <ReportPage<StatementFilters>
        title={t('statement.title')}
        subtitle={t('statement.subtitle')}
        tabs={tabs}
        form={form}
        initialValues={initialValues}
        filters={<StatementFields report={report} />}
        details={details}
        report={query}
        isEmpty={!lines.length && !options.onlyAdvances}
        onPrint={() => setPrinting(true)}
        onExport={exportRows}
      >
        {difference >= MIN_DIFFERENCE && (
          <Alert
            type="warning"
            showIcon
            title={t(`statement.difference.${report}`, { amount: formatMoney(difference) })}
          />
        )}
        {statement && values && (
          <StatementTable
            report={report}
            statement={statement}
            lines={lines}
            texts={texts}
            loading={query.isFetching}
            format={format}
            level={isTree ? level : undefined}
            onLevelChange={(next) => {
              setLevel(next);
              setToggled([]);
            }}
            isOpen={isOpen}
            onToggle={({ key }) =>
              setToggled(
                toggled.includes(key)
                  ? toggled.filter((other) => other !== key)
                  : [...toggled, key],
              )
            }
            options={options}
            switches={switchesOf(report, values)}
            onOptionsChange={setOptions}
            onOpenLedger={(line) => setTarget(line.ledger)}
          />
        )}
      </ReportPage>
      <PartyLedgerModal target={target} onClose={() => setTarget(undefined)} />
      {printing && statement && (
        <ReportPrint
          title={title}
          details={details}
          landscape={statement.columns.length > LANDSCAPE_COLUMNS}
          onDone={() => setPrinting(false)}
        >
          <PrintTable
            columns={printColumns}
            lines={lines}
            hasSerial={false}
            lineClass={(line) => `is-${line.kind}`}
            totalLabel={statement.total?.name}
          />
        </ReportPrint>
      )}
    </>
  );
}
