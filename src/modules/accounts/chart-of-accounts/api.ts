import { useQuery } from '@tanstack/react-query';
import { unitParams, unitQueryKey, useUnitMutation, type StatusInput } from '@/kits/master-data';
import { get, post, put, type ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { CHART_API } from './constants';
import { lockOf, toChart } from './tree';
import type { ChartNode, ChartSaveInput, ExpenseIncomeHeadGroupDto } from './types';

export function toSaveRequest(bu: BusinessUnit, { type, node, values }: ChartSaveInput) {
  const scope = { AccountId: bu.accountId, BusinessUnitId: bu.businessUnitId };
  const id = node?.id ?? 0;
  const name = node && lockOf(node) ? null : values.name.trim();
  const code = values.code.trim() || null;
  const send = node && type !== 'class' ? put : post;

  if (type === 'class')
    return {
      send,
      url: CHART_API.saveClass,
      body: {
        ...scope,
        ChartOfAccClassId: id,
        ChartOfAccGroupId: values.parentId,
        ChartOfAccClassName: name,
        ChartOfAccClassCode: code,
      },
    };
  if (type === 'category')
    return {
      send,
      url: node ? CHART_API.editCategory : CHART_API.createCategory,
      body: {
        ...scope,
        ChartOfAccCategoryId: id,
        ChartOfAccClassId: values.parentId,
        ChartOfAccCategoryName: name,
        ChartOfAccCategoryCode: code,
      },
    };
  return {
    send,
    url: node ? CHART_API.editAccount : CHART_API.createAccount,
    body: {
      ...scope,
      ...(node && { ChartOfAccId: id }),
      ChartOfAccCategoryId: values.parentId,
      ChartOfAccName: name,
      ChartOfAccCode: code,
    },
  };
}

export function toStatusRequest(bu: BusinessUnit, { row, isActive }: StatusInput<ChartNode>) {
  const [group, cls, category] = row.parents;
  const isCategory = row.type === 'category';
  return {
    url: isCategory ? CHART_API.categoryStatus : CHART_API.accountStatus,
    params: {
      ...unitParams(bu),
      groupId: group?.id,
      classId: cls?.id,
      categoryId: isCategory ? row.id : category?.id,
      ...(!isCategory && { chartOfAccId: row.id, chartOfAccIdExtensionId: row.extensionId }),
      isSetActive: isActive,
    },
  };
}

export function useChart() {
  const bu = useBu();
  return useQuery<ChartNode[], ApiError>({
    queryKey: unitQueryKey(bu, 'chart-of-accounts'),
    queryFn: async ({ signal }) =>
      toChart(await get<ExpenseIncomeHeadGroupDto[]>(CHART_API.tree, unitParams(bu), { signal })),
    structuralSharing: false,
  });
}

export const useSaveChartNode = () =>
  useUnitMutation((bu, input: ChartSaveInput) => {
    const { send, url, body } = toSaveRequest(bu, input);
    return send(url, body);
  });

export const useSetChartStatus = () =>
  useUnitMutation((bu, input: StatusInput<ChartNode>) => {
    const { url, params } = toStatusRequest(bu, input);
    return put(url, undefined, { params });
  });

export const useDeleteChartNode = () =>
  useUnitMutation((bu, { type, id }: ChartNode) =>
    type === 'account'
      ? post(CHART_API.removeAccount, undefined, {
          params: { ...unitParams(bu), ChartOfAccId: id },
        })
      : put(CHART_API.removeParent, undefined, {
          params: { ...unitParams(bu), [type === 'class' ? 'ClassId' : 'CategoryId']: id },
        }),
  );
