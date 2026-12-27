import { useParams } from 'react-router';
import { useAssignableUsers, useRole, useRoleMembers } from '../api';
import { AssignUsersForm } from '../components/AssignUsersForm';
import { RoleState } from '../components/RoleState';

export function AssignUsersPage() {
  const id = Number(useParams().id);
  const role = useRole(id);
  const members = useRoleMembers(id);
  const users = useAssignableUsers();

  return (
    <RoleState
      loading={role.isPending || members.isPending || users.isPending}
      error={role.error ?? members.error ?? users.error}
    >
      {role.data && (
        <AssignUsersForm role={role.data} members={members.data ?? []} users={users.data ?? []} />
      )}
    </RoleState>
  );
}
