const base = '/SystemSetup/PartnerGroup';

export const CUSTOMER_GROUP_LOCATION = '/SystemSetup/CustomerGroup';

export const CUSTOMER_GROUP_API = {
  list: `${base}/GetCustomerGroupList`,
  stats: `${base}/GetCustomerGroupStats`,
  options: `${base}/GetCustomerGroupLookup`,
  create: `${base}/CreateCustomerGroup`,
  edit: `${base}/EditCustomerGroup`,
  toggleStatus: `${base}/ToggleCustomerGroupStatus`,
  remove: `${base}/DeleteCustomerGroup`,
};

export const CUSTOMER_GROUP_EXPORT_FILE = 'Customer_Group';

export const CUSTOMER_GROUP_NAME_LENGTH = 250;
