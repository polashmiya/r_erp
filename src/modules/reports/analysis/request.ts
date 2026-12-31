import dayjs from 'dayjs';
import { REPORT_DAYS, type Period } from '@/kits/reports';
import { API_DATE_FORMAT } from '@/shared/utils';
import {
  filtersOf,
  firstView,
  groupsOf,
  idFilterOf,
  measuresOf,
  singleFilterOf,
  viewsOf,
} from './columns';
import { ANY_MAX, ANY_MIN, COMMON_FILTERS, FILTER_KEYS, PLACE_FILTERS } from './constants';
import type {
  AnalysisMode,
  AnalysisPaging,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
  Dimension,
  FilterKey,
} from './types';

export const endingOn = (date: string): Period => {
  const day = dayjs(date);
  return [
    day.subtract(REPORT_DAYS - 1, 'day').format(API_DATE_FORMAT),
    day.format(API_DATE_FORMAT),
  ];
};

export function newAnalysisValues(report: AnalysisReport): AnalysisValues {
  const today = dayjs().format(API_DATE_FORMAT);
  const values = { view: firstView(report), mode: 'summary' as const };
  if (!report.hasComparison) return { ...values, period: [today, today] };
  const comparePeriod = endingOn(today);
  const dayBefore = dayjs(comparePeriod[0]).subtract(1, 'day').format(API_DATE_FORMAT);
  return { ...values, period: endingOn(dayBefore), comparePeriod };
}

const pick = (values: AnalysisValues, keys: FilterKey[]) =>
  Object.fromEntries(keys.filter((key) => values[key]?.length).map((key) => [key, values[key]]));

export function fittingValues(report: AnalysisReport, values: AnalysisValues) {
  const { mode, group } = values;
  const view = viewsOf(report, mode).includes(values.view) ? values.view : firstView(report, mode);
  const isKept = !!group && groupsOf(report, { view, mode }).includes(group);
  const measure = measuresOf(report, { view, mode }).find(({ id }) => id === values.measure)?.id;
  const single = singleFilterOf(report, mode);
  return {
    view,
    group: isKept ? group : mode === 'months' ? ('month' as const) : undefined,
    measure,
    ...(single && { [single]: values[single]?.slice(0, 1) }),
  };
}

export function spanOf(from: string, until: string, current?: Period): Period {
  const today = dayjs().format(API_DATE_FORMAT);
  const days = [from, until].map((date) => dayjs(date).format(API_DATE_FORMAT));
  const [first, last] = days.map((day) => (day < today ? day : today)) as Period;
  if (!current) return [first, last];
  return [first < current[0] ? first : current[0], last > current[1] ? last : current[1]];
}

export function usedValues(report: AnalysisReport, values: AnalysisValues): AnalysisValues {
  const { period, comparePeriod, view, mode, group, measure, withUnsold } = values;
  const { min, max, topBy, topCount, limitPeriod } = values;
  return {
    period,
    view,
    mode,
    ...(group && { group }),
    ...(comparePeriod && { comparePeriod }),
    ...(measure && { measure, min, max, topBy, topCount, limitPeriod }),
    ...(mode === 'details' && withUnsold && { withUnsold }),
    ...pick(values, filtersOf(report, values)),
  };
}

export function idsOfRow({ rowIds }: AnalysisReport, { view }: AnalysisValues, row: AnalysisRow) {
  const fields = rowIds ?? { [idFilterOf(view)]: 'DimId' };
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([, field]) => row[field])
      .map(([filter, field]) => [filter, [Number(row[field])]]),
  );
}

export const drillValues = (
  values: AnalysisValues,
  ids: Partial<Record<FilterKey, number[]>>,
  mode: AnalysisMode,
): AnalysisValues => ({
  ...pick(values, [...FILTER_KEYS]),
  period: values.period,
  comparePeriod: values.comparePeriod,
  view: mode === 'summary' ? 'document' : values.view,
  mode,
  ...ids,
});

export function toAnalysisRequest(
  report: AnalysisReport,
  values: AnalysisValues,
  { page, pageSize }: AnalysisPaging,
) {
  const {
    period: [fromDate, toDate],
    view,
    group,
    mode,
    measure,
    min,
    max,
    topBy,
    topCount,
    limitPeriod,
    comparePeriod,
    withUnsold,
    ...filters
  } = values;
  if (mode === 'movement') return { adjustmentId: filters.documentIds?.[0], fromDate, toDate };
  const { documents, noIds = '', viewParam = 'viewByTypeId', reportTypeId, ledger } = report;
  const paramOf = (key: FilterKey) => (key === 'documentIds' && documents?.param) || key;
  const idOf = (ids?: AnalysisReport['views'], dimension?: Dimension) =>
    (dimension && ids?.[dimension]) ?? 0;
  const idsOf = (keys: readonly FilterKey[]) =>
    Object.fromEntries(keys.map((key) => [paramOf(key), filters[key]?.join(',') ?? noIds]));
  if (mode === 'months')
    return {
      ...idsOf(PLACE_FILTERS),
      summaryTypeId: idOf(report.months?.views, view),
      fromDate,
      toDate,
    };
  return {
    ...idsOf(report.filters ?? COMMON_FILTERS),
    ...(ledger && { itemId: filters.itemIds?.[0] }),
    [viewParam]: idOf(report.views, view),
    groupByTypeId: idOf(report.groups, group),
    filterByTypeId: measure ?? 0,
    filterByMinValue: (measure && min) ?? ANY_MIN,
    filterByMaxValue: (measure && max) ?? ANY_MAX,
    ...(topBy && { topCustomerCriteriaId: topBy, topCustomerCount: topCount }),
    ...(limitPeriod && { filterByMinDate: limitPeriod[0], filterByMaxDate: limitPeriod[1] }),
    fromDate,
    toDate,
    ...(comparePeriod && { compareFromDate: comparePeriod[0], compareToDate: comparePeriod[1] }),
    ...(reportTypeId && { reportTypeId, asOnDate: toDate, includeNonSalesItems: !!withUnsold }),
    isDetails: mode !== 'summary',
    pageNumber: page,
    pageSize,
    ...report.extra?.(values),
  };
}
