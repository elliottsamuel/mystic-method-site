import { describe, expect, it } from 'vitest';
import { pmfBonusValue, pmfCartTotals, PMF_COURSE_FULL_PRICE, PMF_COURSE_PREORDER_PRICE } from './pmf-program';

describe('PMF standalone courses', () => {
  it('lists each course at $1,000 with a $500 pre-order price', () => {
    expect(PMF_COURSE_FULL_PRICE).toBe(1000);
    expect(PMF_COURSE_PREORDER_PRICE).toBe(500);
  });
  it('adds up the selected courses at pre-order price', () => {
    expect(pmfCartTotals([1, 3, 5])).toEqual({ count: 3, full: 3000, preorder: 1500 });
    expect(pmfCartTotals([])).toEqual({ count: 0, full: 0, preorder: 0 });
  });
  it('values the free bonuses at $3,500', () => {
    expect(pmfBonusValue()).toBe(3500);
  });
});
