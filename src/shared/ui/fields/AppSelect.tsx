import { Button, Select, type SelectProps } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useDisclosure } from '@/shared/hooks/useDisclosure';
import { OptionList } from '@/shared/ui/filters/OptionList';
import { BottomSheet } from '@/shared/ui/overlays/BottomSheet';
import { useFieldLabel, usePhoneForm } from './phone-form';

export interface AppSelectOption {
  value: string | number;
  label: ReactNode;
  detail?: ReactNode;
  disabled?: boolean;
}

export type AppSelectProps<Option extends AppSelectOption> = Omit<
  SelectProps<Option['value'], Option>,
  'mode' | 'open'
>;

function SheetSelect<Option extends AppSelectOption>({
  allowClear,
  showSearch: _showSearch,
  options = [],
  value,
  notFoundContent,
  onSearch,
  onChange,
  onOpenChange,
  ...props
}: AppSelectProps<Option>) {
  const { t } = useTranslation();
  const label = useFieldLabel() ?? props['aria-label'];
  const sheet = useDisclosure();
  const isSet = value !== undefined && value !== null;

  const open = () => {
    sheet.onOpen();
    onOpenChange?.(true);
  };
  const close = () => {
    sheet.onClose();
    onOpenChange?.(false);
    onSearch?.('');
  };
  const choose = (option?: Option) => {
    onChange?.(option?.value as Option['value'], option);
    close();
  };

  return (
    <>
      <Select<Option['value'], Option>
        {...props}
        className="erp-touch-select"
        value={value}
        options={options}
        open={false}
        showSearch={false}
        onOpenChange={(isOpen) => isOpen && open()}
      />
      <BottomSheet
        open={sheet.open}
        onClose={close}
        title={label}
        extra={
          allowClear &&
          isSet && (
            <Button type="link" onClick={() => choose()}>
              {t('filter.clearOne')}
            </Button>
          )
        }
      >
        <div className="erp-touch-options">
          <OptionList
            canFind
            label={String(label)}
            options={options.map((option) => ({ ...option, value: String(option.value) }))}
            chosen={isSet ? [String(value)] : []}
            loading={!!props.loading}
            error={notFoundContent}
            onSearch={onSearch}
            onPick={(picked) =>
              choose(options.find((option) => String(option.value) === picked.value))
            }
          />
        </div>
      </BottomSheet>
    </>
  );
}

export function AppSelect<Option extends AppSelectOption>(props: AppSelectProps<Option>) {
  return usePhoneForm() ? (
    <SheetSelect<Option> {...props} />
  ) : (
    <Select<Option['value'], Option> {...props} />
  );
}
