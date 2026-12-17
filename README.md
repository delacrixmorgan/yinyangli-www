# 阴阳历 Yin-Yang Li

Convert dates between the Gregorian and Chinese lunar calendars, spin a zodiac wheel through the years, and look up every year of your animal. It is bilingual (中文 + English), works with touch, mouse or keyboard, and runs entirely in the browser.

**Range:** 12 Feb 1 CE (正月初一 of lunar year 1) to 31 Dec 9999. Dates before 15 Oct 1582 use the Julian calendar, as historical records do, so 4 Oct 1582 is followed by 15 Oct 1582.

<p align="center">
  <img src="docs/screenshots/desktop.png" alt="Yin-Yang Li on a wide screen: the red zodiac wheel on the left set to the Horse, and on the right the date 25 Sep 2026, 丙午年八月十五, with chips for the Mid-Autumn Festival, the Autumn Equinox, the day pillar and its element, then the Fire Horse profile card and the zodiac-years table." width="860">
</p>

## Contents

- [Features](#features)
- [How it works](#how-it-works)
- [Develop](#develop)
- [Project layout](#project-layout)

## Features

### The zodiac wheel

<img src="docs/screenshots/mobile.png" alt="The wheel on a phone: twelve red segments, each with an animal character and its earthly branch, the Horse segment gold under the pointer, FIRE HORSE in the hub, five element coins with Fire highlighted, and the ‹ Today › controls." width="300" align="right">

The wheel has twelve segments, one per animal, with its 地支 (earthly branch). The pointer at the top marks the animal of the selected date's zodiac year, which also appears in the hub.

- **Turn it like a dial.** It follows your finger round its centre. One segment is one zodiac year, and the date keeps its place in the year as the years change.
- **Flick to spin.** A fast release keeps the wheel turning and slows it gradually. When it stops, it settles on the date it reached.
- **Tap an animal** to jump to its nearest year, going the short way round.
- **Scroll** one year per mouse-wheel notch. On a trackpad, every 60 px of travel is one year.
- **‹ ›** step one year. **今天 Today** returns to today.
- **Keyboard** (the wheel is a focusable slider): ←/→ move a year, Shift+←/→ a day, PageUp/PageDown twelve years, and Home goes to today.
- **The scalloped rim** turns one notch per day, so day steps are visible even inside a year.
- The hub flashes when you cross into a new animal year. A ring pulses on festival days. Phones that support it give a small haptic tick on each step. With *reduce motion* switched on, all of this animation is off.

The five **element coins** (木 火 土 金 水) show the year's element in gold, with its yin/yang polarity (阴/阳).

<br clear="right">

### The selected date

Below the wheel, the date card shows:

- The Western date and weekday in English and Chinese. A **JULIAN** tag appears before 15 Oct 1582.
- The lunar date with the year's 干支, e.g. 丙午年 · 八月十五.
- Chips for the festival (中秋节 Mid-Autumn Festival), the current **solar term** and which day of it this is (秋分 Autumn Equinox · Day 3), the **day pillar** (壬寅日), and the day's **纳音** element and name (金 Metal · 金箔金).

The **profile card** gives the year's element and animal (火马 Fire Horse), its 干支, yin/yang and branch, a short personality line in English and Chinese, and the animals it is traditionally said to get on best with.

### Date picker: 公历 and 农历

<p align="center">
  <img src="docs/screenshots/picker-solar.png" alt="The date picker in Gregorian mode: a typed year of 2025, July selected, and a month grid with lunar days under each date; the solar terms 小暑 and 大暑 and the leap-month start 闰六月 are in red." width="300">
  &nbsp;&nbsp;
  <img src="docs/screenshots/picker-lunar.png" alt="The same picker in lunar mode: year 2025, month 闰六月 (leap sixth month), day 初六, with the summary Wed 30 Jul 2025, 乙巳年 闰六月初六 · 木蛇." width="300">
</p>

- **公历 Gregorian:** type any year from 1 to 9999 and choose a month.
- **农历 Lunar:** type the lunar year, then choose the month and day. Leap months (闰X月) are listed only in years that have one, and each month lists only its own 29 or 30 days, so you cannot pick a lunar date that does not exist.
- The month grid starts on Sunday. Under each date is its lunar day. Solar terms, festivals and the first day of each lunar month (shown as the month's name) are in red.
- The summary bar shows the choice in both calendars. **前往 Go** or **Done** applies it, and Esc or a tap outside the sheet cancels.

### 生肖年表 Zodiac years

<img src="docs/screenshots/years.png" alt="The zodiac-years table for 2020 to 2031: each row has the year, its 干支, the animal, its element as a coloured chip and the date 春节 fell. 2026 丙午 Horse is marked 今年 NOW." width="360" align="right">

A table of one full 12-year cycle, Rat to Pig, with the year's 干支, animal, element and the Western date of 春节 (Chinese New Year). Page backwards or forwards through the cycles with ‹ ›.

- The current year is marked **今年 NOW**, and the selected date's year is highlighted.
- Tap a year to jump to its 春节.
- The note under the table is a reminder that if you were born in January or February before 春节, your animal is the previous year's.

<br clear="right">

### 查生肖 Find every year of an animal

<img src="docs/screenshots/search.png" alt="The animal search with the Horse selected and the Fire filter on: the 2000–2099 page lists 2026 丙午 (今年 NOW, from 17 Feb) and 2086 丙午 (下次 NEXT, from 14 Feb)." width="360" align="right">

Pick one of the 12 animals and, optionally, one of the five elements. The results list every matching year one century at a time, with its 干支 and the date its zodiac year starts. Tags mark **今年 NOW** and the next one to come (**下次 NEXT**). Tap a card to jump to that year.

Each combination of animal and element comes round once every 60 years, so the Fire Horse returns in 2026, 2086, 2146 and so on.

<br clear="right">

### Share

The selected date lives in the URL hash (for example `#2026-09-25`), so a link opens on the same date. The share button uses your device's share sheet where there is one, and otherwise copies the link. You can also type a date into the address bar. Back and forward work, and an invalid hash falls back to today.

### Install and offline

Yin-Yang Li is a Progressive Web App. In Chrome, Edge or Android you can install it from the address bar or the browser menu. On iPhone or iPad, use Share → Add to Home Screen. It then opens in its own window with the red status bar.

Once you have visited the site, it works offline. A service worker keeps the page, script, styles and icons, and saves the Google Fonts as they load. After a new deploy, the update is downloaded in the background and shows on the next visit.

### Layout and accessibility

- Mobile first. From 960 px wide, the page has two columns, with the red wheel panel fixed on the left as the rest scrolls.
- The wheel, tabs and filters work by keyboard, and screen readers announce the wheel's full date.
- Touch targets are at least 44 px, and the text colours are chosen for WCAG AA contrast (4.5:1).
- There are no accounts or cookies. Page views are counted with [GoatCounter](https://www.goatcounter.com), which sets no cookies and collects no personal data; presses of the share button are counted as a `share` event. The only other third-party request is for the web fonts, which come from Google Fonts.

## How it works

### Two Western calendars on one timeline

JavaScript's `Date` uses the Gregorian calendar for every year, even before it existed (a *proleptic* Gregorian calendar). Historical dates before 1582 are written in the Julian calendar, so the app does not use `Date` for its calendar arithmetic.

Instead, every date is stored as a **Julian Day Number** (JDN), a continuous count of days. Dates convert to and from a JDN with the Julian formula before 15 Oct 1582 and the Gregorian formula from then on. This gives:

- 4 Oct 1582 (Thursday) followed by 15 Oct 1582 (Friday), with the weekdays unbroken.
- A leap day every fourth year in the Julian period, including 1500, which the Gregorian rule would skip.
- Simple day arithmetic: moving a day is JDN ± 1, and the weekday is `(JDN + 1) mod 7`.

Dates are built from year, month and day. ISO strings are never parsed, so there are no time-zone off-by-one errors.

### The lunar calendar

The Chinese calendar is *lunisolar*. A month starts on the day of the new moon (朔), and a year normally has 12 months. When a year has 13, the leap month is the one that contains no major solar term (中气). New Year's Day (正月初一) usually falls on the second new moon after the winter solstice, between 21 January and 20 February.

The app does not use hand-written lunar tables. New moons, solar terms, leap months and festivals come from [lunar-javascript](https://github.com/6tail/lunar-javascript), which uses the 寿星天文历 (Shouxing) algorithms:

- **Modern and future dates:** the true new moons and solar terms are computed from astronomical series.
- **Historical dates:** fitted mean-cycle tables and correction data reproduce the lunar months of the calendars actually used at the time.

The app wraps the library in [src/calendar.ts](src/calendar.ts) and adds:

- **Solar term day count:** the number of days since the most recent of the 24 节气 began, with the term's first day as Day 1.
- **Month grid labels:** each cell shows the solar term if one starts that day. Otherwise it shows a festival, then the month's name on 初一, then the lunar day.
- **Year fraction:** the share of the lunar year that has passed, from 0 at 正月初一 to just under 1 on 除夕. It drives the wheel's angle.

### The zodiac year starts at 春节

In this app, an animal's year runs from one Chinese New Year to the next, the most common popular convention. Someone born on 10 Feb 2026 is a Snake (乙巳), and someone born on 17 Feb 2026 is a Horse (丙午). Some traditions, including 八字 (BaZi) astrology, start the year at 立春 (the Start of Spring, around 4 February) instead. This app does not.

### 干支, element and yin/yang

Years follow the 60-year **sexagenary cycle** (干支): the 10 heavenly stems (天干) paired with the 12 earthly branches (地支). The year 4 CE was 甲子, the first pair in the cycle, so for a lunar year *y*:

| Value | Formula | Example: 2026 |
|---|---|---|
| Stem 天干 | `(y − 4) mod 10` → 甲乙丙丁戊己庚辛壬癸 | 2 → 丙 |
| Branch 地支 and animal | `(y − 4) mod 12` → 子鼠 丑牛 寅虎 卯兔 辰龙 巳蛇 午马 未羊 申猴 酉鸡 戌狗 亥猪 | 6 → 午 Horse |
| Element 五行 | from the stem, in pairs: 甲乙 Wood, 丙丁 Fire, 戊己 Earth, 庚辛 Metal, 壬癸 Water | Fire |
| Polarity 阴阳 | even stems are yang 阳, odd stems are yin 阴 | 阳 Yang |

The year's element therefore comes from its **stem**, which is why each element covers two years in a row (2026 and 2027 are both Fire). The tests check this formula against the library for every year from 1901 to 2099.

The **day pillar** (日柱, e.g. 壬寅日) and the day's **纳音** ("received sound", e.g. 金箔金 Gold Foil Metal) come from the library. 纳音 assigns one of 30 named elements to each pair of consecutive 干支. The app colours the chip by the last character of the name (金 Metal).

### Compatible animals

The "best with" list combines two traditional pairings:

- **三合 (trines):** the three animals four years apart: animal *a*, *a* + 4 and *a* + 8 (mod 12). For example 寅午戌 Tiger, Horse and Dog.
- **六合 (harmony pairs):** 子丑, 寅亥, 卯戌, 辰酉, 巳申 and 午未, which is `(13 − a) mod 12`.

The personality lines are traditional folk associations, included for fun.

### Wheel geometry

The wheel's rotation is one continuous angle:

```
angle = 30° × (lunar year − 1900 + fraction of the lunar year passed)
```

1900 was a Rat year, so the Rat segment sits under the pointer at 正月初一 of every Rat year. The wheel then creeps clockwise through the year and reaches the next animal exactly at 春节. Because the angle only increases with the date, the wheel never jumps backwards. Jumps of more than one full turn snap into place instead of spinning.

When you drag, the app measures the pointer's angle around the wheel's centre, so the wheel turns under your finger like a real dial. Each segment boundary that passes the pointer moves the date by a year.

Stepping by a year keeps the Western date, with one correction near 春节, which moves by up to a month from year to year. 5 Feb 2027 is still a Horse day (春节 is on 6 Feb), but 5 Feb 2028 is already a Monkey day (春节 is on 26 Jan), so a plain one-year step would skip the Goat. In that case the app stops on the nearest day of the right zodiac year instead: 25 Jan 2028, the Goat year's 除夕. So one step always moves exactly one animal.

### Tests

`npm test` runs the [vitest suite](tests/calendar.test.ts), which checks:

- Lunar dates, 干支, 纳音 and solar term days against known reference dates.
- The zodiac changing at 春节 rather than on 1 January.
- Leap months listed correctly and converting back and forth (e.g. 2023 闰二月).
- 春节 dates.
- The 60-year cycle against the library for every year from 1901 to 2099.
- The Julian–Gregorian switch, Julian leap years and historical weekdays.
- Both ends of the supported range and URL hash parsing.
- `addYears` never skipping or repeating an animal near 春节.

## Develop

Uses Node.js (CI runs version 22).

```sh
npm install
npm run dev       # local dev server
npm test          # vitest
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/
```

The service worker is only built for production, so test installing and offline mode with `npm run build && npm run preview`. To pick up changes there, reload twice, or tick *Update on reload* in the browser's DevTools.

## Project layout

```
index.html                 page markup, meta tags and the GoatCounter script
public/                    favicon, app icons, web app manifest and the social preview image
vite.config.ts             build settings; adds canonical URL, JSON-LD, robots.txt, sitemap.xml and sw.js
src/main.ts                wires the date state to every view
src/state.ts               the selected date: one source of truth, synced with the URL hash
src/calendar.ts            Julian/Gregorian dates by JDN, lunar conversions (wraps lunar-javascript)
src/data/                  animals, elements, solar term and festival names
src/ui/wheel.ts            the SVG wheel: drawing, drag, flick, scroll, keyboard
src/ui/                    hero, date card, profile, years table, search, picker, share
src/sw.js                  service worker for offline use (the build adds its file list)
src/styles.css             palette, layout and components
tests/calendar.test.ts     vitest suite
docs/screenshots/          images used in this README
```

There is no framework, only Vite and plain TypeScript. Every input calls `setDate()`, and every view re-renders from the same `DayInfo`.
