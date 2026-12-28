import { Button, Space } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MoneyInput } from '@/shared/ui';

export function SpreadAmount({ onSpread }: { onSpread: (amount: number) => void }) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState<number | null>(null);
  const spread = () => amount && onSpread(amount);

  return (
    <Space.Compact>
      <MoneyInput
        compact
        className="erp-number is-money erp-lines__pay"
        aria-label={t('supplierPayment.spreadAmount')}
        placeholder={t('supplierPayment.spreadAmount')}
        value={amount}
        onChange={setAmount}
        onPressEnter={spread}
      />
      <Button disabled={!amount} onClick={spread}>
        {t('supplierPayment.spread')}
      </Button>
    </Space.Compact>
  );
}
