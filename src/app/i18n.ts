import { attachmentResources } from '@/kits/attachments';
import { documentResources } from '@/kits/documents';
import { ledgerResources } from '@/kits/ledger';
import { lookupResources } from '@/kits/lookups';
import { masterDataResources } from '@/kits/master-data';
import { reportResources } from '@/kits/reports';
import { voucherResources } from '@/kits/vouchers';
import { accountsResources } from '@/modules/accounts';
import { authResources } from '@/modules/auth';
import { dashboardResources } from '@/modules/dashboard';
import { inventoryResources } from '@/modules/inventory';
import { procurementResources } from '@/modules/procurement';
import { productionResources } from '@/modules/production';
import { profileResources } from '@/modules/profile';
import { reportsResources } from '@/modules/reports';
import { systemSetupResources } from '@/modules/system-setup';
import { mergeResources, type AppResources } from '@/shared/i18n';

const appShellResources: AppResources = {
  en: {
    'menu.dashboard': 'Dashboard',
    'shell.unitCount_one': '{{count}} business unit',
    'shell.unitCount_other': '{{count}} business units',
    'bu.switched': 'Switched to {{name}}.',
    'bu.switchFailed': 'Could not switch the business unit. Please try again.',
    'bu.noneTitle': 'No business unit access',
    'bu.noneText': 'Your account is not linked to any business unit yet. Ask your administrator.',
    'placeholder.title': 'This screen is on its way',
    'placeholder.text':
      'You have access to it. The new screen is being built and will appear here.',
    'placeholder.tag': 'Coming soon',
  },
  bn: {
    'menu.dashboard': 'ড্যাশবোর্ড',
    'shell.unitCount_one': '{{count}}টি বিজনেস ইউনিট',
    'shell.unitCount_other': '{{count}}টি বিজনেস ইউনিট',
    'bu.switched': '{{name}}-এ বদলানো হয়েছে।',
    'bu.switchFailed': 'বিজনেস ইউনিট বদলানো যায়নি। আবার চেষ্টা করুন।',
    'bu.noneTitle': 'কোনো বিজনেস ইউনিটের অনুমতি নেই',
    'bu.noneText': 'আপনার অ্যাকাউন্ট এখনও কোনো বিজনেস ইউনিটের সাথে যুক্ত নয়। অ্যাডমিনকে বলুন।',
    'placeholder.title': 'এই স্ক্রিনটি আসছে',
    'placeholder.text': 'আপনার অনুমতি আছে। নতুন স্ক্রিনটি তৈরি হচ্ছে, শিগগিরই এখানে দেখাবে।',
    'placeholder.tag': 'শিগগিরই আসছে',
  },
};

export const appResources = mergeResources(
  appShellResources,
  authResources,
  dashboardResources,
  profileResources,
  masterDataResources,
  lookupResources,
  attachmentResources,
  documentResources,
  voucherResources,
  reportResources,
  ledgerResources,
  procurementResources,
  inventoryResources,
  productionResources,
  accountsResources,
  reportsResources,
  systemSetupResources,
);
