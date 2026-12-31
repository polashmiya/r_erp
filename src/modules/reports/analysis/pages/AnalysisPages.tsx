import { AnalysisTabs } from '../components/AnalysisTabs';
import { AnalysisView } from '../components/AnalysisView';
import { customerReports } from '../reports/customers';
import { discountReports } from '../reports/discounts';
import { invoiceRegister } from '../reports/invoice-register';
import { itemDisposal } from '../reports/item-disposal';
import { itemLedger } from '../reports/item-ledger';
import { payments } from '../reports/payments';
import { profitLoss } from '../reports/profit-loss';
import { purchaseReceived } from '../reports/purchase-received';
import { purchaseReturned } from '../reports/purchase-returned';
import { salesAnalysis } from '../reports/sales-analysis';
import { stockAdjustment } from '../reports/stock-adjustment';
import { supplierAnalysis } from '../reports/supplier-analysis';

export const PurchaseReceivedPage = () => <AnalysisView report={purchaseReceived} />;
export const PurchaseReturnedPage = () => <AnalysisView report={purchaseReturned} />;
export const ItemDisposalPage = () => <AnalysisView report={itemDisposal} />;
export const StockAdjustmentPage = () => <AnalysisView report={stockAdjustment} />;
export const SupplierAnalysisPage = () => <AnalysisView report={supplierAnalysis} />;
export const SalesAnalysisPage = () => <AnalysisView report={salesAnalysis} />;
export const ProfitLossPage = () => <AnalysisView report={profitLoss} />;
export const InvoiceRegisterPage = () => <AnalysisView report={invoiceRegister} />;
export const PaymentsPage = () => <AnalysisView report={payments} />;
export const ItemLedgerPage = () => <AnalysisView report={itemLedger} />;
export const CustomerAnalysisPage = () => (
  <AnalysisTabs title="analysis.customer.title" reports={customerReports} />
);
export const DiscountPage = () => (
  <AnalysisTabs title="analysis.discount.title" reports={discountReports} />
);
