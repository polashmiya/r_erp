import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { usePermission } from '@/shared/session';
import { AppIcon } from '@/shared/ui';
import { stockChangeLists } from '../api';
import { ChangeDetails } from '../components/ChangeDetails';
import { ChangeEdit } from '../components/ChangeEdit';
import { ChangeForm } from '../components/ChangeForm';
import { ChangeList } from '../components/ChangeList';
import { useChangeActions } from '../components/useChangeActions';
import { STATUSES, STOCK_CHANGES, viewPath, type StockChangeKind } from '../constants';
import { defaultFilters } from '../request';

function ListPage({ kind }: { kind: StockChangeKind }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { list, create, exportFile } = STOCK_CHANGES[kind];
  const access = usePermission(list);
  const { actionsOf, printSheet } = useChangeActions(kind);

  return (
    <>
      <ChangeList
        kind={kind}
        text={kind}
        api={stockChangeLists[kind]}
        defaultFilters={defaultFilters()}
        statuses={STATUSES}
        viewPathOf={(id) => viewPath(kind, id)}
        actionsOf={actionsOf}
        newAction={{
          key: 'new',
          label: t(`${kind}.new`),
          icon: <AppIcon name="plus" />,
          variant: 'primary',
          hidden: !access.create,
          onClick: () => navigate(create),
        }}
        exportFile={exportFile}
      />
      {printSheet}
    </>
  );
}

function ViewPage({ kind }: { kind: StockChangeKind }) {
  const navigate = useNavigate();
  const { list } = STOCK_CHANGES[kind];
  const { actionsOf, printSheet } = useChangeActions(kind, () => navigate(list, { replace: true }));

  return (
    <>
      <ChangeDetails backTo={list} actionsOf={actionsOf} />
      {printSheet}
    </>
  );
}

export const DisposeListPage = () => <ListPage kind="itemDispose" />;
export const DisposeCreatePage = () => <ChangeForm kind="itemDispose" />;
export const DisposeEditPage = () => <ChangeEdit kind="itemDispose" />;
export const DisposeViewPage = () => <ViewPage kind="itemDispose" />;

export const AdjustmentListPage = () => <ListPage kind="stockAdjustment" />;
export const AdjustmentCreatePage = () => <ChangeForm kind="stockAdjustment" />;
export const AdjustmentEditPage = () => <ChangeEdit kind="stockAdjustment" />;
export const AdjustmentViewPage = () => <ViewPage kind="stockAdjustment" />;
