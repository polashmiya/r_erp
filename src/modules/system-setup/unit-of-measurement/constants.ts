const base = '/SystemSetup/UnitOfMeasurement';

export const UOM_LOCATION = `${base}/Index`;
export const UOM_PATH = base;

export const UOM_API = {
  list: `${base}/GetAllUOM`,
  byId: `${base}/GetUOMById`,
  create: `${base}/CreateUOM`,
  edit: (id: number | string) => `${base}/EditUOM/${id}`,
};

export const UOM_EXPORT_FILE = 'UnitOfMeasurement';

export const UOM_MAX_LENGTH = { code: 10, name: 50, description: 255 };
