import { info } from '../calendar';
import { ANIMALS } from '../data/zodiac';
import { ELEMENTS } from '../data/elements';
import { getDate } from '../state';
import { $ } from './dom';

declare global {
  interface Window {
    goatcounter?: { count(vars: { path: string; title?: string; event?: boolean }): void };
  }
}

let toastTimer = 0;

export function toast(msg: string): void {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('is-on'), 2200);
}

async function share() {
  const d = info(getDate());
  const a = ANIMALS[d.year.animal];
  const e = ELEMENTS[d.year.element];
  const url = location.href;
  window.goatcounter?.count({ path: 'share', title: 'Share this date', event: true });
  const text = `${d.key} · ${d.year.ganZhi}年${d.lunarMonthZh}${d.lunarDayZh} · ${e.zh}${a.zh} ${e.en} ${a.en}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: '阴阳历 Yin-Yang Li', text, url });
      return;
    } catch (err) {
      if ((err as DOMException).name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('链接已复制 · Link copied');
  } catch {
    toast(url);
  }
}

export function mountShare(): void {
  document.querySelectorAll('[data-share]').forEach((b) => b.addEventListener('click', share));
}
