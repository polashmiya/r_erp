import { AnalysisView } from '../components/AnalysisView';
import { purchaseReceived } from '../reports/purchase-received';

export const PurchaseReceivedPage = () => <AnalysisView report={purchaseReceived} />;
