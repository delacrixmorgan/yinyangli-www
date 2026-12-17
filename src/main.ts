import './styles.css';
import { info, type DayInfo } from './calendar';
import { getDate, subscribe, watchHash } from './state';
import { $ } from './ui/dom';
import { mountWheel } from './ui/wheel';
import { mountHero } from './ui/hero';
import { renderDateCard } from './ui/dateCard';
import { renderProfile } from './ui/profile';
import { mountYearsTable } from './ui/yearsTable';
import { mountSearch } from './ui/search';
import { mountPicker } from './ui/picker';
import { mountShare } from './ui/share';

const renderWheel = mountWheel($('wheel'));
const renderHero = mountHero();
const renderYears = mountYearsTable();

// Keep the descriptive title from index.html until a date is in the URL, so
// search engines (which run the script) index it rather than today's date.
const baseTitle = document.title;

function renderAll(d: DayInfo, prev: DayInfo | null) {
  renderWheel(d, prev);
  renderHero(d);
  renderDateCard(d);
  renderProfile(d);
  renderYears(d);
  document.title = location.hash
    ? `${d.key} · ${d.year.ganZhi}年${d.lunarMonthZh}${d.lunarDayZh} · 阴阳历 Yin-Yang Li`
    : baseTitle;
}

const first = info(getDate());
renderAll(first, null);
mountSearch(first.year.animal, first.lunarYear);
mountPicker();
mountShare();
watchHash();

let last = first;
subscribe((date) => {
  const d = info(date);
  renderAll(d, last);
  last = d;
});

// Offline support and installing as an app. The worker is only built for
// production; relative to the page, so it works under any base path.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
