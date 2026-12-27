import { useParams } from 'react-router';
import { useRole, useRolePermissions } from '../api';
import { RoleForm } from '../components/RoleForm';
import { RoleState } from '../components/RoleState';

export function UserRoleEditPage() {
  const id = Number(useParams().id);
  const role = useRole(id);
  const permissions = useRolePermissions(id);

  return (
    <RoleState
      loading={role.isPending || permissions.isPending}
      error={role.error ?? permissions.error}
    >
      <RoleForm key={id} row={role.data} modules={permissions.data ?? []} />
    </RoleState>
  );
}
