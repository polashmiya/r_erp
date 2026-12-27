import { useParams } from 'react-router';
import { useBu } from '@/shared/session';
import { useScopeTree, useUser } from '../api';
import { UserForm } from '../components/UserForm';
import { UserState } from '../components/UserState';

export function UserEditPage() {
  const bu = useBu();
  const user = useUser(Number(useParams().id));
  const tree = useScopeTree(user.data && (user.data.AccountID || bu.accountId));
  const missing = user.isError || user.data?.UserId === 0;

  return (
    <UserState
      loading={!missing && (user.isPending || tree.isPending)}
      missing={missing || !tree.data}
      error={user.error ?? tree.error}
    >
      {user.data && tree.data && (
        <UserForm key={user.data.UserId} row={user.data} tree={tree.data} />
      )}
    </UserState>
  );
}
