import { App, Input, Select, Typography } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { focusNextInput, NumberCell, SearchBox } from '@/kits/documents';
import { AppIcon, RowActions, TitleCell } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { useHeadCategories, useHeadSearch, usePartnerSearch } from '../api';
import { AMOUNT_DECIMALS, TEXT_MAX, VOUCHER } from '../constants';
import { hasSides, isAdded, newLine, partnerTypeOf, totalsOf } from '../lines';
import type { JournalOptionDto, VoucherLine, VoucherType } from '../types';
import { HeadBalance } from './HeadBalance';

const money = (value: number) => formatMoney(value, { symbol: false });

function PartnerCell({
  line,
  onPick,
}: {
  line: VoucherLine;
  onPick: (partner: JournalOptionDto) => void;
}) {
  const { t } = useTranslation();
  const optionsFor = usePartnerSearch(line.ChartOfAccId);
  const partnerType = partnerTypeOf(line.ChartOfAccId);
  if (!partnerType) return line.PartnerName;
  return (
    <SearchBox<JournalOptionDto>
      label={`${t(`journal.${partnerType}`)}: ${line.ChartOfAccName}`}
      placeholder={t('journal.partnerPlaceholder')}
      optionsFor={optionsFor}
      picked={
        line.PartnerId
          ? { Value: line.PartnerId, Label: line.PartnerName ?? '', Code: null }
          : undefined
      }
      idOf={(row) => row.Value}
      nameOf={(row) => row.Label}
      detailOf={(row) => row.Code ?? ''}
      onPick={onPick}
    />
  );
}

export function VoucherLines({
  value: lines = [],
  onChange,
  type,
  needsAccount,
  excludedId,
  branchId,
  date,
}: {
  value?: VoucherLine[];
  onChange?: (lines: VoucherLine[]) => void;
  type: VoucherType;
  needsAccount: boolean;
  excludedId?: number;
  branchId?: number;
  date?: string;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [categoryId, setCategoryId] = useState<number>();
  const [newest, setNewest] = useState<number>();
  const categories = useHeadCategories();
  const optionsFor = useHeadSearch(type, categoryId, excludedId);
  const sides = hasSides(type);
  const hasPartners = lines.some((line) => line.PartnerId || partnerTypeOf(line.ChartOfAccId));
  const { debit, credit, total } = totalsOf(lines);

  const add = (head: JournalOptionDto) => {
    if (isAdded(lines, head.Value))
      return void message.info(t('document.alreadyAdded', { name: head.Label }));
    const line = newLine(type, head, lines);
    onChange?.([...lines, line]);
    setNewest(line.key);
  };

  return (
    <div className="erp-stack">
      <div className="erp-lines__tools">
        <SearchBox<JournalOptionDto>
          label={t('journal.headSearch')}
          placeholder={t(needsAccount ? 'journal.accountFirst' : 'journal.headPlaceholder')}
          disabled={needsAccount}
          optionsFor={optionsFor}
          idOf={(head) => head.Value}
          nameOf={(head) => head.Label}
          detailOf={(head) => head.Code ?? ''}
          tagOf={(head) => isAdded(lines, head.Value) && t('document.added')}
          onPick={add}
        />
        {type === VOUCHER.journal && (
          <Select<number>
            className="erp-w-full"
            aria-label={t('journal.category')}
            placeholder={t('journal.allCategories')}
            allowClear
            showSearch
            optionFilterProp="label"
            loading={categories.isFetching}
            options={categories.data}
            value={categoryId}
            onChange={setCategoryId}
          />
        )}
      </div>
      {lines.length > 0 && (
        <div className="erp-subtable erp-subtable--wide">
          <table onKeyDown={focusNextInput}>
            <thead>
              <tr>
                <th>{t('voucher.account')}</th>
                {hasPartners && <th>{t('voucher.partner')}</th>}
                <th>{t('document.remarks')}</th>
                {sides ? (
                  <>
                    <th>{t('voucher.debit')}</th>
                    <th>{t('voucher.credit')}</th>
                  </>
                ) : (
                  <th>{t('journal.amount')}</th>
                )}
                <th aria-label={t('table.actions')} />
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => {
                const labelOf = (key: string) => `${t(key)}: ${line.ChartOfAccName}`;
                const change = (patch: Partial<VoucherLine>) =>
                  onChange?.(
                    lines.map((other) => (other.key === line.key ? { ...other, ...patch } : other)),
                  );
                const amountCell = (label: string, IsDebit: boolean) => {
                  const isOwn = line.IsDebit === IsDebit;
                  return (
                    <td className="erp-lines__amount">
                      <NumberCell
                        aria-label={labelOf(label)}
                        autoFocus={isOwn && line.key === newest}
                        precision={AMOUNT_DECIMALS}
                        value={isOwn ? line.Amount : null}
                        onChange={(Amount) => change({ IsDebit, Amount })}
                      />
                    </td>
                  );
                };
                return (
                  <tr key={line.key}>
                    <td className="erp-lines__item">
                      <TitleCell
                        title={line.ChartOfAccName}
                        subtitle={
                          <>
                            {line.ChartOfAccCode}{' '}
                            <HeadBalance
                              chartofAccId={line.ChartOfAccId}
                              branchId={branchId}
                              transactionDate={date}
                            />
                          </>
                        }
                      />
                    </td>
                    {hasPartners && (
                      <td className="erp-lines__item">
                        <PartnerCell
                          line={line}
                          onPick={(partner) =>
                            change({ PartnerId: partner.Value, PartnerName: partner.Label })
                          }
                        />
                      </td>
                    )}
                    <td className="erp-lines__item">
                      <Input
                        aria-label={labelOf('document.remarks')}
                        maxLength={TEXT_MAX}
                        value={line.Remarks}
                        onChange={(event) => change({ Remarks: event.target.value })}
                      />
                    </td>
                    {sides ? (
                      <>
                        {amountCell('voucher.debit', true)}
                        {amountCell('voucher.credit', false)}
                      </>
                    ) : (
                      amountCell('journal.amount', false)
                    )}
                    <td>
                      <RowActions
                        actions={[
                          {
                            key: 'remove',
                            label: labelOf('document.remove'),
                            icon: <AppIcon name="delete" />,
                            danger: true,
                            onClick: () =>
                              onChange?.(lines.filter((other) => other.key !== line.key)),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={hasPartners ? 3 : 2}>
                  <strong>{t('table.total')}</strong>{' '}
                  {sides && debit !== credit && (
                    <Typography.Text type="danger">
                      {t('journal.difference', { amount: money(Math.abs(debit - credit)) })}
                    </Typography.Text>
                  )}
                </td>
                {(sides ? [debit, credit] : [total]).map((amount, index) => (
                  <td key={index} className="erp-lines__num">
                    <strong>{money(amount)}</strong>
                  </td>
                ))}
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
