import { AnalysisView } from '../components/AnalysisView';
import { itemDisposal } from '../reports/item-disposal';
import { purchaseReceived } from '../reports/purchase-received';
import { purchaseReturned } from '../reports/purchase-returned';

export const PurchaseReceivedPage = () => <AnalysisView report={purchaseReceived} />;
export const PurchaseReturnedPage = () => <AnalysisView report={purchaseReturned} />;
export const ItemDisposalPage = () => <AnalysisView report={itemDisposal} />;
