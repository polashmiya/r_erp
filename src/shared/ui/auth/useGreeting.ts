import { useTranslation } from 'react-i18next';
import { timeOfDay } from '@/shared/utils/format';

export function useGreeting() {
  const { t } = useTranslation();
  return t(`auth.greeting.${timeOfDay()}`);
}
