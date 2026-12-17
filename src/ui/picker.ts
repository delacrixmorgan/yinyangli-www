import {
  MAX_DATE, MAX_YEAR, MIN_DATE, MIN_YEAR, clampDate, fromLunar, info, lunarMonths, monthGrid, monthSpan,
  isJulian, sameDay, today, weekday, ymd, type CDate,
} from '../calendar';
import { ELEMENTS } from '../data/elements';
import { ANIMALS } from '../data/zodiac';
import { MONTH_LONG, MONTH_SHORT, WEEKDAY_SHORT } from '../data/terms';
import { getDate, setDate } from '../state';
import { $, h } from './dom';

type Mode = 'solar' | 'lunar';

export function mountPicker(): void {
  const dialog = $('picker') as HTMLDialogElement;
  const tabSolar = $('tab-solar') as HTMLButtonElement;
  const tabLunar = $('tab-lunar') as HTMLButtonElement;
  const panelSolar = $('panel-solar');
  const panelLunar = $('panel-lunar');
  const psYear = $('ps-year') as HTMLInputElement;
  const psMonth = $('ps-month') as HTMLSelectElement;
  const plYear = $('pl-year') as HTMLInputElement;
  const plMonth = $('pl-month') as HTMLSelectElement;
  const plDay = $('pl-day') as HTMLSelectElement;
  const pmPrev = $('pm-prev') as HTMLButtonElement;
  const pmNext = $('pm-next') as HTMLButtonElement;
  const grid = $('cal-grid');

  let pending = getDate();
  let viewY = pending.year;
  let viewM = pending.month;
  let mode: Mode = 'solar';
  let opener: HTMLElement | null = null;

  // Static options. Years are typed: the range is too long for a list.
  for (const input of [psYear, plYear]) {
    input.min = String(MIN_YEAR);
    input.max = String(MAX_YEAR);
  }
  MONTH_SHORT.forEach((m, i) => psMonth.append(h('option', { value: i + 1 }, `${i + 1} · ${m}`)));

  /** The typed year, clamped to the supported range; null if the field is empty or not a number. */
  function typedYear(input: HTMLInputElement): number | null {
    const y = Math.round(Number(input.value));
    if (input.value.trim() === '' || !Number.isFinite(y)) return null;
    return Math.min(MAX_YEAR, Math.max(MIN_YEAR, y));
  }

  function setPending(d: CDate, moveView = true) {
    pending = clampDate(d);
    if (moveView) {
      viewY = pending.year;
      viewM = pending.month;
    }
    render();
  }

  function fillLunarSelects() {
    const d = info(pending);
    plYear.value = String(d.lunarYear);
    const months = lunarMonths(d.lunarYear);
    plMonth.replaceChildren(...months.map((m) => h('option', { value: m.month }, m.name)));
    plMonth.value = String(d.lunarMonth);
    const days = months.find((m) => m.month === d.lunarMonth)?.days ?? 30;
    plDay.replaceChildren(...Array.from({ length: days }, (_, i) => h('option', { value: i + 1 }, lunarDayName(i + 1))));
    plDay.value = String(d.lunarDay);
  }

  function render() {
    // Tabs
    tabSolar.setAttribute('aria-selected', String(mode === 'solar'));
    tabLunar.setAttribute('aria-selected', String(mode === 'lunar'));
    tabSolar.tabIndex = mode === 'solar' ? 0 : -1;
    tabLunar.tabIndex = mode === 'lunar' ? 0 : -1;
    panelSolar.hidden = mode !== 'solar';
    panelLunar.hidden = mode !== 'lunar';
    psYear.value = String(viewY);
    psMonth.value = String(viewM);
    if (mode === 'lunar') fillLunarSelects();

    // Month header
    const midYear = info(ymd(viewY, viewM, 15)).year;
    $('pm-title').textContent = `${MONTH_LONG[viewM - 1]} ${viewY}${isJulian(ymd(viewY, viewM, 1)) ? ' · Julian' : ''}`;
    $('pm-sub').textContent = `${monthSpan(viewY, viewM)} · ${midYear.ganZhi}${ANIMALS[midYear.animal].zh}年`;
    pmPrev.disabled = viewY * 12 + viewM <= MIN_DATE.year * 12 + MIN_DATE.month;
    pmNext.disabled = viewY * 12 + viewM >= MAX_DATE.year * 12 + MAX_DATE.month;

    // Grid
    const { lead, cells } = monthGrid(viewY, viewM);
    const now = today();
    grid.replaceChildren(
      ...Array.from({ length: lead }, () => h('span', { class: 'cal-blank', 'aria-hidden': 'true' })),
      ...cells.map((c) => {
        const wd = weekday(c.date);
        const cls = ['cal-day'];
        if (sameDay(c.date, pending)) cls.push('is-selected');
        if (sameDay(c.date, now)) cls.push('is-today');
        if (wd === 0 || wd === 6) cls.push('is-weekend');
        if (c.highlight) cls.push('is-marked');
        return h('button', {
          type: 'button', class: cls.join(' '), disabled: !c.enabled,
          'aria-pressed': String(sameDay(c.date, pending)),
          'aria-label': `${WEEKDAY_SHORT[wd]} ${c.day} ${MONTH_LONG[viewM - 1]} ${viewY}, 农历${c.lunarFull}`,
          onclick: () => setPending(c.date, false),
        }, h('span', { class: 'cal-num' }, String(c.day)), h('span', { class: 'cal-lunar', lang: 'zh' }, c.label));
      }),
    );

    // Summary
    const d = info(pending);
    $('pk-summary').textContent = `${WEEKDAY_SHORT[d.weekday]} ${pending.day} ${MONTH_SHORT[pending.month - 1]} ${pending.year}${d.julian ? ' (Julian)' : ''}`;
    $('pk-lunar').textContent = `${d.year.ganZhi}年 ${d.lunarMonthZh}${d.lunarDayZh} · ${ELEMENTS[d.year.element].zh}${ANIMALS[d.year.animal].zh}`;
  }

  function moveView(delta: number) {
    const total = viewY * 12 + (viewM - 1) + delta;
    viewY = Math.floor(total / 12);
    viewM = total - viewY * 12 + 1;
    render();
  }

  function setMode(m: Mode) {
    mode = m;
    render();
  }

  function open(from: HTMLElement | null) {
    opener = from;
    mode = 'solar';
    setPending(getDate());
    dialog.showModal();
    (grid.querySelector('.is-selected') as HTMLElement | null)?.focus();
  }

  function apply() {
    setDate(pending);
    dialog.close();
  }

  document.querySelectorAll<HTMLElement>('[data-open-picker]').forEach((b) => b.addEventListener('click', () => open(b)));
  dialog.addEventListener('close', () => opener?.focus());
  // Tap on the dimmed backdrop (the dialog box itself, outside the sheet) cancels.
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  $('picker-done').addEventListener('click', apply);
  $('picker-go').addEventListener('click', apply);
  $('ps-today').addEventListener('click', () => setPending(today()));
  tabSolar.addEventListener('click', () => setMode('solar'));
  tabLunar.addEventListener('click', () => setMode('lunar'));
  for (const t of [tabSolar, tabLunar]) {
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      setMode(mode === 'solar' ? 'lunar' : 'solar');
      (mode === 'solar' ? tabSolar : tabLunar).focus();
    });
  }
  pmPrev.addEventListener('click', () => moveView(-1));
  pmNext.addEventListener('click', () => moveView(1));
  psYear.addEventListener('change', () => {
    const y = typedYear(psYear);
    if (y !== null) {
      viewY = y;
      // Year 1 starts at 正月初一 in February: keep the view on a month that has selectable days.
      if (viewY * 12 + viewM < MIN_DATE.year * 12 + MIN_DATE.month) viewM = MIN_DATE.month;
    }
    render();
  });
  psMonth.addEventListener('change', () => { viewM = Number(psMonth.value); render(); });

  // Lunar selects: any change resolves to a real Gregorian date, so impossible dates cannot be picked.
  function fromLunarSelects(year: number, month: number, day: number) {
    const months = lunarMonths(year);
    const m = months.find((x) => x.month === month) ?? months.find((x) => x.month === Math.abs(month)) ?? months[0];
    setPending(fromLunar(year, m.month, Math.min(day, m.days)));
  }
  plYear.addEventListener('change', () => {
    const y = typedYear(plYear);
    if (y === null) render();
    else fromLunarSelects(y, Number(plMonth.value), Number(plDay.value));
  });
  plMonth.addEventListener('change', () => fromLunarSelects(Number(plYear.value), Number(plMonth.value), Number(plDay.value)));
  plDay.addEventListener('change', () => fromLunarSelects(Number(plYear.value), Number(plMonth.value), Number(plDay.value)));
}

const DAY_TENS = ['初', '十', '廿', '三'];
const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

/** 1 → 初一, 10 → 初十, 20 → 二十, 21 → 廿一, 30 → 三十. */
export function lunarDayName(n: number): string {
  if (n === 10) return '初十';
  if (n === 20) return '二十';
  if (n === 30) return '三十';
  return DAY_TENS[Math.floor(n / 10)] + DIGITS[n % 10];
}
