/** English names for the 24 solar terms. The library also returns a few internal aliases (e.g. DONG_ZHI). */
export const TERM_EN: Record<string, string> = {
  立春: 'Start of Spring', 雨水: 'Rain Water', 惊蛰: 'Awakening of Insects', 春分: 'Spring Equinox',
  清明: 'Clear and Bright', 谷雨: 'Grain Rain', 立夏: 'Start of Summer', 小满: 'Grain Buds',
  芒种: 'Grain in Ear', 夏至: 'Summer Solstice', 小暑: 'Minor Heat', 大暑: 'Major Heat',
  立秋: 'Start of Autumn', 处暑: 'End of Heat', 白露: 'White Dew', 秋分: 'Autumn Equinox',
  寒露: 'Cold Dew', 霜降: "Frost's Descent", 立冬: 'Start of Winter', 小雪: 'Minor Snow',
  大雪: 'Major Snow', 冬至: 'Winter Solstice', 小寒: 'Minor Cold', 大寒: 'Major Cold',
};

/** Library aliases for terms at the edges of its tables → the standard name. */
export const TERM_ALIAS: Record<string, string> = {
  DONG_ZHI: '冬至', XIAO_HAN: '小寒', DA_HAN: '大寒', LI_CHUN: '立春',
  YU_SHUI: '雨水', JING_ZHE: '惊蛰', DA_XUE: '大雪',
};

export const FESTIVAL_EN: Record<string, string> = {
  春节: 'Spring Festival', 元宵节: 'Lantern Festival', 龙头节: 'Dragon Head Raising',
  上巳节: 'Shangsi Festival', 寒食节: 'Cold Food Festival', 端午节: 'Dragon Boat Festival',
  七夕节: 'Qixi Festival', 中元节: 'Ghost Festival', 中秋节: 'Mid-Autumn Festival',
  重阳节: 'Double Ninth Festival', 腊八节: 'Laba Festival', 小年: 'Little New Year',
  除夕: "New Year's Eve",
};

export const LUNAR_MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

export const WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAY_ZH = ['日', '一', '二', '三', '四', '五', '六'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
