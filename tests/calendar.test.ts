import { describe, expect, it } from 'vitest';
import {
  MAX_DATE, MIN_DATE, addDays, addMonths, addYears, lunarYearOf, clampDate, cny, daysInMonth, fromLunar, info, lunarMonths, monthGrid,
  monthSpan, parseKey, today, toKey, weekday, wheelAngle, yearInfo, ymd,
} from '../src/calendar';
import { ANIMALS, compatible } from '../src/data/zodiac';
import { ELEMENTS } from '../src/data/elements';

describe('info()', () => {
  it('matches the reference screenshot for 2026-11-29', () => {
    const d = info(ymd(2026, 11, 29));
    expect(d.year.ganZhi).toBe('丙午');
    expect(d.lunarMonthZh + d.lunarDayZh).toBe('十月廿一');
    expect(d.dayGanZhi).toBe('丁未');
    expect(d.naYin).toBe('天河水');
    expect(ELEMENTS[d.naYinElement].en).toBe('Water');
    expect(d.term).toEqual({ zh: '小雪', en: 'Minor Snow', day: 8 });
    expect(d.weekday).toBe(0);
    expect(ANIMALS[d.year.animal].en).toBe('Horse');
    expect(ELEMENTS[d.year.element].en).toBe('Fire');
    expect(d.year.yang).toBe(true);
  });

  it('counts the first day of a solar term as day 1', () => {
    expect(info(ymd(2026, 11, 22)).term.day).toBe(1);
  });

  it('switches zodiac at Chinese New Year, not 1 January', () => {
    const eve = info(ymd(2026, 2, 16));
    const ny = info(ymd(2026, 2, 17));
    expect(eve.year.ganZhi).toBe('乙巳');
    expect(ANIMALS[eve.year.animal].en).toBe('Snake');
    expect(eve.festivals.map((f) => f.zh)).toContain('除夕');
    expect(ny.year.ganZhi).toBe('丙午');
    expect(ANIMALS[ny.year.animal].en).toBe('Horse');
    expect(ny.festivals[0]).toEqual({ zh: '春节', en: 'Spring Festival' });
    expect(info(ymd(2026, 1, 10)).year.ganZhi).toBe('乙巳');
  });

  it('turns the wheel onto the next animal exactly at CNY', () => {
    const eve = wheelAngle(info(ymd(2026, 2, 16)));
    const ny = wheelAngle(info(ymd(2026, 2, 17)));
    expect(ny).toBe(30 * (2026 - 1900));
    expect(eve).toBeLessThan(ny);
    expect(ny - eve).toBeLessThan(0.1);
    // pointer sits in the Horse segment [180°, 210°) mod 360
    expect(((ny % 360) + 360) % 360).toBe(180);
  });
});

describe('leap months', () => {
  it('lists 闰二月 in 2023 and round-trips it', () => {
    const months = lunarMonths(2023);
    expect(months.map((m) => m.name)).toContain('闰二月');
    expect(months).toHaveLength(13);
    const d = fromLunar(2023, -2, 1);
    expect(toKey(d)).toBe('2023-03-22');
    const back = info(d);
    expect(back.lunarMonth).toBe(-2);
    expect(back.lunarMonthZh).toBe('闰二月');
    expect(back.lunarDay).toBe(1);
  });

  it('has no leap month in 2026', () => {
    expect(lunarMonths(2026)).toHaveLength(12);
  });
});

describe('years', () => {
  it('derives stem, branch and element from the 60-year cycle', () => {
    expect(yearInfo(2026)).toMatchObject({ ganZhi: '丙午', element: 1, yang: true });
    expect(yearInfo(2028)).toMatchObject({ ganZhi: '戊申', element: 2 });
    expect(yearInfo(1984).ganZhi).toBe('甲子');
    expect(yearInfo(1901).ganZhi).toBe('辛丑');
    expect(yearInfo(2099).ganZhi).toBe('己未');
  });

  it('agrees with the library for every year 1901–2099', () => {
    for (let y = 1901; y <= 2099; y++) {
      expect(info(ymd(y, 7, 1)).year.ganZhi).toBe(yearInfo(y).ganZhi);
    }
  });

  it('knows Chinese New Year dates', () => {
    expect(toKey(cny(2026))).toBe('2026-02-17');
    expect(toKey(cny(2027))).toBe('2027-02-06');
    expect(toKey(cny(1901))).toBe('1901-02-19');
  });

  it('pairs compatible animals (三合 + 六合)', () => {
    const names = (i: number) => compatible(i).map((j) => ANIMALS[j].en);
    expect(names(6)).toEqual(['Tiger', 'Goat', 'Dog']);
    expect(names(0)).toEqual(['Ox', 'Dragon', 'Monkey']);
    expect(names(8)).toEqual(['Rat', 'Dragon', 'Snake']);
  });
});

describe('range and parsing', () => {
  it('clamps to 0001-02-12 (正月初一 of lunar year 1) … 9999-12-31', () => {
    expect(toKey(MIN_DATE)).toBe('0001-02-12');
    expect(toKey(MAX_DATE)).toBe('9999-12-31');
    expect(toKey(clampDate(ymd(1, 1, 1)))).toBe('0001-02-12');
    expect(toKey(clampDate(ymd(10000, 6, 1)))).toBe('9999-12-31');
    expect(toKey(clampDate(ymd(1900, 1, 1)))).toBe('1900-01-01');
  });

  it('parses hash keys and rejects bad ones', () => {
    expect(toKey(parseKey('2026-04-24')!)).toBe('2026-04-24');
    expect(toKey(parseKey('1900-05-01')!)).toBe('1900-05-01');
    expect(toKey(parseKey('0500-03-01')!)).toBe('0500-03-01');
    expect(parseKey('2026-02-30')).toBeNull();
    expect(parseKey('0001-01-01')).toBeNull();
    expect(parseKey('1582-10-10')).toBeNull();
    expect(parseKey('hello')).toBeNull();
    expect(parseKey('')).toBeNull();
  });

  it('gives sensible lunar data at both ends of the range', () => {
    const first = info(MIN_DATE);
    expect(first.lunarYear).toBe(1);
    expect(first.lunarMonthZh + first.lunarDayZh).toBe('正月初一');
    expect(first.year.ganZhi).toBe('辛酉');
    const last = info(MAX_DATE);
    expect(last.lunarYear).toBe(9999);
    expect(last.year.ganZhi).toBe('己亥');
    expect(last.yearFraction).toBeGreaterThan(0.9);
    expect(last.yearFraction).toBeLessThan(1);
  });

  it('builds dates for any year', () => {
    expect(toKey(ymd(5, 3, 1))).toBe('0005-03-01');
    expect(toKey(ymd(2026, 13, 1))).toBe('2027-01-01');
    expect(toKey(addDays(ymd(9999, 12, 31), -365))).toBe('9998-12-31');
    expect(toKey(today())).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('adds months without overflowing short months', () => {
    expect(toKey(addMonths(ymd(2026, 1, 31), 1))).toBe('2026-02-28');
    expect(toKey(addMonths(ymd(2026, 12, 15), 1))).toBe('2027-01-15');
    expect(toKey(addMonths(ymd(2026, 1, 15), -1))).toBe('2025-12-15');
  });
});

describe('monthGrid()', () => {
  it('labels terms, festivals and month starts for Nov 2026', () => {
    const { lead, cells } = monthGrid(2026, 11);
    expect(lead).toBe(0);
    expect(cells).toHaveLength(30);
    expect(cells[6]).toMatchObject({ label: '立冬', highlight: true });
    expect(cells[8]).toMatchObject({ label: '十月', highlight: true });
    expect(cells[21]).toMatchObject({ label: '小雪', highlight: true });
    expect(cells[28]).toMatchObject({ label: '廿一', highlight: false, lunarFull: '十月廿一' });
    expect(monthSpan(2026, 11)).toBe('九月 – 十月');
  });

  it('disables dates before the supported range', () => {
    const { cells } = monthGrid(1, 2);
    expect(cells[10].enabled).toBe(false);
    expect(cells[11].enabled).toBe(true);
    expect(monthGrid(1901, 2).cells.every((c) => c.enabled)).toBe(true);
  });

  it('drops 5–14 October 1582 from the grid', () => {
    const { lead, cells } = monthGrid(1582, 10);
    expect(cells.map((c) => c.day)).toEqual([1, 2, 3, 4, ...Array.from({ length: 17 }, (_, i) => 15 + i)]);
    expect(lead).toBe(1); // 1 Oct 1582 was a Monday
    expect(weekday(cells[3].date)).toBe(4); // Thu 4 Oct
    expect(weekday(cells[4].date)).toBe(5); // Fri 15 Oct
  });
});

describe('Julian / Gregorian switch', () => {
  it('follows 4 October 1582 with 15 October', () => {
    expect(toKey(addDays(ymd(1582, 10, 4), 1))).toBe('1582-10-15');
    expect(toKey(addDays(ymd(1582, 10, 15), -1))).toBe('1582-10-04');
    expect(info(ymd(1582, 10, 4)).julian).toBe(true);
    expect(info(ymd(1582, 10, 15)).julian).toBe(false);
    expect(daysInMonth(1582, 10)).toBe(21);
  });

  it('uses Julian leap years before the switch', () => {
    expect(daysInMonth(1500, 2)).toBe(29);
    expect(daysInMonth(1700, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
    expect(parseKey('1500-02-29')).not.toBeNull();
    expect(parseKey('1700-02-29')).toBeNull();
  });

  it('matches historical dates and weekdays', () => {
    // Battle of Hastings: Saturday 14 October 1066 (Julian).
    const hastings = info(ymd(1066, 10, 14));
    expect(hastings.weekday).toBe(6);
    expect(hastings.lunarMonthZh + hastings.lunarDayZh).toBe('九月廿三');
    // 1 January 2000 was a Saturday.
    expect(weekday(ymd(2000, 1, 1))).toBe(6);
  });

  it('keeps Chinese New Year inside January–February for distant years', () => {
    for (const y of [1, 618, 1066, 1500, 1644, 2500, 5000, 9999]) {
      const d = cny(y);
      expect(d.month === 1 || d.month === 2, `${y}: ${toKey(d)}`).toBe(true);
      expect(info(d).lunarYear).toBe(y);
    }
  });

  it('adds months across the gap', () => {
    expect(toKey(addMonths(ymd(1582, 9, 10), 1))).toBe('1582-10-20');
    expect(toKey(addMonths(ymd(1582, 9, 30), 1))).toBe('1582-10-30');
    expect(toKey(addMonths(ymd(1582, 11, 30), -1))).toBe('1582-10-30');
  });
});

describe('addYears()', () => {
  it('keeps the Western date when the zodiac moves one animal', () => {
    expect(toKey(addYears(ymd(2026, 12, 17), 1))).toBe('2027-12-17');
    expect(toKey(addYears(ymd(2026, 12, 17), -3))).toBe('2023-12-17');
  });

  it('never skips or repeats an animal near 春节', () => {
    // 5 Feb 2027 is still a Horse day (CNY 6 Feb); 5 Feb 2028 would be Monkey, skipping Goat.
    expect(toKey(addYears(ymd(2027, 2, 5), 1))).toBe('2028-01-25');
    for (let jdn = ymd(2020, 1, 1).jdn; jdn < ymd(2031, 1, 1).jdn; jdn += 3) {
      const d = addDays(ymd(2020, 1, 1), jdn - ymd(2020, 1, 1).jdn);
      for (const n of [-1, 1, 12]) expect(lunarYearOf(addYears(d, n))).toBe(lunarYearOf(d) + n);
    }
  });

  it('agrees with info() on the lunar year', () => {
    for (const d of [ymd(2026, 2, 16), ymd(2026, 2, 17), ymd(1582, 10, 15), ymd(9999, 12, 31)]) {
      expect(lunarYearOf(d)).toBe(info(d).lunarYear);
    }
  });

  it('stops at the ends of the range', () => {
    expect(addYears(MIN_DATE, -1)).toEqual(MIN_DATE);
    expect(addYears(MAX_DATE, 1)).toEqual(MAX_DATE);
  });
});
