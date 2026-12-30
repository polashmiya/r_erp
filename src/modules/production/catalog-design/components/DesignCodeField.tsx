import { Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { paths } from '@/config/paths';
import { Field } from '@/shared/ui';
import { upperText } from '@/shared/utils';
import { useCheckDesignCode, useDesignSettings, useNextDesignCode } from '../api';
import { CODE_CHECK_DELAY, CODE_MAX, CODE_MIN } from '../constants';
import type { DesignDto } from '../types';

export function DesignCodeField({ row }: { row?: DesignDto }) {
  const { t } = useTranslation();
  const checkCode = useCheckDesignCode();
  const next = useNextDesignCode(!row);
  const settings = useDesignSettings();
  const createsItem = !row && settings.data?.ItemLinkEnabled;

  const check = async (_rule: unknown, value: string) => {
    const code = value.trim();
    if (!code || code === row?.DesignCode) return;
    if (code.length < CODE_MIN)
      throw new Error(t('catalogDesign.codeLength', { min: CODE_MIN, max: CODE_MAX }));
    const result = await checkCode(code, row?.DesignId);
    if (!result.IsValid) throw new Error(result.Message);
  };

  const hint = row
    ? t(row.IsItemLinked ? 'catalogDesign.codeLocked' : 'catalogDesign.codeKeep')
    : (next.error?.message ?? t('catalogDesign.codeAuto', { code: next.data ?? '' }));

  return (
    <Field
      name="DesignCode"
      label={t('catalogDesign.code')}
      normalize={upperText}
      validateDebounce={CODE_CHECK_DELAY}
      validateFirst
      hasFeedback
      rules={[{ validator: check }]}
      extra={
        <>
          {hint} {createsItem && t('catalogDesign.codeMakesItem')}
          {row?.ItemId && (
            <Link to={`${paths.itemProfileView}?id=${row.ItemId}`}>
              {t('catalogDesign.openItem')}
            </Link>
          )}
        </>
      }
    >
      <Input maxLength={CODE_MAX} placeholder={next.data} disabled={row?.IsItemLinked} />
    </Field>
  );
}
