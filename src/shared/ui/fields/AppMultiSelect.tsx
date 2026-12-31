import { Button, Select, type SelectProps } from 'antd';
import { useTranslation } from 'react-i18next';
import { useDisclosure } from '@/shared/hooks/useDisclosure';
import { OptionList } from '@/shared/ui/filters/OptionList';
import { BottomSheet } from '@/shared/ui/overlays/BottomSheet';
import { useFieldLabel, usePhoneForm } from './phone-form';
import { leavesOf, type AppSelectOption } from './select-option';

export type AppMultiSelectProps<
  Value extends AppSelectOption['value'],
  Option extends AppSelectOption = AppSelectOption,
> = Omit<SelectProps<Value[], Option>, 'mode' | 'open' | 'onChange' | 'onSelect'> & {
  onChange?: (values: Value[], options: Option[]) => void;
  onSelect?: (value: Value, option: Option) => void;
};

function SheetMultiSelect<Value extends AppSelectOption['value'], Option extends AppSelectOption>({
  options = [],
  value: given,
  maxCount = Infinity,
  notFoundContent,
  onSearch,
  onChange,
  onSelect,
  ...props
}: AppMultiSelectProps<Value, Option>) {
  const { t } = useTranslation();
  const label = useFieldLabel() ?? props['aria-label'];
  const sheet = useDisclosure();
  const leaves = leavesOf(options);
  const value = given ?? [];
  const chosen = value.map(String);

  const change = (next: Value[]) =>
    onChange?.(
      next,
      leaves.filter((leaf) => next.some((one) => one === leaf.value)),
    );
  const toggle = (picked: string) => {
    if (chosen.includes(picked)) return change(value.filter((one) => String(one) !== picked));
    const leaf = leaves.find((one) => String(one.value) === picked)!;
    change([...value, leaf.value as Value]);
    onSelect?.(leaf.value as Value, leaf);
  };
  const close = () => {
    sheet.onClose();
    onSearch?.('');
  };

  return (
    <>
      <Select<Value[], Option>
        {...props}
        mode="multiple"
        className="erp-touch-select is-multiple"
        value={value}
        options={options}
        open={false}
        showSearch={false}
        onOpenChange={(open) => open && sheet.onOpen()}
        onChange={change}
      />
      <BottomSheet
        open={sheet.open}
        onClose={close}
        title={label}
        extra={
          value.length > 0 && (
            <Button type="link" onClick={() => change([])}>
              {t('filter.clearOne')}
            </Button>
          )
        }
        actions={[{ key: 'done', label: t('common.done'), variant: 'primary', onClick: close }]}
      >
        <div className="erp-touch-options">
          <OptionList
            canFind={props.filterOption === false || undefined}
            label={String(label)}
            options={leaves.map((leaf) => ({
              ...leaf,
              value: String(leaf.value),
              disabled:
                leaf.disabled || (value.length >= maxCount && !chosen.includes(String(leaf.value))),
            }))}
            chosen={chosen}
            loading={!!props.loading}
            error={notFoundContent}
            onSearch={props.filterOption === false ? onSearch : undefined}
            onPick={(option) => toggle(option.value)}
          />
        </div>
      </BottomSheet>
    </>
  );
}

export function AppMultiSelect<
  Value extends AppSelectOption['value'],
  Option extends AppSelectOption = AppSelectOption,
>({ onChange, onSelect, ...props }: AppMultiSelectProps<Value, Option>) {
  return usePhoneForm() ? (
    <SheetMultiSelect<Value, Option> {...props} onChange={onChange} onSelect={onSelect} />
  ) : (
    <Select<Value[], Option>
      {...props}
      mode="multiple"
      onChange={(next, picked) => onChange?.(next, [picked ?? []].flat() as Option[])}
      onSelect={(value, option) => onSelect?.(value as Value, option)}
    />
  );
}
