import { useTranslation } from 'react-i18next';

export function useOptionLabel() {
  const { t } = useTranslation();
  return (name: string) => name && t(`customerProfile.option${name}`, { defaultValue: name });
}
