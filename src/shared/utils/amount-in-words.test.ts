import { describe, expect, it } from 'vitest';
import { amountInWords } from './amount-in-words';

describe('amountInWords', () => {
  it('spells an amount in lakh and crore', () => {
    expect(amountInWords(0, 'en')).toBe('Zero Taka Only');
    expect(amountInWords(2089.81, 'en')).toBe(
      'Two Thousand Eighty Nine Taka and Eighty One Paisa Only',
    );
    expect(amountInWords(12_30_45_678, 'en')).toBe(
      'Twelve Crore Thirty Lakh Forty Five Thousand Six Hundred Seventy Eight Taka Only',
    );
  });

  it('spells an amount in Bangla', () => {
    expect(amountInWords(105, 'bn')).toBe('এক শত পাঁচ টাকা মাত্র');
    expect(amountInWords(20, 'bn')).toBe('বিশ টাকা মাত্র');
    expect(amountInWords(50, 'bn')).toBe('পঞ্চাশ টাকা মাত্র');
    expect(amountInWords(70, 'bn')).toBe('সত্তর টাকা মাত্র');
    expect(amountInWords(99.99, 'bn')).toBe('নিরানব্বই টাকা ও নিরানব্বই পয়সা মাত্র');
  });
});
