import { Checkbox } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { MenuFeatureDto } from '@/shared/session';
import { checkState, grantKeys, PERMISSION_ACTIONS } from '../permissions';

const COLUMNS = [
  { key: 'all', actions: PERMISSION_ACTIONS },
  ...PERMISSION_ACTIONS.map((action) => ({ key: action, actions: [action] })),
] as const;

export interface PermissionRowProps {
  level: 'total' | 'module' | 'group' | 'screen';
  name: string;
  title?: ReactNode;
  features: MenuFeatureDto[];
  grants: ReadonlySet<string>;
  onToggle: (keys: string[], on: boolean) => void;
}

export function PermissionRow({
  level,
  name,
  title = name,
  features,
  grants,
  onToggle,
}: PermissionRowProps) {
  const { t } = useTranslation();

  return (
    <div className={`role-matrix__row is-${level}`}>
      <div className="role-matrix__name">{title}</div>
      {COLUMNS.map(({ key, actions }) => {
        const keys = grantKeys(features, actions);
        const state = checkState(grants, keys);
        const label = t(`userRole.action.${key}`);
        return (
          <Checkbox
            key={key}
            className="role-matrix__check"
            checked={state === 'all'}
            indeterminate={state === 'some'}
            aria-label={`${name}: ${label}`}
            onChange={(event) => onToggle(keys, event.target.checked)}
          >
            {label}
          </Checkbox>
        );
      })}
    </div>
  );
}
