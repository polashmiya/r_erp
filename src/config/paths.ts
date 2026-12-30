export const paths = {
  home: '/',
  login: '/Account/Login',
  changePassword: '/Account/ChangePassword',
  forgotPassword: '/Account/ForgotPassword',
  resetPassword: '/Account/ResetPassword',
  accessDenied: '/Account/AccessDenied',
  profile: '/Account/Profile',
  itemProfileView: '/SystemSetup/ItemProfileView',
  catalogDesignEdit: '/Production/CatalogDesignEdit',
  purchaseReceiveView: '/Procurement/PurchaseReceiveView',
  purchaseReturnView: '/Procurement/PurchaseReturnView',
  itemDisposeView: '/Inventory/ItemDisposeView',
  stockAdjustmentView: '/Inventory/StockAdjustmentView',
} as const;

export const guestPaths: string[] = [
  paths.login,
  paths.changePassword,
  paths.forgotPassword,
  paths.resetPassword,
];

export function safeReturnUrl(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return paths.home;
  const path = value.split(/[?#]/)[0]!.toLowerCase();
  return guestPaths.some((guest) => guest.toLowerCase() === path) ? paths.home : value;
}

export function loginUrl(returnUrl?: string): string {
  const target = returnUrl && returnUrl !== paths.home ? returnUrl : undefined;
  return target ? `${paths.login}?returnUrl=${encodeURIComponent(target)}` : paths.login;
}
