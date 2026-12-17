import type { DayInfo } from '../calendar';
import { ELEMENTS } from '../data/elements';
import { ANIMALS, compatible } from '../data/zodiac';
import { $, h } from './dom';

export function renderProfile(d: DayInfo): void {
  const a = ANIMALS[d.year.animal];
  const e = ELEMENTS[d.year.element];
  $('p-coin').textContent = a.zh;
  $('p-title').textContent = `${e.zh}${a.zh} ${e.en} ${a.en}`;
  $('p-sub').textContent = `${d.year.ganZhi} · ${d.year.yang ? '阳 YANG' : '阴 YIN'} · ${a.branch} ${pinyinBranch[d.year.animal]}`;
  $('p-trait').replaceChildren(`${a.traitEn} `, h('span', { lang: 'zh' }, a.traitZh));
  $('p-compat').replaceChildren(
    ...compatible(d.year.animal).map((i) => h('span', { class: 'compat-chip' }, `${ANIMALS[i].zh} ${ANIMALS[i].en}`)),
  );
}

const pinyinBranch = ['ZI', 'CHOU', 'YIN', 'MAO', 'CHEN', 'SI', 'WU', 'WEI', 'SHEN', 'YOU', 'XU', 'HAI'];
