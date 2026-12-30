export const DOCUMENT_API = { suppliers: '/Purchase/GetPurchaseReceiveSuppliers' };

export const SUPPLIER_TOP = 50;
export const ITEM_SEARCH_TOP = 30;
export const ITEM_SUGGESTION_TOP = 20;
export const ITEM_BROWSE_TOP = 100;
export const PASTE_MAX = 200;
export const PASTE_AT_ONCE = 5;
export const ITEM_SEARCH_KEY = 'F4';
export const VAT_MODES = [0, 1, 2] as const;
export const PERCENT_MAX = 100;
export const REASON_MAX = 500;

const AMOUNT_SCALE = 10_000;

export const roundAmount = (value: number | null | undefined) =>
  Math.round(((value ?? 0) + Number.EPSILON) * AMOUNT_SCALE) / AMOUNT_SCALE;
