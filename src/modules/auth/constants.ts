const base = '/Account';

export const AUTH_API = {
  loginOptions: `${base}/LoginOptions`,
  login: `${base}/LoginApi`,
  verifySecretCode: `${base}/VerifySecretCode`,
  secretLogin: `${base}/SecretLogin`,
  me: `${base}/Me`,
  menu: `${base}/Menu`,
  scopes: `${base}/GetUserScopes`,
  switchBusinessUnit: `${base}/SwitchBusinessUnit`,
  keepAlive: `${base}/KeepAlive`,
  logout: `${base}/LogoutApi`,
  changePassword: `${base}/ChangePassword`,
  forgotPassword: `${base}/ForgotPasswordApi`,
  resetPassword: `${base}/ResetPasswordApi`,
};

export const SECRET_CODE_LENGTH = 4;

export const LOGIN_FIELDS: Record<string, 'login' | 'password'> = {
  UserLoginId: 'login',
  Password: 'password',
};
