import { Button, Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { NumberCell, roundAmount } from '@/kits/documents';
import { TitleCell } from '@/shared/ui';
import { formatDate, formatMoney } from '@/shared/utils';
import { mayEnter, remainingOf } from '../calculation';
import type { AmountKey, PaymentLine } from '../types';

const AMOUNT_DECIMALS = 2;
const money = (value: number) => formatMoney(value, { symbol: false });

export function PaymentLineRow({
  line,
  serial,
  keys,
  showSupplier,
  onAmount,
}: {
  line: PaymentLine;
  serial: number;
  keys: AmountKey[];
  showSupplier: boolean;
  onAmount: (key: AmountKey, amount: number | null) => void;
}) {
  const { t } = useTranslation();
  const remaining = remainingOf(line);
  const isOver = remaining < 0;

  const inputOf = (key: AmountKey) => (
    <NumberCell
      aria-label={`${t(`supplierPayment.amount_${key}`)}: ${line.purchaseReceiveCode}`}
      value={line[key]}
      precision={AMOUNT_DECIMALS}
      disabled={!mayEnter(line, key)}
      status={isOver && line[key] ? 'error' : undefined}
      onChange={(amount) => onAmount(key, amount)}
    />
  );

  return (
    <tr>
      <td>{serial}</td>
      <td className="erp-lines__item">
        <TitleCell
          title={line.purchaseReceiveCode}
          subtitle={[
            formatDate(line.receiveDate),
            line.purchaseOrderCode,
            line.challanNO && t('document.challanIs', { no: line.challanNO }),
          ]
            .filter(Boolean)
            .join(' · ')}
        />
        {isOver && (
          <Typography.Text type="danger" className="erp-text-sm">
            {t('supplierPayment.onlyDue', { amount: money(line.pendingAmount) })}
          </Typography.Text>
        )}
      </td>
      {showSupplier && (
        <td>
          <TitleCell title={line.supplierName} subtitle={line.mobile} />
        </td>
      )}
      <td className="erp-lines__num">
        <TitleCell
          title={money(line.netAmount)}
          subtitle={[
            line.vatAmount > 0 && t('supplierPayment.vatIs', { amount: money(line.vatAmount) }),
            line.returnAmount > 0 &&
              t('supplierPayment.returnedIs', { amount: money(line.returnAmount) }),
          ]
            .filter(Boolean)
            .join(' · ')}
        />
      </td>
      <td className="erp-lines__num">{money(line.paidAmount)}</td>
      <td className="erp-lines__num">{money(line.pendingAmount)}</td>
      {keys.map((key) =>
        key === 'rowAmount' ? (
          <td key={key} className="erp-lines__pay">
            <Space.Compact block>
              {inputOf(key)}
              <Button
                tabIndex={-1}
                aria-label={`${t('supplierPayment.full')}: ${line.purchaseReceiveCode}`}
                onClick={() =>
                  onAmount(key, Math.max(roundAmount(remaining + (line.rowAmount ?? 0)), 0))
                }
              >
                {t('supplierPayment.full')}
              </Button>
            </Space.Compact>
          </td>
        ) : (
          <td key={key} className="erp-lines__money">
            {inputOf(key)}
          </td>
        ),
      )}
      <td className="erp-lines__num">
        <strong>{money(remaining)}</strong>
      </td>
    </tr>
  );
}
