import { Button, Select, type SelectProps } from 'antd';
import { useTranslation } from 'react-i18next';
import { useDisclosure } from '@/shared/hooks/useDisclosure';
import { OptionList } from '@/shared/ui/filters/OptionList';
import { BottomSheet } from '@/shared/ui/overlays/BottomSheet';
import { useFieldLabel, usePhoneForm } from './phone-form';
import { leavesOf, type AppSelectOption } from './select-option';

export type AppMultiSelectProps<Value extends AppSelectOption['value']> = Omit<
  SelectProps<Value[], AppSelectOption>,
  'mode' | 'open' | 'onChange'
> & { onChange?: (values: Value[]) => void };

function SheetMultiSelect<Value extends AppSelectOption['value']>({
  options = [],
  value: given,
  notFoundContent,
  onChange,
  ...props
}: AppMultiSelectProps<Value>) {
  const { t } = useTranslation();
  const label = useFieldLabel() ?? props['aria-label'];
  const sheet = useDisclosure();
  const leaves = leavesOf(options);
  const value = given ?? [];

  const toggle = (picked: string) =>
    onChange?.(
      value.some((one) => String(one) === picked)
        ? value.filter((one) => String(one) !== picked)
        : [...value, leaves.find((leaf) => String(leaf.value) === picked)!.value as Value],
    );

  return (
    <>
      <Select<Value[], AppSelectOption>
        {...props}
        mode="multiple"
        className="erp-touch-select is-multiple"
        value={value}
        options={options}
        open={false}
        showSearch={false}
        onOpenChange={(open) => open && sheet.onOpen()}
        onChange={(next) => onChange?.(next)}
      />
      <BottomSheet
        open={sheet.open}
        onClose={sheet.onClose}
        title={label}
        extra={
          value.length > 0 && (
            <Button type="link" onClick={() => onChange?.([])}>
              {t('filter.clearOne')}
            </Button>
          )
        }
        actions={[
          {
            key: 'done',
            label: t('common.done'),
            variant: 'primary',
            onClick: sheet.onClose,
          },
        ]}
      >
        <div className="erp-touch-options">
          <OptionList
            canFind
            label={String(label)}
            options={leaves.map((leaf) => ({ ...leaf, value: String(leaf.value) }))}
            chosen={value.map(String)}
            loading={!!props.loading}
            error={notFoundContent}
            onPick={(option) => toggle(option.value)}
          />
        </div>
      </BottomSheet>
    </>
  );
}

export function AppMultiSelect<Value extends AppSelectOption['value']>({
  onChange,
  ...props
}: AppMultiSelectProps<Value>) {
  return usePhoneForm() ? (
    <SheetMultiSelect<Value> {...props} onChange={onChange} />
  ) : (
    <Select<Value[], AppSelectOption>
      {...props}
      mode="multiple"
      onChange={(next) => onChange?.(next)}
    />
  );
}
