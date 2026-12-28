import type { Rule } from 'antd/es/form';
import { useTranslation } from 'react-i18next';

export function useRequired() {
  const { t } = useTranslation();
  return (labelKey: string, isText = false): Rule[] => [
    {
      required: true,
      message: t('field.required', { label: t(labelKey) }),
      ...(isText && { whitespace: true }),
    },
  ];
}
