import type { Language } from '@/shared/i18n/language';

interface NumberWords {
  small: string[];
  scales: [size: number, name: string][];
  zero: string;
  taka: string;
  paisa: string;
  and: string;
  only: string;
}

const SMALLEST_SCALE = 100;
const PAISA_PER_TAKA = 100;

const ONES =
  ' One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(
    ' ',
  );
const TENS = 'Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');

const WORDS: Record<Language, NumberWords> = {
  en: {
    small: [
      ...ONES,
      ...TENS.flatMap((ten) => ONES.slice(0, 10).map((one) => (one ? `${ten} ${one}` : ten))),
    ],
    scales: [
      [10_000_000, 'Crore'],
      [100_000, 'Lakh'],
      [1_000, 'Thousand'],
      [SMALLEST_SCALE, 'Hundred'],
    ],
    zero: 'Zero',
    taka: 'Taka',
    paisa: 'Paisa',
    and: 'and',
    only: 'Only',
  },
  bn: {
    small:
      ' এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই'.split(
        ' ',
      ),
    scales: [
      [10_000_000, 'কোটি'],
      [100_000, 'লাখ'],
      [1_000, 'হাজার'],
      [SMALLEST_SCALE, 'শত'],
    ],
    zero: 'শূন্য',
    taka: 'টাকা',
    paisa: 'পয়সা',
    and: 'ও',
    only: 'মাত্র',
  },
};

function spell(value: number, words: NumberWords): string {
  if (value < SMALLEST_SCALE) return words.small[value]!;
  const [size, name] = words.scales.find(([scale]) => value >= scale)!;
  return [spell(Math.floor(value / size), words), name, spell(value % size, words)]
    .filter(Boolean)
    .join(' ');
}

export function amountInWords(amount: number, language: Language): string {
  const words = WORDS[language];
  const total = Math.round(Math.abs(amount) * PAISA_PER_TAKA);
  const paisa = spell(total % PAISA_PER_TAKA, words);
  return [
    spell(Math.floor(total / PAISA_PER_TAKA), words) || words.zero,
    words.taka,
    ...(paisa ? [words.and, paisa, words.paisa] : []),
    words.only,
  ].join(' ');
}
