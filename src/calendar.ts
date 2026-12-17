import { Lunar, LunarYear, Solar } from 'lunar-javascript';
import { BRANCHES, STEMS, elementFromChar, stemElement, stemIsYang } from './data/elements';
import { animalOfYear } from './data/zodiac';
import { FESTIVAL_EN, LUNAR_MONTHS, TERM_ALIAS, TERM_EN } from './data/terms';

/* ---------- civil dates ----------
 * The Western calendar is Julian before 15 Oct 1582 and Gregorian from then on, as in historical
 * records and in lunar-javascript (so 4 Oct 1582 is followed by 15 Oct 1582). JS Date can't do
 * that (it is proleptic Gregorian), so dates are plain values keyed by Julian Day Number.
 */

export interface CDate {
  readonly year: number;
  /** 1–12. */
  readonly month: number;
  readonly day: number;
  /** Julian Day Number: a continuous day count, used for arithmetic and comparison. */
  readonly jdn: number;
}

/** JDN of 15 Oct 1582, the first Gregorian day. */
const GREGORIAN_START = 2299161;

function isJulianYmd(y: number, m: number, d: number): boolean {
  return y < 1582 || (y === 1582 && (m < 10 || (m === 10 && d < 15)));
}

function jdnOf(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  const base = d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4);
  return isJulianYmd(y, m, d)
    ? base - 32083
    : base - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

export function fromJdn(jdn: number): CDate {
  let c: number;
  let b = 0;
  if (jdn >= GREGORIAN_START) {
    const a = jdn + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((146097 * b) / 4);
  } else {
    c = jdn + 32082;
  }
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    year: 100 * b + d - 4800 + Math.floor(m / 10),
    month: m + 3 - 12 * Math.floor(m / 10),
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    jdn,
  };
}

/** Builds a date; out-of-range days roll over like `new Date` (31 Apr → 1 May, 10 Oct 1582 → 20 Oct). */
export function ymd(year: number, month: number, day: number): CDate {
  const total = year * 12 + month - 1;
  const y = Math.floor(total / 12);
  const m = total - y * 12 + 1;
  // jdnOf is linear in the day, so overflow rolls into the next month; 5–14 Oct 1582 read as Julian.
  return fromJdn(jdnOf(y, m, day));
}

/** True for dates written in the Julian calendar (before 15 Oct 1582). */
export function isJulian(d: CDate): boolean {
  return d.jdn < GREGORIAN_START;
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(d: CDate): number {
  return (d.jdn + 1) % 7;
}

/** Lunar data is reliable from year 1 to 9999; the range starts at 正月初一 of lunar year 1. */
export const MIN_YEAR = 1;
export const MAX_YEAR = 9999;

export function today(): CDate {
  const n = new Date();
  return ymd(n.getFullYear(), n.getMonth() + 1, n.getDate());
}

export function sameDay(a: CDate, b: CDate): boolean {
  return a.jdn === b.jdn;
}

export function addDays(d: CDate, n: number): CDate {
  return n === 0 ? d : fromJdn(d.jdn + n);
}

/** Days in a month: 21 in October 1582, 29 in Julian February of every 4th year. */
export function daysInMonth(year: number, month: number): number {
  return ymd(year, month + 1, 1).jdn - ymd(year, month, 1).jdn;
}

/** The month's last day number: 31 in October 1582 even though it has only 21 days. */
function lastDayOf(year: number, month: number): number {
  return addDays(ymd(year, month + 1, 1), -1).day;
}

/** Same day-of-month n months later, clamped to the month's length (31 Jan + 1 → 28/29 Feb). */
export function addMonths(d: CDate, n: number): CDate {
  const total = d.year * 12 + d.month - 1 + n;
  const y = Math.floor(total / 12);
  const m = total - y * 12 + 1;
  return ymd(y, m, Math.min(d.day, lastDayOf(y, m)));
}

/** Continuous day count (Julian Day Number). */
export function dayNumber(d: CDate): number {
  return d.jdn;
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

export function toKey(d: CDate): string {
  return `${pad(d.year, 4)}-${pad(d.month)}-${pad(d.day)}`;
}

/** Parses `YYYY-MM-DD`. Returns null for malformed, impossible or out-of-range dates. */
export function parseKey(s: string): CDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = ymd(y, mo, da);
  if (d.year !== y || d.month !== mo || d.day !== da) return null;
  return inRange(d) ? d : null;
}

/* ---------- lunar conversions ---------- */

export function lunarMonthName(month: number): string {
  return (month < 0 ? '闰' : '') + LUNAR_MONTHS[Math.abs(month) - 1] + '月';
}

function solarToDate(s: Solar): CDate {
  return ymd(s.getYear(), s.getMonth(), s.getDay());
}

function lunarOf(d: CDate): Lunar {
  return Solar.fromYmd(d.year, d.month, d.day).getLunar();
}

const cnyCache = new Map<number, CDate>();

/** Western date of 正月初一 (Chinese New Year) of a lunar year. */
export function cny(lunarYear: number): CDate {
  let d = cnyCache.get(lunarYear);
  if (!d) {
    d = solarToDate(Lunar.fromYmd(lunarYear, 1, 1).getSolar());
    cnyCache.set(lunarYear, d);
  }
  return d;
}

export const MIN_DATE = cny(MIN_YEAR);
export const MAX_DATE = ymd(MAX_YEAR, 12, 31);

export function clampDate(d: CDate): CDate {
  if (d.jdn < MIN_DATE.jdn) return MIN_DATE;
  if (d.jdn > MAX_DATE.jdn) return MAX_DATE;
  return d;
}

/** The lunar (zodiac) year a date falls in: it starts at 春节. */
export function lunarYearOf(d: CDate): number {
  return d.jdn >= cny(d.year).jdn ? d.year : d.year - 1;
}

/**
 * The same Western date n years on, nudged so the zodiac moves exactly n animals.
 * Near 春节 a plain +1 year can skip an animal (5 Feb 2027 is a Horse day, 5 Feb 2028 a Monkey
 * day); then it stops on the nearest day of the right zodiac year instead (25 Jan 2028, 除夕).
 */
export function addYears(d: CDate, n: number): CDate {
  if (n === 0) return d;
  const target = lunarYearOf(d) + n;
  if (target < MIN_YEAR) return MIN_DATE;
  if (target > MAX_YEAR) return MAX_DATE;
  const c = clampDate(addMonths(d, 12 * n));
  const ly = lunarYearOf(c);
  if (ly > target) return addDays(cny(target + 1), -1);
  if (ly < target) return cny(target);
  return c;
}

export function inRange(d: CDate): boolean {
  return d.jdn >= MIN_DATE.jdn && d.jdn <= MAX_DATE.jdn;
}

/** Lunar date → Western date. `month` is negative for a leap month. */
export function fromLunar(year: number, month: number, day: number): CDate {
  return solarToDate(Lunar.fromYmd(year, month, day).getSolar());
}

export interface LunarMonthInfo {
  month: number; // negative = leap
  name: string;
  days: number;
}

/** The months of a lunar year in order, with 闰 months where the year has one. */
export function lunarMonths(year: number): LunarMonthInfo[] {
  return LunarYear.fromYear(year)
    .getMonthsInYear()
    .map((m) => ({ month: m.getMonth(), name: lunarMonthName(m.getMonth()), days: m.getDayCount() }));
}

export interface YearInfo {
  year: number;
  ganZhi: string;
  stem: number;
  animal: number;
  element: number;
  yang: boolean;
  cny: CDate;
}

/** Zodiac facts for a lunar year (computed from the 60-year cycle; 4 CE = 甲子). */
export function yearInfo(year: number): YearInfo {
  const stem = (((year - 4) % 10) + 10) % 10;
  const animal = animalOfYear(year);
  return {
    year,
    ganZhi: STEMS[stem] + BRANCHES[animal],
    stem,
    animal,
    element: stemElement(stem),
    yang: stemIsYang(stem),
    cny: cny(year),
  };
}

export interface Named {
  zh: string;
  en: string;
}

export interface DayInfo {
  date: CDate;
  key: string;
  weekday: number;
  /** The Western date is in the Julian calendar (before 15 Oct 1582). */
  julian: boolean;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  lunarMonthZh: string;
  lunarDayZh: string;
  year: YearInfo;
  dayGanZhi: string;
  naYin: string;
  naYinElement: number;
  /** Current solar term and which day of it this is (1 = the term's first day). */
  term: Named & { day: number };
  festivals: Named[];
  /** Fraction of the lunar year elapsed, 0 at 正月初一. */
  yearFraction: number;
}

function termName(raw: string): string {
  return TERM_ALIAS[raw] ?? raw;
}

let lastInfo: DayInfo | null = null;

export function info(date: CDate): DayInfo {
  const key = toKey(date);
  if (lastInfo && lastInfo.key === key) return lastInfo;
  const lunar = lunarOf(date);
  const ly = lunar.getYear();
  const start = cny(ly);
  const next = cny(ly + 1);
  const prevTerm = lunar.getPrevJieQi(true);
  const tzh = termName(prevTerm.getName());
  const naYin = lunar.getDayNaYin();
  lastInfo = {
    date,
    key,
    weekday: weekday(date),
    julian: isJulian(date),
    lunarYear: ly,
    lunarMonth: lunar.getMonth(),
    lunarDay: lunar.getDay(),
    lunarMonthZh: lunarMonthName(lunar.getMonth()),
    lunarDayZh: lunar.getDayInChinese(),
    year: yearInfo(ly),
    dayGanZhi: lunar.getDayInGanZhi(),
    naYin,
    naYinElement: elementFromChar(naYin.slice(-1)),
    term: {
      zh: tzh,
      en: TERM_EN[tzh] ?? '',
      day: dayNumber(date) - dayNumber(solarToDate(prevTerm.getSolar())) + 1,
    },
    festivals: lunar.getFestivals().map((zh) => ({ zh, en: FESTIVAL_EN[zh] ?? '' })),
    yearFraction: (dayNumber(date) - dayNumber(start)) / (dayNumber(next) - dayNumber(start)),
  };
  return lastInfo;
}

/** Continuous wheel angle in degrees: 30° per lunar year since 1900 (a Rat year), plus progress through the year. */
export function wheelAngle(d: DayInfo): number {
  return 30 * (d.lunarYear - 1900 + d.yearFraction);
}

export interface MonthCell {
  date: CDate;
  day: number;
  /** Lunar label: the 节气, a festival, the month name on 初一, or the lunar day. */
  label: string;
  highlight: boolean;
  lunarFull: string;
  enabled: boolean;
}

/**
 * Cells of a Western month, plus how many blank cells precede day 1 in a Sunday-first grid.
 * October 1582 has no cells for the 5th–14th, dropped in the switch to the Gregorian calendar.
 */
export function monthGrid(year: number, month: number): { lead: number; cells: MonthCell[] } {
  const cells: MonthCell[] = [];
  const first = ymd(year, month, 1);
  const n = daysInMonth(year, month);
  for (let i = 0; i < n; i++) {
    const date = addDays(first, i);
    const day = date.day;
    const enabled = inRange(date);
    const lunar = lunarOf(date);
    const term = lunar.getJieQi() ? termName(lunar.getJieQi()) : '';
    const fest = lunar.getFestivals()[0] ?? '';
    const firstOfMonth = lunar.getDay() === 1;
    const monthZh = lunarMonthName(lunar.getMonth());
    cells.push({
      date,
      day,
      label: term || fest || (firstOfMonth ? monthZh : lunar.getDayInChinese()),
      highlight: Boolean(term || fest || firstOfMonth),
      lunarFull: monthZh + lunar.getDayInChinese(),
      enabled,
    });
  }
  return { lead: weekday(first), cells };
}

/** Lunar months spanned by a Western month, e.g. "九月 – 十月". */
export function monthSpan(year: number, month: number): string {
  const a = lunarMonthName(lunarOf(ymd(year, month, 1)).getMonth());
  const b = lunarMonthName(lunarOf(addDays(ymd(year, month + 1, 1), -1)).getMonth());
  return a === b ? a : `${a} – ${b}`;
}
