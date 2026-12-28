import { Button, Space } from 'antd';
import { useTranslation } from 'react-i18next';
import { NumberCell } from '@/kits/documents';
import { SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, formatMoney, formatQuantity } from '@/shared/utils';
import { grnAmounts, isReturned, type LineProblem } from '../calculation';
import type { GrnLine } from '../types';
import { LineNote } from './LineNote';

const money = (value: number) => formatMoney(value, { symbol: false });

export function GrnLineRow({
  line,
  serial,
  max,
  problem,
  otherVat,
  onQty,
}: {
  line: GrnLine;
  serial: number;
  max: number;
  problem: LineProblem | null;
  otherVat: boolean;
  onQty: (qty: number | null) => void;
}) {
  const { t } = useTranslation();
  const amounts = grnAmounts(line);
  const blocked = !isReturned(line) && (otherVat || max <= 0);
  const label = `${t('purchaseReturn.returnQty')}: ${line.ItemName} ${line.GrnCode}`;
  const note = problem ?? (blocked ? { key: otherVat ? 'otherVat' : 'noStock' } : null);

  return (
    <tr>
      <td>{serial}</td>
      <td className="erp-lines__item">
        <TitleCell
          title={
            <span className="erp-option__row">
              {line.ItemName}
              {line.IsFree && <SoftTag>{t('purchaseReturn.free')}</SoftTag>}
            </span>
          }
          subtitle={[line.ItemCode || line.Barcode, line.UomName].filter(Boolean).join(' · ')}
        />
        {note && <LineNote problem={note} isError={!!problem} />}
      </td>
      <td>
        <TitleCell title={line.GrnCode} subtitle={formatDate(line.GrnDate)} />
      </td>
      <td className="erp-lines__num">
        <TitleCell
          title={formatQuantity(line.ReturnableQty)}
          subtitle={t('purchaseReturn.ofReceived', { qty: formatQuantity(line.ReceivedQty) })}
        />
      </td>
      <td className="erp-lines__num">
        <TitleCell
          title={formatQuantity(line.CurrentStock)}
          subtitle={
            line.PendingReturnQty > 0 &&
            t('purchaseReturn.pendingIs', { qty: formatQuantity(line.PendingReturnQty) })
          }
        />
      </td>
      <td className="erp-lines__num">
        <TitleCell
          title={money(line.CostPrice)}
          subtitle={t('purchaseReturn.saleIs', { price: money(line.SalePrice) })}
        />
      </td>
      <td className="erp-lines__amount">
        <Space.Compact block>
          <NumberCell
            aria-label={label}
            value={line.Qty}
            disabled={blocked}
            status={problem ? 'error' : undefined}
            onChange={onQty}
          />
          <Button
            tabIndex={-1}
            disabled={blocked}
            aria-label={`${t('purchaseReturn.max')} ${label}`}
            onClick={() => onQty(max)}
          >
            {t('purchaseReturn.max')}
          </Button>
        </Space.Compact>
      </td>
      <td className="erp-lines__num">{money(amounts.discount)}</td>
      <td className="erp-lines__num">{money(amounts.vat)}</td>
      <td className="erp-lines__num">{money(amounts.other)}</td>
      <td className="erp-lines__num">
        <strong>{money(amounts.net)}</strong>
      </td>
    </tr>
  );
}
