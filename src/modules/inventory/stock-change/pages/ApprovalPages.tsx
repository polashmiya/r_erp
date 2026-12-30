import { approvalLists } from '../api';
import { ChangeDetails } from '../components/ChangeDetails';
import { ChangeList } from '../components/ChangeList';
import { useChangeApproval } from '../components/useChangeApproval';
import {
  APPROVALS,
  approvalViewPath,
  OPEN_STATUSES,
  type ApprovalKind,
  type StockChangeKind,
} from '../constants';
import { APPROVAL_FILTERS } from '../request';

function ListPage({ approval, kind }: { approval: ApprovalKind; kind?: StockChangeKind }) {
  const { actionsOf, overlays } = useChangeApproval(approval);

  return (
    <>
      <ChangeList
        kind={kind}
        text={approval}
        api={approvalLists[approval]}
        defaultFilters={APPROVAL_FILTERS}
        statuses={OPEN_STATUSES}
        viewPathOf={(id) => approvalViewPath(approval, id)}
        actionsOf={actionsOf}
        exportFile={APPROVALS[approval].exportFile}
      />
      {overlays}
    </>
  );
}

function ViewPage({ approval }: { approval: ApprovalKind }) {
  const { actionsOf, overlays } = useChangeApproval(approval);

  return (
    <>
      <ChangeDetails backTo={APPROVALS[approval].list} actionsOf={actionsOf} />
      {overlays}
    </>
  );
}

export const DisposeApprovalListPage = () => <ListPage approval="itemDisposeApproval" />;
export const DisposeApprovalViewPage = () => <ViewPage approval="itemDisposeApproval" />;

export const AdjustmentApprovalListPage = () => (
  <ListPage approval="stockAdjustmentApproval" kind="stockAdjustment" />
);
export const AdjustmentApprovalViewPage = () => <ViewPage approval="stockAdjustmentApproval" />;
