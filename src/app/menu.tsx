import type { LocalizedText } from '@/shared/i18n';
import type { MenuModuleDto } from '@/shared/session';
import { AppIcon, MenuIcon } from '@/shared/ui';
import type { MenuNode } from '@/shared/utils';
import { paths } from '@/config/paths';

const bySerial =
  <T,>(serial: (item: T) => number | null) =>
  (a: T, b: T) =>
    (serial(a) ?? 0) - (serial(b) ?? 0);

export function toMenuNodes(menu: MenuModuleDto[]): MenuNode[] {
  return [...menu].sort(bySerial((m) => m.ModuleSerial)).flatMap((module) => {
    const children = [...module.SubModules]
      .sort(bySerial((s) => s.SubModuleSerial))
      .flatMap((subModule) => {
        const features = subModule.Features.filter((feature) => feature.IsView > 0).map(
          (feature): MenuNode => ({
            key: `feature-${feature.FeatureID}`,
            label: feature.FeatureName,
            path: feature.FeatureLocation,
          }),
        );
        return features.length
          ? [
              {
                key: `sub-${subModule.SubModuleID}`,
                label: subModule.SubModuleName,
                children: features,
              },
            ]
          : [];
      });
    return children.length
      ? [
          {
            key: `module-${module.ModuleID}`,
            label: module.ModuleName,
            icon: <MenuIcon name={module.ModuleIcon} />,
            children,
          },
        ]
      : [];
  });
}

export function dashboardNode(label: LocalizedText): MenuNode {
  return { key: 'dashboard', label, icon: <AppIcon name="dashboard" />, path: paths.home };
}
