import { MAX_YEAR, MIN_YEAR, info, today, yearInfo, type CDate, type DayInfo } from '../calendar';
import { ELEMENTS } from '../data/elements';
import { ANIMALS } from '../data/zodiac';
import { MONTH_SHORT } from '../data/terms';
import { setDate } from '../state';
import { $, h, scrollToTop } from './dom';

/** First year (a Rat year) of the 12-year cycle containing `year`. */
export function cycleStart(year: number): number {
  return year - (((year - 4) % 12) + 12) % 12;
}

export function cnyLabel(date: CDate): string {
  return `${date.day} ${MONTH_SHORT[date.month - 1]}`;
}

export function jumpToYear(year: number): void {
  setDate(yearInfo(year).cny);
  scrollToTop();
}

export function mountYearsTable(): (d: DayInfo) => void {
  const body = $('years-body');
  const label = $('years-label');
  const prev = $('years-prev') as HTMLButtonElement;
  const next = $('years-next') as HTMLButtonElement;
  const nowYear = info(today()).lunarYear;
  let start = 0;
  let selectedYear = 0;

  function render() {
    const rows: HTMLElement[] = [];
    for (let y = Math.max(start, MIN_YEAR); y <= Math.min(start + 11, MAX_YEAR); y++) {
      const yi = yearInfo(y);
      const a = ANIMALS[yi.animal];
      const e = ELEMENTS[yi.element];
      const isNow = y === nowYear;
      rows.push(h('tr', { class: y === selectedYear ? 'is-selected' : null },
        h('th', { scope: 'row' },
          h('button', { type: 'button', class: 'year-btn', 'aria-label': `Go to ${y} ${yi.ganZhi}, ${e.en} ${a.en}`, onclick: () => jumpToYear(y) },
            h('span', { class: 'year-num' }, String(y)),
            isNow ? h('span', { class: 'tag' }, '今年 NOW') : null)),
        h('td', {}, h('span', { class: 'gz', lang: 'zh' }, yi.ganZhi)),
        h('td', {}, h('span', { class: 'animal-cell' }, h('span', { class: 'mini-coin', lang: 'zh' }, a.zh), a.en)),
        h('td', {}, h('span', { class: 'el-chip', style: `background:${e.tint};color:${e.fg}` }, `${e.zh} ${e.en}`)),
        h('td', {}, h('span', { class: 'cny' }, cnyLabel(yi.cny))),
      ));
    }
    body.replaceChildren(...rows);
    label.textContent = `${Math.max(start, MIN_YEAR)} – ${Math.min(start + 11, MAX_YEAR)}`;
    prev.disabled = start <= MIN_YEAR;
    next.disabled = start + 12 > MAX_YEAR;
  }

  prev.addEventListener('click', () => { start -= 12; render(); });
  next.addEventListener('click', () => { start += 12; render(); });

  return (d) => {
    // Follow the selected date's cycle whenever its zodiac year changes.
    if (d.lunarYear !== selectedYear) {
      selectedYear = d.lunarYear;
      start = cycleStart(selectedYear);
      render();
    }
  };
}
