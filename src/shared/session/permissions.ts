import type { FeatureAccess, MenuModuleDto } from './types';

export const NO_ACCESS: FeatureAccess = { view: false, create: false, edit: false, delete: false };

const allowed = (value: number | boolean | null | undefined) =>
  value === true || (typeof value === 'number' && value > 0);

export const normalizePath = (path: string) => path.replace(/\/+$/, '').toLowerCase() || '/';

export function buildAccess(menu: MenuModuleDto[]): Record<string, FeatureAccess> {
  const access: Record<string, FeatureAccess> = {};
  for (const module of menu) {
    for (const subModule of module.SubModules) {
      for (const feature of subModule.Features) {
        access[normalizePath(feature.FeatureLocation)] = {
          view: allowed(feature.IsView),
          create: allowed(feature.IsCreate),
          edit: allowed(feature.IsEdit),
          delete: allowed(feature.IsDelete),
        };
      }
    }
  }
  return access;
}

export function findAccess(
  access: Record<string, FeatureAccess>,
  path: string,
): FeatureAccess | undefined {
  const target = normalizePath(path);
  if (access[target]) return access[target];
  const owner = Object.keys(access)
    .filter((location) => target.startsWith(`${location}/`))
    .sort((a, b) => b.length - a.length)[0];
  return owner ? access[owner] : undefined;
}
