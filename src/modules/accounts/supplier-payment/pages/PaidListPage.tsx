import { App, type TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DocumentListPage, ReasonModal, useAttempt } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { VoucherModal, type VoucherRef } from '@/kits/vouchers';
import { useDisclosure } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import { AppIcon, TitleCell } from '@/shared/ui';
import { API_DATE_FORMAT, formatDate, formatMoney, saveBlob, type CsvColumn } from '@/shared/utils';
import { paidList, useDeletePayment, useFetchPaymentPdf } from '../api';
import { useListProps } from '../components/useListProps';
import { PAID_EXPORT_FILE, SUPPLIER_PAYMENT } from '../constants';
import { SUPPLIER_FILTERS } from '../request';
import type { PaidBillDto } from '../types';

export function PaidListPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const access = usePermission(SUPPLIER_PAYMENT);
  const listProps = useListProps('supplierPaid');
  const attempt = useAttempt();
  const fetchPdf = useFetchPaymentPdf();
  const remove = useDeletePayment();
  const removing = useDisclosure<PaidBillDto>();
  const [voucher, setVoucher] = useState<VoucherRef>();

  const nameOf = (row: PaidBillDto) => row.voucherNo || String(row.duePaymentId);
  const paidFrom = (row: Partial<PaidBillDto>) =>
    t(`supplierPayment.mode_${row.isBank ? 'bank' : 'cash'}`);

  const openVoucher = (row: PaidBillDto) =>
    row.subledgerId > 0 && setVoucher({ id: row.subledgerId, isPosted: true });

  const submitRemove = async (reason: string) => {
    const payment = removing.data!;
    try {
      await remove.mutateAsync({ payment, reason });
      void message.success(t('supplierPayment.deleted', { code: nameOf(payment) }));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  const columns: TableColumnsType<PaidBillDto> = [
    {
      key: 'voucher',
      title: t('supplierPayment.voucherNo'),
      render: (_value, row) => <TitleCell title={nameOf(row)} subtitle={row.moneyReceiptNo} />,
    },
    {
      key: 'date',
      title: t('supplierPayment.paymentDate'),
      render: (_value, row) => formatDate(row.receiveDate),
    },
    {
      key: 'supplier',
      title: t('document.supplier'),
      render: (_value, row) => <TitleCell title={row.supplierName} subtitle={row.partnerMobile} />,
    },
    {
      key: 'amount',
      title: t('supplierPayment.paid'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.paidAmount),
    },
    { key: 'grns', title: t('supplierPayment.grns'), dataIndex: 'invoiceNo' },
    {
      key: 'from',
      title: t('supplierPayment.paidFrom'),
      render: (_value, row) => <TitleCell title={paidFrom(row)} subtitle={row.instrumentNo} />,
    },
    { key: 'remarks', title: t('document.remarks'), dataIndex: 'remarks' },
    { key: 'user', title: t('document.createdBy'), dataIndex: 'userName' },
  ];

  const exportColumns: CsvColumn<Partial<PaidBillDto>>[] = [
    { header: t('supplierPayment.voucherNo'), value: (row) => row.voucherNo },
    {
      header: t('supplierPayment.paymentDate'),
      value: (row) => row.receiveDate && dayjs(row.receiveDate).format(API_DATE_FORMAT),
    },
    { header: t('document.supplier'), value: (row) => row.supplierName },
    { header: t('supplierPayment.grns'), value: (row) => row.invoiceNo },
    {
      header: t('supplierPayment.paidFrom'),
      value: (row) => (row.duePaymentId ? paidFrom(row) : null),
    },
    { header: t('supplierPayment.instrumentNo'), value: (row) => row.instrumentNo },
    { header: t('supplierPayment.moneyReceiptNo'), value: (row) => row.moneyReceiptNo },
    { header: t('document.remarks'), value: (row) => row.remarks },
    { header: t('document.createdBy'), value: (row) => row.userName },
    { header: t('supplierPayment.paid'), value: (row) => row.paidAmount },
  ];

  return (
    <>
      <DocumentListPage
        {...listProps}
        api={paidList}
        defaultFilters={SUPPLIER_FILTERS}
        columns={columns}
        totalsOf={(totals) => ({ amount: formatMoney(totals.paidAmount) })}
        rowKey="duePaymentId"
        onRowClick={openVoucher}
        rowActions={(row) => [
          {
            key: 'voucher',
            label: t('supplierPayment.viewVoucher'),
            icon: <AppIcon name="eye" />,
            hidden: !row.subledgerId,
            onClick: () => openVoucher(row),
          },
          {
            key: 'pdf',
            label: t('supplierPayment.pdf'),
            icon: <AppIcon name="file-pdf" />,
            onClick: () =>
              attempt(async () => saveBlob(`${nameOf(row)}.pdf`, await fetchPdf(row.duePaymentId))),
          },
          {
            key: 'delete',
            label: t('supplierPayment.delete'),
            icon: <AppIcon name="delete" />,
            danger: true,
            hidden: !access.delete,
            onClick: () => removing.onOpen(row),
          },
        ]}
        exportFile={PAID_EXPORT_FILE}
        exportColumns={exportColumns}
        exportTotals={(totals) => ({ ...totals, voucherNo: t('table.total') })}
      />
      <VoucherModal voucher={voucher} onClose={() => setVoucher(undefined)} />
      <ReasonModal
        open={removing.open}
        title={t('supplierPayment.deleteTitle', { code: removing.data && nameOf(removing.data) })}
        text={t('supplierPayment.deleteText')}
        label="supplierPayment.deleteReason"
        submitText={t('supplierPayment.delete')}
        onSubmit={submitRemove}
        onClose={removing.onClose}
      />
    </>
  );
}
