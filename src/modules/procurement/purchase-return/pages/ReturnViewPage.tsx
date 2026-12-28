import { useSearchParams } from 'react-router';
import { ReturnDetails } from '../components/ReturnDetails';
import { useReturnActions } from '../components/useReturnActions';
import { PURCHASE_RETURN_LOCATION } from '../constants';

export function ReturnViewPage() {
  const [params] = useSearchParams();
  const { actionsOf, printSheet } = useReturnActions();

  return (
    <>
      <ReturnDetails
        id={Number(params.get('id'))}
        backTo={PURCHASE_RETURN_LOCATION}
        actionsOf={actionsOf}
      />
      {printSheet}
    </>
  );
}
