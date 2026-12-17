import { MAX_YEAR, MIN_YEAR, addYears, sameDay, today, type DayInfo } from '../calendar';
import { ANIMALS } from '../data/zodiac';
import { getDate, setDate } from '../state';
import { $ } from './dom';

/** Element coins, the ‹ Today › controls (‹ › step a year) and the tagline. */
export function mountHero(): (d: DayInfo) => void {
  const prev = $('prev-year') as HTMLButtonElement;
  const next = $('next-year') as HTMLButtonElement;
  const todayBtn = $('go-today') as HTMLButtonElement;
  const coins = Array.from(document.querySelectorAll<HTMLElement>('.coin'));

  prev.addEventListener('click', () => setDate(addYears(getDate(), -1)));
  next.addEventListener('click', () => setDate(addYears(getDate(), 1)));
  todayBtn.addEventListener('click', () => setDate(today()));

  return (d) => {
    prev.disabled = d.lunarYear <= MIN_YEAR;
    next.disabled = d.lunarYear >= MAX_YEAR;
    todayBtn.setAttribute('aria-pressed', String(sameDay(d.date, today())));
    coins.forEach((c) => {
      const on = Number(c.dataset.element) === d.year.element;
      c.classList.toggle('is-current', on);
      const label = c.querySelector('.coin-label')!;
      const base = label.textContent!.split(' ·')[0];
      label.textContent = on ? `${base} · ${d.year.yang ? '阳' : '阴'}` : base;
    });
    $('tagline-year').textContent = `${d.year.ganZhi}${ANIMALS[d.year.animal].zh}年`;
  };
}
