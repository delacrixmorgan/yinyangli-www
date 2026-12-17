export interface Animal {
  zh: string;
  en: string;
  /** 地支 earthly branch. */
  branch: string;
  traitEn: string;
  traitZh: string;
}

/** Index 0 = Rat (子). Year index: (lunarYear - 4) mod 12. */
export const ANIMALS: readonly Animal[] = [
  { zh: '鼠', en: 'Rat', branch: '子', traitEn: 'Quick-witted, resourceful and charming — always spots the opportunity.', traitZh: '机敏灵活，足智多谋。' },
  { zh: '牛', en: 'Ox', branch: '丑', traitEn: 'Patient, dependable and strong — slow to start, impossible to stop.', traitZh: '勤恳踏实，稳重可靠。' },
  { zh: '虎', en: 'Tiger', branch: '寅', traitEn: 'Brave, confident and competitive — a natural leader.', traitZh: '勇敢自信，敢作敢为。' },
  { zh: '兔', en: 'Rabbit', branch: '卯', traitEn: 'Gentle, elegant and kind — calm on the outside, sharp inside.', traitZh: '温和优雅，心思细腻。' },
  { zh: '龙', en: 'Dragon', branch: '辰', traitEn: 'Ambitious, energetic and lucky — born to make a big entrance.', traitZh: '气宇轩昂，志向远大。' },
  { zh: '蛇', en: 'Snake', branch: '巳', traitEn: 'Wise, intuitive and composed — thinks three moves ahead.', traitZh: '睿智沉稳，直觉敏锐。' },
  { zh: '马', en: 'Horse', branch: '午', traitEn: 'Energetic, free-spirited and warm-hearted — happiest on the move.', traitZh: '热情奔放，自由不羁。' },
  { zh: '羊', en: 'Goat', branch: '未', traitEn: 'Creative, gentle and sympathetic — a quiet, artistic soul.', traitZh: '温柔善良，富有艺术气质。' },
  { zh: '猴', en: 'Monkey', branch: '申', traitEn: 'Clever, curious and playful — a problem-solver with a grin.', traitZh: '聪明伶俐，好奇活泼。' },
  { zh: '鸡', en: 'Rooster', branch: '酉', traitEn: 'Observant, hard-working and honest — up first, always prepared.', traitZh: '勤奋守时，坦率真诚。' },
  { zh: '狗', en: 'Dog', branch: '戌', traitEn: 'Loyal, fair and protective — the friend who always shows up.', traitZh: '忠诚正直，重情重义。' },
  { zh: '猪', en: 'Pig', branch: '亥', traitEn: 'Generous, easy-going and sincere — enjoys the good things in life.', traitZh: '宽厚大方，真诚乐观。' },
];

/** Index of the animal for a lunar year number. */
export function animalOfYear(lunarYear: number): number {
  return (((lunarYear - 4) % 12) + 12) % 12;
}

/** Best matches: the two 三合 (trine) partners and the 六合 (harmony) partner. */
export function compatible(animal: number): number[] {
  const trine = [(animal + 4) % 12, (animal + 8) % 12];
  const harmony = (13 - animal) % 12; // 子丑 寅亥 卯戌 辰酉 巳申 午未
  return [...trine, harmony].sort((a, b) => a - b);
}
