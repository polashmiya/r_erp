import { useSearchParams } from 'react-router';
import { ReturnDetails } from '../components/ReturnDetails';
import { useReturnApproval } from '../components/useReturnApproval';
import { PURCHASE_RETURN_APPROVAL } from '../constants';

export function ApprovalViewPage() {
  const [params] = useSearchParams();
  const { actionsOf, overlays } = useReturnApproval();

  return (
    <>
      <ReturnDetails
        id={Number(params.get('id'))}
        backTo={PURCHASE_RETURN_APPROVAL}
        actionsOf={(header) =>
          actionsOf({
            ...header,
            qty: header.TotalQuantity + header.TotalFreeQuantity,
            net: header.TotalNetCost,
          })
        }
      />
      {overlays}
    </>
  );
}
