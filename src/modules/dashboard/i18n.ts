import type { AppResources } from '@/shared/i18n';

export const dashboardResources: AppResources = {
  en: {
    'dashboard.title': 'Dashboard',
    'dashboard.greeting': '{{greeting}}, {{name}}',
    'dashboard.workingIn': 'You are working in {{unit}}.',
    'dashboard.unit': 'Business unit',
    'dashboard.account': 'Account',
    'dashboard.address': 'Address',
    'dashboard.role': 'Role',
    'dashboard.modules': 'Your modules',
    'dashboard.screens_one': '{{count}} screen',
    'dashboard.screens_other': '{{count}} screens',
    'dashboard.noModulesTitle': 'No screens yet',
    'dashboard.noModulesText':
      'Your role has no screens in this business unit. Ask your administrator.',
  },
  bn: {
    'dashboard.title': 'ড্যাশবোর্ড',
    'dashboard.greeting': '{{greeting}}, {{name}}',
    'dashboard.workingIn': 'আপনি {{unit}}-এ কাজ করছেন।',
    'dashboard.unit': 'বিজনেস ইউনিট',
    'dashboard.account': 'অ্যাকাউন্ট',
    'dashboard.address': 'ঠিকানা',
    'dashboard.role': 'রোল',
    'dashboard.modules': 'আপনার মডিউল',
    'dashboard.screens_one': '{{count}}টি স্ক্রিন',
    'dashboard.screens_other': '{{count}}টি স্ক্রিন',
    'dashboard.noModulesTitle': 'এখনও কোনো স্ক্রিন নেই',
    'dashboard.noModulesText': 'এই বিজনেস ইউনিটে আপনার রোলের কোনো স্ক্রিন নেই। অ্যাডমিনকে বলুন।',
  },
};
