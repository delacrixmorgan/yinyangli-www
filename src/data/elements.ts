export interface Element {
  zh: string;
  en: string;
  /** Text colour, readable on cream and on its own tint. */
  fg: string;
  /** Light tint used for chips and cards. */
  tint: string;
}

/** Order: 木 火 土 金 水 (the generating cycle). */
export const ELEMENTS: readonly Element[] = [
  { zh: '木', en: 'Wood', fg: '#1F5E33', tint: '#E6F1E8' },
  { zh: '火', en: 'Fire', fg: '#9E1A1A', tint: '#FBE3DD' },
  { zh: '土', en: 'Earth', fg: '#7A4F0E', tint: '#F6EBD6' },
  { zh: '金', en: 'Metal', fg: '#5E5132', tint: '#EFEBE1' },
  { zh: '水', en: 'Water', fg: '#2A5CA3', tint: '#E3E9F3' },
];

export const STEMS = '甲乙丙丁戊己庚辛壬癸';
export const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';

/** Element index of a heavenly stem index (甲乙 木, 丙丁 火, 戊己 土, 庚辛 金, 壬癸 水). */
export function stemElement(stem: number): number {
  return Math.floor(stem / 2);
}

/** Even stems are yang (阳), odd stems are yin (阴). */
export function stemIsYang(stem: number): boolean {
  return stem % 2 === 0;
}

/** Element index from a single element character, e.g. the last char of a 纳音 like 天河水. */
export function elementFromChar(ch: string): number {
  return ELEMENTS.findIndex((e) => e.zh === ch);
}
