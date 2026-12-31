import type { AppSelectOption } from '@/shared/ui';
import type { StatusView } from '@/kits/master-data';
import { BANK_CATEGORIES, CHART_TYPES, INVENTORY_CATEGORY } from './constants';
import type { ChartNode, ChartType, ExpenseIncomeHeadGroupDto } from './types';

type Source = Omit<ChartNode, 'key' | 'type' | 'amount' | 'parents' | 'items'> & {
  amount?: number;
};

const byCode = (a: ChartNode, b: ChartNode) =>
  Number(!a.code) - Number(!b.code) || a.code.localeCompare(b.code) || a.name.localeCompare(b.name);

const cents = (value: number) => Math.round(value * 100) / 100;

function toNode(
  source: Source,
  parents: ChartNode[],
  itemsOf?: (path: ChartNode[]) => ChartNode[],
) {
  const type = CHART_TYPES[parents.length]!;
  const node: ChartNode = {
    amount: 0,
    ...source,
    key: `${type}-${source.id}`,
    type,
    parents,
    items: [],
  };
  if (itemsOf) {
    node.items = itemsOf([...parents, node]).sort(byCode);
    node.amount = cents(node.items.reduce((sum, item) => sum + item.amount, 0));
  }
  return node;
}

export const toChart = (groups: ExpenseIncomeHeadGroupDto[]): ChartNode[] =>
  groups
    .map((group) =>
      toNode(
        {
          id: group.ChartOfAccGroupId,
          code: group.ChartOfAccGroupCode,
          name: group.ChartOfAccGroupName,
          isSystem: true,
        },
        [],
        (groupPath) =>
          group.ClassList.map((cls) =>
            toNode(
              {
                id: cls.ChartOfAccClassId,
                code: cls.ChartOfAccClassCode,
                name: cls.ChartOfAccClassName,
                isSystem: cls.IsSystemGenerated,
              },
              groupPath,
              (classPath) =>
                cls.CategoryList.map((category) =>
                  toNode(
                    {
                      id: category.ChartOfAccCategoryId,
                      code: category.ChartOfAccCategoryCode,
                      name: category.ChartOfAccCategoryName,
                      isSystem: category.IsSystemGenerated,
                      isActive: category.IsActive,
                    },
                    classPath,
                    (categoryPath) =>
                      category.ChartOfAccList.map((account) =>
                        toNode(
                          {
                            id: account.ChartOfAccId,
                            extensionId: account.ChartOfAccIdExtId,
                            code: account.ChartOfAccCode,
                            name: account.ChartOfAccName,
                            amount: account.Amount,
                            isSystem: account.IsSystemGenerated,
                            isActive: account.IsActive,
                          },
                          categoryPath,
                        ),
                      ),
                  ),
                ),
            ),
          ),
      ),
    )
    .sort(byCode);

export interface ChartQuery {
  search: string;
  view?: StatusView;
  group?: string | null;
}

export function filterChart(chart: ChartNode[], { search, view = 'all', group }: ChartQuery) {
  const text = search.trim().toLowerCase();
  const isFound = ({ code, name }: ChartNode) => `${code}\n${name}`.toLowerCase().includes(text);
  const isInView = ({ isActive }: ChartNode) => view === 'all' || isActive === (view === 'active');

  const keep = (node: ChartNode, isParentFound: boolean): ChartNode[] => {
    const found = isParentFound || isFound(node);
    const items = node.items.flatMap((item) => keep(item, found));
    return items.length || (found && isInView(node)) ? [{ ...node, items }] : [];
  };

  return chart
    .filter((node) => !group || String(node.id) === group)
    .flatMap((node) => keep(node, false));
}

export const toRows = (chart: ChartNode[], closed: string[] = []): ChartNode[] =>
  chart.flatMap((node) => [node, ...(closed.includes(node.key) ? [] : toRows(node.items, closed))]);

export const branchKeys = (chart: ChartNode[]) =>
  toRows(chart)
    .filter((node) => node.items.length)
    .map((node) => node.key);

const categoryIdOf = ({ type, id, parents }: ChartNode) =>
  type === 'category' ? id : parents[2]?.id;

const isBank = (node: ChartNode) => BANK_CATEGORIES.includes(categoryIdOf(node) ?? 0);
const isReserved = (node: ChartNode) => isBank(node) || categoryIdOf(node) === INVENTORY_CATEGORY;

export type LockReason = 'class' | 'bank' | 'system';

export function lockOf(node: ChartNode): LockReason | null {
  if (node.type === 'class') return 'class';
  if (node.type === 'account' && isBank(node)) return 'bank';
  return node.isSystem || (node.type === 'category' && isReserved(node)) ? 'system' : null;
}

export function rulesOf(node: ChartNode) {
  const isOwn = !node.isSystem && !isReserved(node);
  const isOff = node.isActive === false;
  return {
    canAdd: node.type !== 'account' && !isReserved(node) && !isOff,
    canEdit: node.type !== 'group' && !isOff,
    canDelete: isOwn,
    canSwitch: isOwn && node.isActive !== undefined,
  };
}

export const childType = ({ parents }: ChartNode): ChartType => CHART_TYPES[parents.length + 1]!;

export const nodeText = ({ code, name }: ChartNode) => [code, name].filter(Boolean).join(' · ');

export function parentChoices(chart: ChartNode[], node: ChartNode): AppSelectOption[] {
  const group = chart.find((item) => item.id === node.parents[0]?.id);
  const classes = group?.items ?? [];
  const toOption = (item: ChartNode) => ({ value: item.id, label: nodeText(item) });
  if (node.type === 'category') return classes.map(toOption);

  const current = node.parents.at(-1)?.id;
  return classes
    .map((cls) => ({
      value: cls.key,
      label: nodeText(cls),
      options: cls.items
        .filter((item) => item.id === current || rulesOf(item).canAdd)
        .map(toOption),
    }))
    .filter(({ options }) => options.length);
}
