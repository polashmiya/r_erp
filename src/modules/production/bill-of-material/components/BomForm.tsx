import { Alert, App, Form } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { LinesSection, toTotalRows } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, DetailSection, FormPageLayout } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { useBomPreview, useSaveBom } from '../api';
import { BOM_CREATE, BOM_LOCATION, DESIGN_LOT_UNIT } from '../constants';
import { newBom, toBomCopy, toBomValues } from '../request';
import { lotText, unitText } from '../texts';
import type { BomDto, BomFormValues, TargetType } from '../types';
import { BomFields } from './BomFields';
import { CostCard, DesignCard, TextAlert, WeightCard } from './BomSummary';
import { MaterialLines } from './MaterialLines';
import { OutputLines } from './OutputLines';
import { OverheadLines } from './OverheadLines';

export function BomForm({
  saved,
  isEdit,
  targetTypes,
}: {
  saved?: BomDto;
  isEdit: boolean;
  targetTypes: TargetType[];
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const goBack = useGoBack(BOM_LOCATION);
  const bu = useBu();
  const access = usePermission(BOM_LOCATION);
  const [form] = Form.useForm<BomFormValues>();
  const row = isEdit ? saved : undefined;
  const [initial] = useState(() =>
    saved ? (isEdit ? toBomValues(saved) : toBomCopy(saved)) : newBom(targetTypes[0]!),
  );
  const [showErrors, setShowErrors] = useState(false);
  const save = useSaveBom();
  const values: BomFormValues = {
    ...initial,
    ...Form.useWatch((all: BomFormValues) => all, { form, preserve: true }),
  };
  const preview = useBomPreview(values, row?.BomId);
  const result = preview.data;
  const errors = (showErrors && result?.Errors) || [];
  const warnings = result?.Warnings ?? [];
  const isDesign = values.targetType === 'Design';
  const unit = isDesign ? DESIGN_LOT_UNIT : (values.item?.UomName ?? '');
  const totals = toTotalRows([
    [t('bom.materials'), formatQuantity(values.materials.length)],
    ...(result
      ? ([
          [t('bom.materialCost'), formatMoney(result.Summary.MaterialCost)],
          [
            t('bom.lotCost', { lot: lotText(result.Summary.LotSize, unit) }),
            formatMoney(result.Summary.StdCostPerLot),
          ],
          [t('bom.unitCost', { unit: unitText(unit) }), formatMoney(result.Summary.StdCostPerUnit)],
        ] as [string, string][])
      : []),
  ]);
  const title = row ? t('document.editTitle', { code: row.BomCode }) : t('bom.new');

  const submit = async (submitted: BomFormValues, action: string) => {
    try {
      const bom = await save.mutateAsync({ row, values: submitted });
      const name = `${bom.BomCode} · ${bom.BomName}`;
      void message.success(t(row ? 'master.updated' : 'master.created', { name }));
      if (action === 'another') {
        setShowErrors(false);
        form.resetFields();
        void navigate(BOM_CREATE, { replace: true });
      } else goBack();
    } catch (error) {
      setShowErrors(true);
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormPageLayout<BomFormValues>
      form={form}
      initialValues={initial}
      title={title}
      crumbs={[title]}
      subTitle={t('document.formSubtitle', { unit: bu.name })}
      backTo={BOM_LOCATION}
      cancelTo={BOM_LOCATION}
      saving={save.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'save',
          label: row ? t('master.save') : t('master.create'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
          hidden: row ? !access.edit : !access.create,
        },
        {
          key: 'another',
          label: t('master.createAnother'),
          description: t('common.saveNewHint'),
          icon: <AppIcon name="plus" />,
          hidden: !!row || !access.create,
        },
      ]}
      totals={totals}
      phoneTabs
      steps={[
        {
          key: 'details',
          label: t('common.details'),
          fields: ['design', 'ItemTypeId', 'item', 'BomName', 'LotSize'],
          summary: [
            values.design?.DesignName ?? values.item?.ItemName,
            values.BomName,
            values.LotSize && lotText(values.LotSize, unit),
          ]
            .filter(Boolean)
            .join(' · '),
          sections: [
            ...(errors.length
              ? [
                  {
                    key: 'errors',
                    content: <TextAlert type="error" title={t('bom.fixErrors')} texts={errors} />,
                  },
                ]
              : []),
            ...(row?.Actions.InfoNote
              ? [
                  {
                    key: 'note',
                    content: <Alert type="info" showIcon title={row.Actions.InfoNote} />,
                  },
                ]
              : []),
            {
              key: 'details',
              content: (
                <BomFields
                  row={row}
                  targetTypes={targetTypes}
                  values={values}
                  unit={unit}
                  suggestedName={result?.SuggestedName}
                />
              ),
            },
          ],
        },
        {
          key: 'materials',
          label: t('bom.materials'),
          fields: ['materials'],
          summary: t('document.itemCount', { count: values.materials.length }),
          count: values.materials.length,
          sections: [
            {
              key: 'materials',
              content: (
                <LinesSection
                  title={t('bom.materials')}
                  description={t('bom.materialsHint')}
                  name="materials"
                >
                  <MaterialLines
                    showErrors={showErrors}
                    results={result?.Materials}
                    targetItemId={isDesign ? undefined : values.item?.ItemId}
                  />
                </LinesSection>
              ),
            },
          ],
        },
        {
          key: 'costs',
          label: t('bom.otherCosts'),
          count: values.outputs.length + values.overheads.length,
          sections: [
            {
              key: 'outputs',
              content: (
                <LinesSection
                  title={t('bom.outputs')}
                  description={t('bom.outputsHint')}
                  name="outputs"
                >
                  <OutputLines showErrors={showErrors} results={result?.Outputs} />
                </LinesSection>
              ),
            },
            {
              key: 'overheads',
              content: (
                <LinesSection
                  title={t('bom.overheads')}
                  description={t('bom.overheadsHint')}
                  name="overheads"
                >
                  <OverheadLines showErrors={showErrors} results={result?.Overheads} />
                </LinesSection>
              ),
            },
          ],
        },
      ]}
      aside={[
        ...(isDesign && values.design
          ? [
              {
                key: 'design',
                content: (
                  <DetailSection title={t('bom.design')}>
                    <DesignCard design={values.design} />
                  </DetailSection>
                ),
              },
            ]
          : []),
        ...(preview.error
          ? [
              {
                key: 'previewError',
                content: (
                  <Alert
                    type="error"
                    showIcon
                    title={messageOf(preview.error, t('master.failed'))}
                  />
                ),
              },
            ]
          : []),
        ...(result
          ? [{ key: 'cost', content: <CostCard summary={result.Summary} unit={unit} /> }]
          : []),
        ...(result?.Summary.HasWeight
          ? [{ key: 'weight', content: <WeightCard summary={result.Summary} unit={unit} /> }]
          : []),
        ...(warnings.length
          ? [
              {
                key: 'warnings',
                content: <TextAlert type="warning" title={t('bom.warnings')} texts={warnings} />,
              },
            ]
          : []),
      ]}
    />
  );
}
