import type { AppResources } from '@/shared/i18n';

export const attachmentResources: AppResources = {
  en: {
    'attachments.title': 'Attachments',
    'attachments.hint': 'Up to 10 files at a time.',
    'attachments.empty': 'No attachments',
    'attachments.uploaded': 'Attachments uploaded',
    'attachments.removed': 'Attachment removed',
    'attachments.download': 'Download {{name}}',
    'attachments.uploadFailed':
      'The record is saved, but the files were not uploaded: {{reason}} Add them again here.',
  },
  bn: {
    'attachments.title': 'সংযুক্ত ফাইল',
    'attachments.hint': 'একবারে সর্বোচ্চ ১০টি ফাইল।',
    'attachments.empty': 'কোনো সংযুক্ত ফাইল নেই',
    'attachments.uploaded': 'ফাইল আপলোড হয়েছে',
    'attachments.removed': 'ফাইল সরানো হয়েছে',
    'attachments.download': '{{name}} ডাউনলোড করুন',
    'attachments.uploadFailed':
      'রেকর্ডটি সংরক্ষিত হয়েছে, কিন্তু ফাইল আপলোড হয়নি: {{reason}} এখানে আবার যোগ করুন।',
  },
};
