import type { DayInfo } from '../calendar';
import { ELEMENTS } from '../data/elements';
import { MONTH_SHORT, WEEKDAY_EN, WEEKDAY_ZH } from '../data/terms';
import { $, h } from './dom';

export function renderDateCard(d: DayInfo): void {
  const dt = d.date;
  $('d-day').textContent = String(dt.day);
  $('d-month').textContent = `${MONTH_SHORT[dt.month - 1].toUpperCase()} ${dt.year}${d.julian ? ' · JULIAN' : ''}`;
  $('d-weekday').replaceChildren(`${WEEKDAY_EN[d.weekday].toUpperCase()} · `, h('span', { lang: 'zh' }, `星期${WEEKDAY_ZH[d.weekday]}`));
  $('d-lunar').textContent = `${d.year.ganZhi}年 · ${d.lunarMonthZh}${d.lunarDayZh}`;

  const ny = ELEMENTS[d.naYinElement] ?? null;
  $('d-chips').replaceChildren(
    ...d.festivals.map((f) => h('span', { class: 'chip chip-gold' }, `${f.zh}${f.en ? ' ' + f.en : ''}`)),
    h('span', { class: 'chip chip-red' }, h('span', { lang: 'zh' }, d.term.zh), ` ${d.term.en} · Day ${d.term.day}`),
    h('span', { class: 'chip chip-pink', lang: 'zh' }, `${d.dayGanZhi}日`),
    ny
      ? h('span', { class: 'chip', style: `background:${ny.tint};color:${ny.fg};font-weight:600` }, `${ny.zh} ${ny.en} · `, h('span', { lang: 'zh' }, d.naYin))
      : h('span', { class: 'chip chip-pink', lang: 'zh' }, d.naYin),
  );
}
