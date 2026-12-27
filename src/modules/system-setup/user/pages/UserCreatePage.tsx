import { useBu } from '@/shared/session';
import { useScopeTree } from '../api';
import { UserForm } from '../components/UserForm';
import { UserState } from '../components/UserState';

export function UserCreatePage() {
  const tree = useScopeTree(useBu().accountId);

  return (
    <UserState loading={tree.isPending} missing={!tree.data} error={tree.error}>
      {tree.data && <UserForm tree={tree.data} />}
    </UserState>
  );
}
