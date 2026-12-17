import { MAX_YEAR, MIN_YEAR, info, today, yearInfo } from '../calendar';
import { ELEMENTS, stemElement } from '../data/elements';
import { ANIMALS, animalOfYear } from '../data/zodiac';
import { $, h } from './dom';
import { cnyLabel, jumpToYear } from './yearsTable';

/** First year shown on the century page containing `year` (1–99 for the first page). */
function centuryStart(year: number): number {
  return Math.max(MIN_YEAR, Math.floor(year / 100) * 100);
}

/** 查生肖: pick an animal (and optionally an element) to list its years, one century at a time. */
export function mountSearch(initialAnimal: number, initialYear: number): void {
  const grid = $('animal-grid');
  const filter = $('element-filter');
  const results = $('results');
  const prev = $('results-prev') as HTMLButtonElement;
  const next = $('results-next') as HTMLButtonElement;
  const nowYear = info(today()).lunarYear;
  let animal = initialAnimal;
  let element = -1;
  let start = centuryStart(initialYear);

  prev.addEventListener('click', () => { start = centuryStart(start - 1); render(); });
  next.addEventListener('click', () => { start = centuryStart(start + 100); render(); });

  const tiles = ANIMALS.map((a, i) => h('button', {
    type: 'button', role: 'radio', class: 'animal-tile',
    onclick: () => { animal = i; render(); },
  }, h('span', { class: 'animal-tile-zh', lang: 'zh' }, a.zh), h('span', { class: 'animal-tile-en' }, a.en)));
  grid.replaceChildren(...tiles);

  const opts = [{ text: '全部 All', label: 'All elements', fg: '#9E1A1A' }, ...ELEMENTS.map((e) => ({ text: e.zh, label: e.en, fg: e.fg }))];
  const chips = opts.map((o, idx) => {
    const b = h('button', {
      type: 'button', role: 'radio', class: 'filter-chip', 'aria-label': o.label,
      style: `--fg:${o.fg}`,
      onclick: () => { element = idx - 1; render(); },
    }, o.text);
    return b;
  });
  filter.replaceChildren(...chips);

  // Arrow keys move between options inside each radio group.
  for (const [group, list, pick] of [
    [grid, tiles, (i: number) => { animal = i; }],
    [filter, chips, (i: number) => { element = i - 1; }],
  ] as const) {
    group.addEventListener('keydown', (e) => {
      const cur = list.indexOf(document.activeElement as HTMLButtonElement);
      if (cur < 0) return;
      const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!delta) return;
      e.preventDefault();
      const nextIdx = (cur + delta + list.length) % list.length;
      pick(nextIdx);
      render();
      list[nextIdx].focus();
    });
  }

  function render() {
    tiles.forEach((t, i) => {
      t.setAttribute('aria-checked', String(i === animal));
      t.tabIndex = i === animal ? 0 : -1;
    });
    chips.forEach((c, i) => {
      c.setAttribute('aria-checked', String(i - 1 === element));
      c.tabIndex = i - 1 === element ? 0 : -1;
    });

    const end = Math.min(MAX_YEAR, Math.floor(start / 100) * 100 + 99);
    const years = [];
    // Check the animal and element first: yearInfo() also looks up 春节, which is slower.
    for (let y = start; y <= end; y++) {
      if (animalOfYear(y) !== animal) continue;
      if (element >= 0 && stemElement((((y - 4) % 10) + 10) % 10) !== element) continue;
      years.push(yearInfo(y));
    }
    const nextYear = nowYear + ((animal - animalOfYear(nowYear) + 12) % 12 || 12);
    const nextMatch = element < 0 ? nextYear : (() => {
      let y = nextYear;
      while (yearInfo(y).element !== element) y += 12;
      return y;
    })();
    results.replaceChildren(...years.map((yi) => {
      const e = ELEMENTS[yi.element];
      const tag = yi.year === nowYear ? '今年 NOW' : yi.year === nextMatch ? '下次 NEXT' : '';
      return h('button', {
        type: 'button', class: `year-card${tag ? ' is-tagged' : ''}`,
        style: `background:${e.tint};color:${e.fg}`,
        'aria-label': `Go to ${yi.year} ${yi.ganZhi}, ${e.en} ${ANIMALS[yi.animal].en}${tag ? ', ' + tag : ''}`,
        onclick: () => jumpToYear(yi.year),
      },
      tag ? h('span', { class: 'tag' }, tag) : null,
      h('span', { class: 'year-card-num' }, String(yi.year)),
      h('span', { class: 'year-card-gz', lang: 'zh' }, `${yi.ganZhi} · ${e.zh}`),
      h('span', { class: 'year-card-cny' }, `from ${cnyLabel(yi.cny)}`));
    }));

    const a = ANIMALS[animal];
    const el = element >= 0 ? ELEMENTS[element] : null;
    $('results-title').textContent = `${el ? el.zh : ''}${a.zh} ${el ? el.en + ' ' : ''}${a.en}`;
    $('results-sub').textContent = years.length
      ? `${years.length} ${years.length === 1 ? 'year' : 'years'} · ${years[0].year} – ${years[years.length - 1].year}`
      : 'No years in this century';
    $('results-label').textContent = `${start} – ${end}`;
    prev.disabled = start <= MIN_YEAR;
    next.disabled = end >= MAX_YEAR;
  }

  render();
}
