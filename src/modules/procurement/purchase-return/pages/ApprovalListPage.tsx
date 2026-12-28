import { approvalList } from '../api';
import { ReturnList } from '../components/ReturnList';
import { useReturnApproval } from '../components/useReturnApproval';
import { approvalViewPath, PURCHASE_RETURN_APPROVAL_EXPORT_FILE } from '../constants';
import { APPROVAL_FILTERS } from '../request';

export function ApprovalListPage() {
  const { actionsOf, overlays } = useReturnApproval();

  return (
    <>
      <ReturnList
        text="purchaseReturnApproval"
        api={approvalList}
        defaultFilters={APPROVAL_FILTERS}
        viewPathOf={approvalViewPath}
        actionsOf={(row) => actionsOf({ ...row, qty: row.TotalQuantity, net: row.TotalNetAmount })}
        exportFile={PURCHASE_RETURN_APPROVAL_EXPORT_FILE}
      />
      {overlays}
    </>
  );
}
