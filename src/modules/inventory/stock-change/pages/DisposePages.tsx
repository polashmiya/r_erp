import { ChangeEdit } from '../components/ChangeEdit';
import { ChangeForm } from '../components/ChangeForm';
import { ChangeList } from '../components/ChangeList';
import { ChangeView } from '../components/ChangeView';

export const DisposeListPage = () => <ChangeList kind="itemDispose" />;

export const DisposeCreatePage = () => <ChangeForm kind="itemDispose" />;

export const DisposeEditPage = () => <ChangeEdit kind="itemDispose" />;

export const DisposeViewPage = () => <ChangeView kind="itemDispose" />;
