import dayjs from 'dayjs';

export type Period = 'today' | 'week' | 'month' | 'year';

export const PERIODS: Period[] = ['today', 'week', 'month', 'year'];

const THOUSAND = 1_000;
const LAKH = 100_000;
const WEEK_DAYS = 7;
const DAY_LABEL = 'D MMM';
const MONTH_LABEL = 'MMM';
const WEEKDAY_LABEL = 'ddd';
const WEEK_ORDER = [5, 6, 0, 1, 2, 3, 4];

const DAILY = [
  486, 521, 702, 668, 498, 472, 505, 534, 561, 748, 715, 529, 503, 541, 566, 604, 792, 754, 562,
  538, 571, 598, 627, 846, 803, 611, 584, 622, 655, 718,
].map((value) => value * THOUSAND);
const DAILY_PAST = [
  452, 470, 655, 640, 461, 448, 476, 489, 512, 689, 671, 492, 468, 497, 531, 549, 701, 688, 520,
  506, 522, 541, 566, 742, 725, 548, 531, 559, 574, 602,
].map((value) => value * THOUSAND);
const MONTHLY = [131, 126, 198, 144, 181, 148, 152, 157, 161, 168, 173, 184].map(
  (value) => value * LAKH,
);
const MONTHLY_PAST = [112, 109, 171, 126, 158, 131, 133, 138, 144, 149, 155, 162].map(
  (value) => value * LAKH,
);
const PURCHASES = [104, 98, 162, 101, 149, 112, 121, 118, 131, 129, 142, 138].map(
  (value) => value * LAKH,
);

const HOURS = [
  '10 AM',
  '11 AM',
  '12 PM',
  '1 PM',
  '2 PM',
  '3 PM',
  '4 PM',
  '5 PM',
  '6 PM',
  '7 PM',
  '8 PM',
  '9 PM',
  '10 PM',
];
const HOUR_SHARE = [3, 5, 7, 8, 6, 5, 6, 8, 11, 14, 13, 9, 5];
const HOUR_SHARE_PAST = [4, 5, 6, 9, 7, 5, 5, 8, 10, 13, 13, 10, 5];
const DAY_WEIGHT = [1.34, 1.25, 0.85, 0.8, 0.84, 0.9, 1.02];
const HEAT_BASE = 4.6;

const WOBBLE = [0.02, -0.05, 0.04, -0.02, 0.06, -0.04, 0.01, 0.05, -0.06, 0.03];

const RISE = 0.02;

const TARGETS: Record<Period, number> = {
  today: 7.8 * LAKH,
  week: 52 * LAKH,
  month: 195 * LAKH,
  year: 2050 * LAKH,
};

const BILL = { now: 1_284, past: 1_236 };
const BILL_TREND = [1_236, 1_244, 1_239, 1_252, 1_248, 1_263, 1_259, 1_271, 1_268, 1_284];
const RATES = {
  profit: { now: 0.186, past: 0.179 },
  invoices: { now: 1 / BILL.now, past: 1 / BILL.past },
  customers: { now: 0.031 / BILL.now, past: 0.028 / BILL.past },
  returns: { now: 0.012, past: 0.014 },
  items: { now: 4.6 / BILL.now, past: 4.4 / BILL.past },
};

const PAYMENTS = [
  { name: 'Cash', share: 46 },
  { name: 'bKash', share: 21 },
  { name: 'Card', share: 17 },
  { name: 'Nagad', share: 9 },
  { name: 'Due', share: 7 },
];

const CHANNELS = [
  { key: 'counter', share: 72 },
  { key: 'delivery', share: 17 },
  { key: 'online', share: 11 },
] as const;

const CATEGORIES = [
  { name: 'Grocery', share: 28 },
  { name: 'Beverages', share: 17 },
  { name: 'Personal care', share: 14 },
  { name: 'Dairy and frozen', share: 12 },
  { name: 'Snacks', share: 10 },
  { name: 'Household', share: 8 },
  { name: 'Others', share: 11 },
];

const BRANCHES = [
  { name: 'Mohammadpur', share: 0.3, pastShare: 0.285, targetShare: 0.29 },
  { name: 'Pallabi', share: 0.235, pastShare: 0.235, targetShare: 0.24 },
  { name: 'Shyamoli', share: 0.19, pastShare: 0.19, targetShare: 0.19 },
  { name: 'Dhanmondi', share: 0.155, pastShare: 0.175, targetShare: 0.16 },
  { name: 'Uttara', share: 0.12, pastShare: 0.115, targetShare: 0.12 },
];

const ITEMS = [
  { name: 'Miniket Rice 5 kg', category: 'Grocery', price: 410, share: 0.048 },
  { name: 'Soybean Oil 5 L', category: 'Grocery', price: 890, share: 0.041 },
  { name: 'Milk Powder 500 g', category: 'Dairy and frozen', price: 465, share: 0.032 },
  { name: 'Orange Juice 1 L', category: 'Beverages', price: 190, share: 0.026 },
  { name: 'Red Lentil 1 kg', category: 'Grocery', price: 140, share: 0.023 },
  { name: 'Detergent Powder 1 kg', category: 'Household', price: 180, share: 0.021 },
  { name: 'Toothpaste 200 g', category: 'Personal care', price: 145, share: 0.019 },
  { name: 'Potato Chips 55 g', category: 'Snacks', price: 30, share: 0.014 },
];

export const STOCK = { healthy: 8_420, low: 612, out: 148, over: 391, expiring: 96 };

export const LOW_STOCK = [
  { name: 'Miniket Rice 5 kg', left: 4, reorder: 60 },
  { name: 'Baby Diaper M 40 pcs', left: 3, reorder: 24 },
  { name: 'Soybean Oil 5 L', left: 12, reorder: 80 },
  { name: 'Green Tea 100 bags', left: 9, reorder: 36 },
  { name: 'Hand Wash 200 ml', left: 21, reorder: 60 },
];

export const AGE_BANDS = ['0–30', '31–60', '61–90', '90+'];

export const RECEIVABLE = [38.2, 17.6, 8.4, 5.1].map((value) => value * LAKH);
export const PAYABLE = [62.5, 28.3, 11.2, 4.6].map((value) => value * LAKH);

export const APPROVALS = [
  { key: 'journal', count: 4, amount: 3.2 * LAKH, days: 2 },
  { key: 'purchaseReturn', count: 3, amount: 0.84 * LAKH, days: 1 },
  { key: 'dispose', count: 2, amount: 0.18 * LAKH, days: 3 },
  { key: 'adjustment', count: 5, amount: 0.62 * LAKH, days: 4 },
] as const;

export const ACTIVITIES = [
  { key: 'sale', code: 'INV-00418', actor: 'Sadia Islam', amount: 4_280, minutes: 3 },
  { key: 'receive', code: 'GRN-00214', actor: 'Kamal Hossain', amount: 86_400, minutes: 18 },
  { key: 'payment', code: 'CP-00093', actor: 'Nusrat Jahan', amount: 1_25_000, minutes: 42 },
  { key: 'return', code: 'SR-00031', actor: 'Tanvir Ahmed', amount: 1_150, minutes: 65 },
] as const;

export const dayNames = () => WEEK_ORDER.map((day) => dayjs().day(day).format(WEEKDAY_LABEL));

export const HOUR_NAMES = HOURS.map((hour) => hour.replace(' AM', 'a').replace(' PM', 'p'));

export const HEAT = DAY_WEIGHT.map((weight, day) =>
  HOUR_SHARE.map(
    (share, hour) => Math.round(share * weight * HEAT_BASE) + ((day * 5 + hour * 3) % WEEK_DAYS),
  ),
);

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const wobbled = (values: number[], rate: number, shift: number) =>
  values.map((value, index) => value * rate * (1 + (WOBBLE[(index + shift) % WOBBLE.length] ?? 0)));

const walk = (shift: number, rise: number) => {
  let level = 1;
  return WOBBLE.map((_, index) => {
    level += (WOBBLE[(index + shift) % WOBBLE.length] ?? 0) + rise;
    return level;
  });
};

const shared = (total: number, shares: number[]) => shares.map((share) => (total * share) / 100);

const lastDays = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    dayjs()
      .subtract(count - 1 - index, 'day')
      .format(DAY_LABEL),
  );

const lastMonths = () =>
  MONTHLY.map((_, index) =>
    dayjs()
      .startOf('month')
      .subtract(MONTHLY.length - 1 - index, 'month')
      .format(MONTH_LABEL),
  );

const TRENDS: Record<Period, () => { labels: string[]; now: number[]; past: number[] }> = {
  today: () => ({
    labels: HOURS,
    now: shared(DAILY.at(-1) ?? 0, HOUR_SHARE),
    past: shared(DAILY.at(-2) ?? 0, HOUR_SHARE_PAST),
  }),
  week: () => ({
    labels: lastDays(WEEK_DAYS),
    now: DAILY.slice(-WEEK_DAYS),
    past: DAILY.slice(-2 * WEEK_DAYS, -WEEK_DAYS),
  }),
  month: () => ({ labels: lastDays(DAILY.length), now: DAILY, past: DAILY_PAST }),
  year: () => ({ labels: lastMonths(), now: MONTHLY, past: MONTHLY_PAST }),
};

export function sampleOf(period: Period) {
  const trend = TRENDS[period]();
  const sales = sum(trend.now);
  const past = sum(trend.past);
  const target = TARGETS[period];
  const part = (key: keyof typeof RATES, shift: number) => ({
    now: sales * RATES[key].now,
    past: past * RATES[key].past,
    trend: wobbled(trend.now, RATES[key].now, shift),
  });
  const cashIn = wobbled(trend.now, 0.93, 1);
  const cashOut = wobbled(trend.past, 0.86, 4);

  return {
    trend,
    sales,
    past,
    target,
    kpis: {
      profit: part('profit', 0),
      invoices: part('invoices', 3),
      bill: { ...BILL, trend: BILL_TREND },
      items: part('items', 5),
      customers: part('customers', 7),
      returns: part('returns', 4),
    },
    payments: PAYMENTS.map(({ name, share }) => ({ name, value: (sales * share) / 100 })),
    channels: CHANNELS.map(({ key, share }) => ({ key, value: (sales * share) / 100 })),
    categories: CATEGORIES.map(({ name, share }) => ({
      name,
      share,
      value: (sales * share) / 100,
    })),
    branches: BRANCHES.map(({ name, share, pastShare, targetShare }, index) => ({
      name,
      now: sales * share,
      past: past * pastShare,
      target: target * targetShare,
      trend: walk(index * 3, share > pastShare ? RISE : share < pastShare ? -RISE : 0),
    })),
    items: ITEMS.map(({ share, ...item }, index) => ({
      ...item,
      value: sales * share,
      quantity: Math.round((sales * share) / item.price),
      trend: walk(index * 3 + 1, index % 3 === 2 ? -RISE : RISE),
    })),
    cash: { in: cashIn, out: cashOut, net: cashIn.map((value, at) => value - (cashOut[at] ?? 0)) },
  };
}

export const monthsOf = () => ({
  labels: lastMonths(),
  sales: MONTHLY,
  purchases: PURCHASES,
});

export type Sample = ReturnType<typeof sampleOf>;
