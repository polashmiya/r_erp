import dayjs from 'dayjs';
import { API_DATE_FORMAT } from '@/shared/utils';
import { filtersOf, idFilterOf } from './columns';
import { ANY_MAX, ANY_MIN, FILTER_KEYS, PLACE_FILTERS } from './constants';
import type {
  AnalysisMode,
  AnalysisPaging,
  AnalysisReport,
  AnalysisValues,
  Dimension,
  FilterKey,
} from './types';

export function newAnalysisValues(): AnalysisValues {
  const today = dayjs().format(API_DATE_FORMAT);
  return { period: [today, today], view: 'document', mode: 'summary' };
}

const pick = (values: AnalysisValues, keys: FilterKey[]) =>
  Object.fromEntries(keys.filter((key) => values[key]?.length).map((key) => [key, values[key]]));

export function usedValues(report: AnalysisReport, values: AnalysisValues): AnalysisValues {
  const { period, view, mode, group, measure, min, max } = values;
  return {
    period,
    view,
    mode,
    ...(group && report.groupsOf(view).includes(group) && { group }),
    ...(measure && { measure, min, max }),
    ...pick(values, [...PLACE_FILTERS, ...filtersOf(view)]),
  };
}

export const drillValues = (
  values: AnalysisValues,
  id: number,
  mode: AnalysisMode,
): AnalysisValues => ({
  ...pick(values, [...FILTER_KEYS]),
  period: values.period,
  view: mode === 'summary' ? 'document' : values.view,
  mode,
  [idFilterOf(values.view)]: [id],
});

export function toAnalysisRequest(
  report: AnalysisReport,
  { period: [fromDate, toDate], view, group, mode, measure, min, max, ...filters }: AnalysisValues,
  { page, pageSize }: AnalysisPaging,
) {
  const paramOf = (key: FilterKey) => (key === 'documentIds' ? report.documents.param : key);
  const idOf = (ids: AnalysisReport['views'], dimension?: Dimension) =>
    (dimension && ids[dimension]) ?? 0;
  return {
    ...Object.fromEntries(FILTER_KEYS.map((key) => [paramOf(key), filters[key]?.join(',') ?? ''])),
    viewByTypeId: idOf(report.views, view),
    groupByTypeId: idOf(report.groups, group),
    filterByTypeId: measure ?? 0,
    filterByMinValue: (measure && min) ?? ANY_MIN,
    filterByMaxValue: (measure && max) ?? ANY_MAX,
    fromDate,
    toDate,
    isDetails: mode === 'details',
    pageNumber: page,
    pageSize,
  };
}
