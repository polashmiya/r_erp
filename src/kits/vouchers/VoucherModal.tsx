import { Alert, Skeleton, type TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DocumentStatusTag } from '@/kits/documents';
import {
  AppIcon,
  AppModal,
  DataTable,
  DescriptionList,
  DetailSection,
  Timeline,
  TitleCell,
  type ActionItem,
} from '@/shared/ui';
import { useIsPhone } from '@/shared/hooks';
import { formatDate, formatDateTime } from '@/shared/utils';
import { useVoucher } from './api';
import { creditOf, debitOf, moneyText, sheetOf } from './rows';
import type { VoucherDto, VoucherRef, VoucherRowDto } from './types';
import { useVoucherInfo } from './useVoucherInfo';
import { VoucherPrint } from './VoucherPrint';

export function VoucherModal({
  voucher,
  actionsOf,
  onClose,
}: {
  voucher?: VoucherRef;
  actionsOf?: (voucher: VoucherDto) => ActionItem[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const infoOf = useVoucherInfo();
  const { data, isLoading, error } = useVoucher(voucher);
  const phone = useIsPhone();
  const [printing, setPrinting] = useState(false);
  const sheet = data && sheetOf(data);
  const hasPartner = sheet?.rows.some((row) => row.PartnerName || row.Remarks);

  const columns: TableColumnsType<VoucherRowDto> = [
    {
      key: 'account',
      title: t('voucher.account'),
      render: (_value, row) => (
        <TitleCell
          title={row.ChartOfAccName}
          subtitle={
            phone
              ? [row.ChartOfAccCode, row.PartnerName, row.Remarks].filter(Boolean).join(' · ')
              : row.ChartOfAccCode
          }
        />
      ),
    },
    ...(hasPartner && !phone
      ? [
          {
            key: 'partner',
            title: t('voucher.partner'),
            render: (_value: unknown, row: VoucherRowDto) => (
              <TitleCell title={row.PartnerName} subtitle={row.Remarks} />
            ),
          },
        ]
      : []),
    {
      key: 'debit',
      title: t('voucher.debit'),
      align: 'end',
      render: (_value, row) => moneyText(debitOf(row)),
    },
    {
      key: 'credit',
      title: t('voucher.credit'),
      align: 'end',
      render: (_value, row) => moneyText(creditOf(row)),
    },
  ];

  return (
    <>
      <AppModal
        open={!!voucher}
        size="lg"
        title={
          <span className="erp-option__row">
            {data?.Code ?? t('voucher.title')}
            {data && <DocumentStatusTag status={data.Status} />}
          </span>
        }
        subtitle={data?.VoucherTypeName}
        actions={[
          { key: 'close', label: t('common.close'), variant: 'text', onClick: onClose },
          ...((data && actionsOf?.(data)) ?? []),
          {
            key: 'print',
            label: t('document.print'),
            icon: <AppIcon name="print" />,
            variant: 'primary',
            disabled: !data,
            onClick: () => setPrinting(true),
          },
        ]}
        onClose={onClose}
      >
        {isLoading && <Skeleton active />}
        {error && <Alert type="error" showIcon title={error.message || t('master.failed')} />}
        {sheet && (
          <div className="erp-stack">
            {data.RejectReason && (
              <Alert
                type="error"
                showIcon
                title={t('document.rejectReason')}
                description={data.RejectReason}
              />
            )}
            <DescriptionList
              columns={2}
              items={infoOf(data).map(([label, value], index, all) => ({
                key: label,
                label,
                value,
                wide: index === all.length - 1,
              }))}
            />
            <DataTable<VoucherRowDto>
              settingsKey="voucher-rows"
              rowKey={(row) => sheet.rows.indexOf(row)}
              columns={columns}
              dataSource={sheet.rows}
              totals={{ debit: moneyText(sheet.debit), credit: moneyText(sheet.credit) }}
            />
            {data.AuditLog.length > 0 && (
              <DetailSection title={t('voucher.dateChanges')}>
                <Timeline
                  items={data.AuditLog.map((change) => ({
                    key: String(change.JournalVoucherAuditLogId),
                    title: t('voucher.dateChange', {
                      from: formatDate(change.OldTransactionDate),
                      to: formatDate(change.NewTransactionDate),
                    }),
                    detail: change.Remarks,
                    meta: `${change.ActionByName} · ${formatDateTime(change.ActionAt)}`,
                  }))}
                />
              </DetailSection>
            )}
          </div>
        )}
      </AppModal>
      {printing && data && <VoucherPrint voucher={data} onDone={() => setPrinting(false)} />}
    </>
  );
}
