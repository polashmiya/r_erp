import { Form, InputNumber, Space } from 'antd';
import { useTranslation } from 'react-i18next';
import { MAX_AMOUNT } from '@/modules/system-setup/supplier-profile/constants';
import { AppSelect, Field, FieldSection, MiniStatGrid, MoneyInput } from '@/shared/ui';
import { currencySymbol, formatMoney, formatPercent } from '@/shared/utils';
import { PRICE_BASES, PRICE_UNITS } from '../constants';
import { calculatePrice, profitOf } from '../request';
import type { ItemFormValues } from '../types';
import type { ItemFieldsProps } from './ItemBasicFields';

export function ItemPriceFields({ row }: ItemFieldsProps) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<ItemFormValues>();
  const cost = Form.useWatch('CostPrice', form) ?? 0;
  const sales = Form.useWatch('SalesPrice', form) ?? 0;
  const { profit, grossProfit, markup } = profitOf(cost, sales);

  const calculate = () => form.setFieldsValue(calculatePrice(form.getFieldsValue(true)));
  const priceChanged = (base: ItemFormValues['priceBase']) => {
    if (form.getFieldValue('priceBase') === base) calculate();
  };

  const required = (label: string) => ({
    required: true,
    message: t('field.required', { label }),
  });
  const notNegative = { type: 'number' as const, min: 0, message: t('field.min', { min: 0 }) };
  const coversCost = {
    validator: (_rule: unknown, value?: number | null) => {
      const costPrice = form.getFieldValue('CostPrice') as number | null | undefined;
      const unchanged = row?.SalesPrice === value && row?.CostPrice === costPrice;
      return unchanged || value == null || value >= (costPrice ?? 0)
        ? Promise.resolve()
        : Promise.reject(new Error(t('itemProfile.salesTooLow')));
    },
  };

  return (
    <FieldSection title={t('itemProfile.sectionPrice')} columns={2}>
      <Field
        name="CostPrice"
        label={t('itemProfile.cost')}
        rules={[required(t('itemProfile.cost')), notNegative]}
      >
        <MoneyInput max={MAX_AMOUNT} precision={undefined} onChange={() => priceChanged('cost')} />
      </Field>
      <Field
        name="SalesPrice"
        label={t('itemProfile.sales')}
        dependencies={['CostPrice']}
        rules={[required(t('itemProfile.sales')), coversCost]}
      >
        <MoneyInput max={MAX_AMOUNT} precision={undefined} onChange={() => priceChanged('sale')} />
      </Field>
      <Field
        label={t('itemProfile.calculator')}
        extra={t('itemProfile.calculatorHint')}
        className="erp-field-span-2"
      >
        <Space.Compact block>
          <Form.Item name="priceBase" noStyle>
            <AppSelect
              aria-label={t('itemProfile.priceBase')}
              options={PRICE_BASES.map((value) => ({
                value,
                label: t(`itemProfile.priceBase_${value}`),
              }))}
              onChange={calculate}
            />
          </Form.Item>
          <Form.Item name="priceChange" noStyle>
            <InputNumber<number>
              className="erp-w-full"
              aria-label={t('itemProfile.priceChange')}
              min={0}
              controls={false}
              onChange={calculate}
            />
          </Form.Item>
          <Form.Item name="priceUnit" noStyle>
            <AppSelect
              aria-label={t('itemProfile.priceUnit')}
              options={PRICE_UNITS.map((value) => ({
                value,
                label: value === 'percent' ? '%' : currencySymbol(),
              }))}
              onChange={calculate}
            />
          </Form.Item>
        </Space.Compact>
      </Field>
      <div className="erp-field-span-2">
        <MiniStatGrid
          items={[
            { key: 'profit', label: t('itemProfile.profit'), value: formatMoney(profit) },
            { key: 'gp', label: t('itemProfile.grossProfit'), value: formatPercent(grossProfit) },
            { key: 'markup', label: t('itemProfile.markup'), value: formatPercent(markup) },
            ...(row
              ? [
                  {
                    key: 'average',
                    label: t('itemProfile.averageCost'),
                    value: formatMoney(row.AverageCostPrice),
                  },
                ]
              : []),
          ]}
        />
      </div>
    </FieldSection>
  );
}
