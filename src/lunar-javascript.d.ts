// Minimal typings for the parts of lunar-javascript (6tail) this app uses.
declare module 'lunar-javascript' {
  export class Solar {
    static fromYmd(year: number, month: number, day: number): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getLunar(): Lunar;
    toYmd(): string;
  }

  export class JieQi {
    getName(): string;
    getSolar(): Solar;
  }

  export class Lunar {
    static fromYmd(year: number, month: number, day: number): Lunar;
    /** Lunar year number, switching at 正月初一. */
    getYear(): number;
    /** Negative for a leap month. */
    getMonth(): number;
    getDay(): number;
    getSolar(): Solar;
    getYearInGanZhi(): string;
    getDayInGanZhi(): string;
    getDayNaYin(): string;
    getDayInChinese(): string;
    /** Name of the 节气 that falls on this day, or ''. */
    getJieQi(): string;
    getPrevJieQi(wholeDay?: boolean): JieQi;
    getFestivals(): string[];
  }

  export class LunarMonth {
    /** Negative for a leap month. */
    getMonth(): number;
    getDayCount(): number;
  }

  export class LunarYear {
    static fromYear(year: number): LunarYear;
    getMonthsInYear(): LunarMonth[];
    getLeapMonth(): number;
  }
}
