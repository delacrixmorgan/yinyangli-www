import { clampDate, parseKey, sameDay, toKey, today, type CDate } from './calendar';

type Listener = (date: CDate, prev: CDate) => void;

let current = readHash() ?? today();
const listeners = new Set<Listener>();

function readHash(): CDate | null {
  if (typeof location === 'undefined') return null;
  return parseKey(decodeURIComponent(location.hash.replace(/^#/, '')));
}

export function getDate(): CDate {
  return current;
}

export function setDate(next: CDate): void {
  const d = clampDate(next);
  if (sameDay(d, current)) return;
  const prev = current;
  current = d;
  const hash = '#' + toKey(d);
  if (location.hash !== hash) history.replaceState(null, '', hash);
  listeners.forEach((fn) => fn(current, prev));
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Follow manual hash edits and back/forward; bad values fall back to today. */
export function watchHash(): void {
  window.addEventListener('hashchange', () => setDate(readHash() ?? today()));
}
