import type { CHART_TYPES } from './constants';

export interface ExpenseIncomeHeadItemDto {
  ChartOfAccId: number;
  ChartOfAccIdExtId: number;
  ChartOfAccName: string;
  ChartOfAccCode: string;
  AccountId: number;
  IsSystemGenerated: boolean;
  IsActive: boolean;
  Amount: number;
}

export interface ExpenseIncomeHeadCategoryDto {
  ChartOfAccCategoryId: number;
  ChartOfAccCategoryName: string;
  ChartOfAccCategoryCode: string;
  AccountId: number;
  IsSystemGenerated: boolean;
  IsActive: boolean;
  ChartOfAccList: ExpenseIncomeHeadItemDto[];
}

export interface ExpenseIncomeHeadClassDto {
  ChartOfAccClassId: number;
  ChartOfAccClassName: string;
  ChartOfAccClassCode: string;
  AccountId: number;
  IsSystemGenerated: boolean;
  CategoryList: ExpenseIncomeHeadCategoryDto[];
}

export interface ExpenseIncomeHeadGroupDto {
  ChartOfAccGroupId: number;
  ChartOfAccGroupName: string;
  ChartOfAccGroupCode: string;
  ClassList: ExpenseIncomeHeadClassDto[];
}

export type ChartType = (typeof CHART_TYPES)[number];

export interface ChartNode {
  key: string;
  type: ChartType;
  id: number;
  extensionId?: number;
  code: string;
  name: string;
  amount: number;
  isSystem: boolean;
  isActive?: boolean;
  parents: ChartNode[];
  items: ChartNode[];
}

export interface ChartFormValues {
  parentId: number;
  name: string;
  code: string;
}

export interface ChartSaveInput {
  type: ChartType;
  node?: ChartNode;
  values: ChartFormValues;
}

export type ChartFilters = Record<'group', string | null>;

export interface ChartTarget {
  parent: ChartNode;
  node?: ChartNode;
}
