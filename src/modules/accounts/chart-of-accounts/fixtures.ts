import type { BusinessUnit } from '@/shared/session';
import type { ExpenseIncomeHeadGroupDto, ExpenseIncomeHeadItemDto } from './types';

export const unit = { accountId: 1, businessUnitId: 2 } as BusinessUnit;

const account = (id: number, changes: Partial<ExpenseIncomeHeadItemDto> = {}) => ({
  ChartOfAccId: id,
  ChartOfAccIdExtId: id * 10,
  ChartOfAccName: `ZZT account ${id}`,
  ChartOfAccCode: `0101${id}`,
  AccountId: 1,
  IsSystemGenerated: false,
  IsActive: true,
  Amount: 10,
  ...changes,
});

const category = (id: number, isSystem: boolean, list: ExpenseIncomeHeadItemDto[]) => ({
  ChartOfAccCategoryId: id,
  ChartOfAccCategoryName: `ZZT category ${id}`,
  ChartOfAccCategoryCode: `010${id}`,
  AccountId: Number(!isSystem),
  IsSystemGenerated: isSystem,
  IsActive: true,
  ChartOfAccList: list,
});

const cls = (id: number, isSystem: boolean, list: ReturnType<typeof category>[]) => ({
  ChartOfAccClassId: id,
  ChartOfAccClassName: `ZZT class ${id}`,
  ChartOfAccClassCode: `0${id}`,
  AccountId: Number(!isSystem),
  IsSystemGenerated: isSystem,
  CategoryList: list,
});

export const groups: ExpenseIncomeHeadGroupDto[] = [
  {
    ChartOfAccGroupId: 2,
    ChartOfAccGroupName: 'ZZT expenses',
    ChartOfAccGroupCode: '02',
    ClassList: [],
  },
  {
    ChartOfAccGroupId: 1,
    ChartOfAccGroupName: 'ZZT assets',
    ChartOfAccGroupCode: '01',
    ClassList: [
      cls(1, true, [
        category(28, true, [account(7, { ChartOfAccName: 'ZZT bank' })]),
        category(5, true, [
          account(2, { Amount: 0.2 }),
          account(1, { Amount: 0.1, IsSystemGenerated: true }),
          account(3, { IsActive: false, Amount: -5 }),
        ]),
      ]),
      cls(9, false, [{ ...category(70, false, []), IsActive: false }]),
    ],
  },
];
