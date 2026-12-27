import { formatNumber } from '@/shared/utils';

const QUANTITY_DECIMALS = 2;

export const formatQuantity = (value: number) =>
  formatNumber(value, Number.isInteger(value) ? 0 : QUANTITY_DECIMALS);
