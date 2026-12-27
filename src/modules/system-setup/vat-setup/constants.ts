import type { VatTransactionType } from './types';

const base = '/SystemSetup/VatSetup';

export const VAT_LOCATION = `${base}/Index`;
export const VAT_PATH = base;

export const VAT_API = {
  list: `${base}/GetAllVAT`,
  supplyTypes: `${base}/VatSupplyTypeDDL`,
  create: `${base}/CreateVAT`,
  edit: (id: number) => `${base}/EditVAT/${id}`,
};

export const VAT_EXPORT_FILE = 'VatSetup';

export const VAT_TRANSACTION_TYPES: VatTransactionType[] = ['Purchase', 'Sales'];

export const NO_SUPPLY_TYPE = '0';
