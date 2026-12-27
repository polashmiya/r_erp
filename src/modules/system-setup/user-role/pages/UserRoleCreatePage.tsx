import { useRolePermissions } from '../api';
import { NEW_ROLE_ID } from '../constants';
import { RoleForm } from '../components/RoleForm';
import { RoleState } from '../components/RoleState';

export function UserRoleCreatePage() {
  const permissions = useRolePermissions(NEW_ROLE_ID);

  return (
    <RoleState loading={permissions.isPending} error={permissions.error}>
      <RoleForm modules={permissions.data ?? []} />
    </RoleState>
  );
}
