import { describe, expect, it } from 'vitest';
import { loginUrl, paths, safeReturnUrl } from './paths';

describe('safeReturnUrl', () => {
  it('keeps an in-app path', () => {
    expect(safeReturnUrl('/SystemSetup/Department?page=2')).toBe('/SystemSetup/Department?page=2');
  });

  it('refuses other sites and auth pages', () => {
    expect(safeReturnUrl('https://evil.example')).toBe(paths.home);
    expect(safeReturnUrl('//evil.example')).toBe(paths.home);
    expect(safeReturnUrl('/account/login?x=1')).toBe(paths.home);
    expect(safeReturnUrl(null)).toBe(paths.home);
  });
});

describe('loginUrl', () => {
  it('adds the return url only when it is not home', () => {
    expect(loginUrl('/')).toBe(paths.login);
    expect(loginUrl('/POS/CounterSetup')).toBe(`${paths.login}?returnUrl=%2FPOS%2FCounterSetup`);
  });
});
