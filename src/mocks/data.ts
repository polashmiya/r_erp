import type { Me, MenuFeatureDto, MenuModuleDto, UserAccessScopeDto } from '@/shared/session';

export const MOCK_PASSWORD = 'Admin@123';
export const MOCK_SECRET_CODE = '4821';
export const MAX_ATTEMPTS = 5;

export const loginOptions = {
  SecretLoginEnabled: false,
  LoginPage: null,
  DisplayName: null,
};

type Flags = Pick<MenuFeatureDto, 'IsView' | 'IsCreate' | 'IsEdit' | 'IsDelete'>;

const FULL: Flags = { IsView: 1, IsCreate: true, IsEdit: 1, IsDelete: 1 };
const READ_ONLY: Flags = { IsView: 1, IsCreate: false, IsEdit: 0, IsDelete: 0 };

let nextFeatureId = 1;

function feature(name: string, location: string, flags: Flags = FULL): MenuFeatureDto {
  return {
    FeatureID: nextFeatureId++,
    FeatureName: name,
    FeatureLocation: location,
    ModuleID: 1,
    SubModuleID: 0,
    Remarks: null,
    ...flags,
  };
}

function subModule(id: number, name: string, icon: string, features: MenuFeatureDto[]) {
  return {
    SubModuleID: id,
    SubModuleName: name,
    ModuleID: 1,
    SubModuleIcon: icon,
    Location: null,
    SubModuleSerial: id,
    Remarks: null,
    Features: features.map((f) => ({ ...f, SubModuleID: id })),
  };
}

function module(
  id: number,
  name: string,
  icon: string,
  subModules: MenuModuleDto['SubModules'],
): MenuModuleDto {
  return {
    ModuleID: id,
    ModuleName: name,
    ModuleIcon: icon,
    ModuleSerial: id,
    Location: null,
    Remarks: null,
    SubModules: subModules,
  };
}

const systemSetup = (subModules: MenuModuleDto['SubModules']) =>
  module(1, 'System Setup', 'ri-settings-3-line', subModules);

const adminMenu = [
  systemSetup([
    subModule(1, 'User Management', 'ri-user-settings-line', [
      feature('User', '/SystemSetup/User/Index'),
      feature('User Role', '/SystemSetup/UserRole/Index'),
      feature('User Activity', '/SystemSetup/UserActivity/Index', READ_ONLY),
    ]),
    subModule(2, 'Organization', 'ri-building-line', [
      feature('Business Configuration', '/SystemSetup/BusinessConfig/Index'),
      feature('Location Group', '/SystemSetup/LocationGroup'),
      feature('Location', '/SystemSetup/Location'),
    ]),
    subModule(3, 'Item Configuration', 'ri-price-tag-3-line', [
      feature('Item Department', '/SystemSetup/Department'),
      feature('Item Category', '/SystemSetup/Category'),
      feature('Item Sub Category', '/SystemSetup/SubCategory'),
      feature('Item Minor Category', '/SystemSetup/MinorCategory'),
      feature('Unit of Measurement', '/SystemSetup/UnitOfMeasurement/Index'),
      feature('VAT Setup', '/SystemSetup/VatSetup/Index'),
      feature('Metal Profile', '/SystemSetup/MetalProfile'),
      feature('Item Profile', '/SystemSetup/ItemProfile'),
    ]),
    subModule(4, 'Partners', 'ri-team-line', [
      feature('Supplier Group', '/SystemSetup/SupplierGroup'),
      feature('Customer Group', '/SystemSetup/CustomerGroup'),
      feature('Supplier Profile', '/SystemSetup/SupplierProfile'),
      feature('Customer Profile', '/SystemSetup/CustomerProfile'),
    ]),
    subModule(5, 'POS', 'ri-store-2-line', [
      feature('POS Counter Setup', '/POS/CounterSetup'),
      feature('Counter Message Setup', '/POS/CounterMessageSetup'),
      feature('Wallet', '/POS/WalletSetup'),
    ]),
  ]),
  module(2, 'Procurement', 'ri-shopping-cart-line', [
    subModule(20, 'Purchase', 'ri-shopping-cart-line', [
      feature('Purchase Receive', '/Procurement/PurchaseReceive'),
      feature('Purchase Return', '/Procurement/PurchaseReturn'),
      feature('Purchase Return Approval', '/Procurement/PurchaseReturnApproval'),
    ]),
  ]),
  module(3, 'Accounts', 'ri-bank-line', [
    subModule(30, 'Payments', 'ri-money-dollar-circle-line', [
      feature('Supplier Payment', '/Accounts/SupplierPayment'),
      feature('Chart of Accounts', '/Accounts/ChartOfAccountsSetup'),
      feature('Bank Account', '/Accounts/BankAccountSetup'),
      feature('Journal Entry', '/Accounts/JournalEntry'),
      feature('Journal Approval', '/Accounts/JournalApproval'),
      feature('Financial Statements', '/Accounts/FinancialStatements'),
    ]),
  ]),
  module(4, 'Inventory', 'ri-archive-line', [
    subModule(40, 'Stock', 'ri-archive-line', [
      feature('Dispose', '/Inventory/ItemDispose'),
      feature('Dispose Approval', '/Inventory/ItemDisposeApproval'),
      feature('Stock Adjustment', '/Inventory/StockAdjustment'),
      feature('Stock Adjustment Approval', '/Inventory/StockAdjustmentApproval'),
    ]),
  ]),
  module(5, 'Production', 'ri-tools-line', [
    subModule(50, 'Design', 'ri-tools-line', [
      feature('Catalog Design', '/Production/CatalogDesign'),
      feature('Bill of Material', '/Production/BillOfMaterial'),
    ]),
  ]),
  module(6, 'Reports', 'ri-bar-chart-line', [
    subModule(60, 'Purchase and stock', 'ri-bar-chart-line', [
      feature('Purchase Received', '/Reports/PurchaseReceivedReport', READ_ONLY),
      feature('Purchase Return', '/Reports/PurchaseReturnReport', READ_ONLY),
      feature('Item Disposal', '/Reports/ItemDisposalReport', READ_ONLY),
      feature('Stock Adjustment', '/Reports/StockAdjustmentReport', READ_ONLY),
      feature('Supplier Analysis', '/Reports/SupplierAnalysisReport', READ_ONLY),
      feature('Item Ledger', '/Reports/ItemLedger', READ_ONLY),
    ]),
    subModule(61, 'Sales', 'ri-bar-chart-line', [
      feature('Sales Analysis', '/Reports/SalesAnalysisReport', READ_ONLY),
      feature('Net Profit & Loss', '/Reports/NetProfitLossReport', READ_ONLY),
      feature('Discount Report', '/Reports/DiscountReport', READ_ONLY),
      feature('Customer Analysis', '/Reports/CustomerAnalysis', READ_ONLY),
      feature('Payment Report', '/Reports/PaymentReport', READ_ONLY),
      feature('Invoice Register', '/Reports/InvoiceRegisterReport', READ_ONLY),
    ]),
  ]),
];

const cashierMenu = [
  systemSetup([
    subModule(3, 'Item Configuration', 'ri-price-tag-3-line', [
      feature('Unit of Measurement', '/SystemSetup/UnitOfMeasurement/Index', READ_ONLY),
      feature('VAT Setup', '/SystemSetup/VatSetup/Index', READ_ONLY),
      feature('Item Profile', '/SystemSetup/ItemProfile', READ_ONLY),
    ]),
    subModule(5, 'POS', 'ri-store-2-line', [
      feature('POS Counter Setup', '/POS/CounterSetup', READ_ONLY),
    ]),
  ]),
];

const backupMenu = [
  systemSetup([
    subModule(6, 'Maintenance', 'ri-database-2-line', [
      feature('Database Backup', '/SystemSetup/Backup/Index'),
    ]),
  ]),
];

const scope = (
  accountId: number,
  businessUnitId: number,
  businessUnitName: string,
  address: string,
  warehouseId: number,
  warehouseName: string,
): UserAccessScopeDto => ({
  AccountId: accountId,
  AccountName: 'Green Mart Limited',
  BusinessUnitId: businessUnitId,
  BusinessUnitName: businessUnitName,
  BusinessUnitAddress: address,
  BranchId: businessUnitId + 10,
  BranchName: businessUnitName.split(' - ')[1] ?? businessUnitName,
  WarehouseId: warehouseId,
  WarehouseName: warehouseName,
});

const allScopes = [
  scope(1, 3, 'Green Mart - Mirpur', 'Mirpur-1, Dhaka', 9, 'Mirpur Main Store'),
  scope(1, 3, 'Green Mart - Mirpur', 'Mirpur-1, Dhaka', 10, 'Mirpur Back Store'),
  scope(1, 4, 'Green Mart - Gulshan', 'Gulshan Avenue, Dhaka', 11, 'Gulshan Store'),
  scope(1, 5, 'Green Mart - Chattogram', 'GEC Circle, Chattogram', 12, 'Chattogram Store'),
];

export interface MockUser {
  me: Me;
  menu: MenuModuleDto[];
  scopes: UserAccessScopeDto[];
  mustChangePassword?: boolean;
}

const me = (overrides: Partial<Me> & Pick<Me, 'UserId' | 'UserLoginId' | 'UserFirstName'>): Me => ({
  Email: `${overrides.UserLoginId}@example.com`,
  RoleId: 1,
  RoleName: 'Administrator',
  AccountID: 1,
  BusinessUnitID: 3,
  BranchID: 13,
  IsBackupOperator: false,
  ...overrides,
});

export const mockUsers: Record<string, MockUser> = {
  admin: {
    me: me({ UserId: 1, UserLoginId: 'admin', UserFirstName: 'Rahim' }),
    menu: adminMenu,
    scopes: allScopes,
  },
  cashier: {
    me: me({
      UserId: 2,
      UserLoginId: 'cashier',
      UserFirstName: 'Karim',
      RoleId: 3,
      RoleName: 'Cashier',
      BusinessUnitID: 4,
    }),
    menu: cashierMenu,
    scopes: allScopes.filter((s) => s.BusinessUnitId === 4),
  },
  newuser: {
    me: me({
      UserId: 3,
      UserLoginId: 'newuser',
      UserFirstName: 'Nadia',
      RoleId: 2,
      RoleName: 'Store Manager',
    }),
    menu: adminMenu,
    scopes: allScopes.slice(0, 2),
    mustChangePassword: true,
  },
  backup: {
    me: me({
      UserId: 4,
      UserLoginId: 'backup',
      UserFirstName: 'Backup',
      RoleName: 'Backup Operator',
      IsBackupOperator: true,
    }),
    menu: backupMenu,
    scopes: allScopes.slice(0, 1),
  },
};
