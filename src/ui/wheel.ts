import {
  MAX_DATE, MIN_DATE, addDays, addYears, dayNumber, info, today, wheelAngle, type CDate, type DayInfo,
} from '../calendar';
import { ANIMALS } from '../data/zodiac';
import { BRANCHES, ELEMENTS } from '../data/elements';
import { WEEKDAY_EN, MONTH_LONG } from '../data/terms';
import { getDate, setDate } from '../state';
import { reducedMotion, s } from './dom';

const CX = 195;
const CY = 214;
const SERIF = "'Noto Serif SC', serif";
const SANS = "Inter, 'Noto Sans SC', sans-serif";
/** One scallop on the rim per day: 40 scallops, 9° apart. */
const RIM_STEP = 9;
/** Trackpad scroll distance per zodiac year. */
const WHEEL_STEP = 60;

function pt(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
}

function f(n: number): string {
  return n.toFixed(1);
}

function segmentPath(r1: number, r2: number, d1: number, d2: number): string {
  const [x1, y1] = pt(r2, d1);
  const [x2, y2] = pt(r2, d2);
  const [x3, y3] = pt(r1, d2);
  const [x4, y4] = pt(r1, d1);
  return `M${f(x1)} ${f(y1)}A${r2} ${r2} 0 0 1 ${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}A${r1} ${r1} 0 0 0 ${f(x4)} ${f(y4)}Z`;
}

function radialText(r: number, deg: number, text: string, cls: string): SVGElement {
  const [x, y] = pt(r, deg);
  return s('text', { class: cls, transform: `translate(${f(x)} ${f(y)}) rotate(${deg})` }, text);
}

function sparkle(x: number, y: number, r: number): SVGElement {
  return s('path', {
    class: 'sparkle',
    d: `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`,
  });
}

function fullDate(d: DayInfo): string {
  const dt = d.date;
  const a = ANIMALS[d.year.animal];
  const e = ELEMENTS[d.year.element];
  return `${WEEKDAY_EN[d.weekday]} ${dt.day} ${MONTH_LONG[dt.month - 1]} ${dt.year}${d.julian ? ' (Julian)' : ''}, ` +
    `${d.year.ganZhi}年${d.lunarMonthZh}${d.lunarDayZh}, ${e.en} ${a.en}`;
}

export function mountWheel(host: HTMLElement): (d: DayInfo, prev: DayInfo | null) => void {
  const svg = s('svg', {
    viewBox: '0 0 390 412',
    class: 'wheel',
    role: 'slider',
    tabindex: 0,
    'aria-label': 'Zodiac wheel · 生肖转盘. Arrow keys change the year, Shift+arrows the day, Page Up/Down twelve years.',
    'aria-valuemin': dayNumber(MIN_DATE),
    'aria-valuemax': dayNumber(MAX_DATE),
  }) as SVGSVGElement;

  for (const [x, y, r] of [[28, 40, 9], [360, 56, 7], [22, 360, 7], [366, 380, 10]]) svg.append(sparkle(x, y, r));

  // Rim: gold scallops that turn one notch per day.
  const rim = s('g', { class: 'wheel-rim' });
  for (let k = 0; k < 360 / RIM_STEP; k++) {
    const [x, y] = pt(182, k * RIM_STEP);
    rim.append(s('circle', { cx: f(x), cy: f(y), r: 9, class: 'rim-scallop' }));
  }
  svg.append(rim);
  svg.append(s('circle', { cx: CX, cy: CY, r: 181, class: 'rim-disc' }));
  svg.append(s('circle', { cx: CX, cy: CY, r: 176, class: 'wheel-base' }));

  // Animal segments: segment i is centred at 30i + 15°, clockwise from the top.
  const rot = s('g', { class: 'wheel-rot' });
  const segs: SVGElement[] = [];
  ANIMALS.forEach((a, i) => {
    const g = s('g', { class: `seg ${i % 2 ? 'seg-odd' : 'seg-even'}` });
    g.append(s('path', { d: segmentPath(62, 170, 30 * i, 30 * i + 30), class: 'seg-fill' }));
    g.append(radialText(124, 30 * i + 15, a.zh, 'seg-animal'));
    g.append(radialText(157, 30 * i + 15, BRANCHES[i], 'seg-branch'));
    rot.append(g);
    segs.push(g);
  });
  svg.append(rot);

  const ring = s('circle', { cx: CX, cy: CY, r: 67, class: 'festival-ring' });
  svg.append(ring);
  const hub = s('g', { class: 'hub' });
  hub.append(s('circle', { cx: CX, cy: CY, r: 60, class: 'hub-disc' }));
  hub.append(s('circle', { cx: CX, cy: CY, r: 53, class: 'hub-line' }));
  const hubAnimal = s('text', { x: CX, y: CY - 7, class: 'hub-animal', 'font-family': SERIF });
  const hubLabel = s('text', { x: CX, y: CY + 29, class: 'hub-label', 'font-family': SANS });
  hub.append(hubAnimal, hubLabel);
  svg.append(hub);
  svg.append(s('path', { d: `M${CX - 14} 2 L${CX + 14} 2 L${CX} 26 Z`, class: 'pointer' }));
  host.append(svg);

  /* ---------- rendering ---------- */

  let shownAngle: number | null = null;
  let shownDay: number | null = null;
  /** A day number, a multiple of the rim's 40 notches, near the shown date: keeps rim angles small. */
  let rimAnchor = 0;
  let burstTimer = 0;
  /** True while a finger or a flick is turning the wheel: input owns its rotation, not the date. */
  let spinning = false;

  function setTransform(el: SVGElement, deg: number, animate: boolean) {
    el.classList.toggle('no-anim', !animate);
    el.style.transform = `rotate(${-deg}deg)`;
  }

  function render(d: DayInfo, prev: DayInfo | null) {
    const angle = wheelAngle(d);
    const day = dayNumber(d.date);
    const notches = 360 / RIM_STEP;
    const motion = !reducedMotion();
    // Big jumps (more than one turn, or more than 10 days on the rim) snap instead of spinning.
    const rimNear = shownDay !== null && Math.abs(day - shownDay) <= 10;
    if (!rimNear) rimAnchor = day - (day % notches);
    if (!spinning) {
      setTransform(rot, angle, motion && shownAngle !== null && Math.abs(angle - shownAngle) <= 360);
      shownAngle = angle;
    }
    setTransform(rim, (day - rimAnchor) * RIM_STEP, motion && rimNear && !spinning);
    shownDay = day;

    segs.forEach((g, i) => g.classList.toggle('is-current', i === d.year.animal));
    const a = ANIMALS[d.year.animal];
    const e = ELEMENTS[d.year.element];
    hubAnimal.textContent = a.zh;
    hubLabel.textContent = `${e.en} ${a.en}`.toUpperCase();
    ring.classList.toggle('is-on', d.festivals.length > 0);

    if (prev && prev.year.animal !== d.year.animal && !reducedMotion()) {
      hub.classList.remove('burst');
      void hub.getBoundingClientRect(); // restart the animation
      hub.classList.add('burst');
      clearTimeout(burstTimer);
      burstTimer = window.setTimeout(() => hub.classList.remove('burst'), 900);
    }

    svg.setAttribute('aria-valuenow', String(dayNumber(d.date)));
    svg.setAttribute('aria-valuetext', fullDate(d));
  }

  /* ---------- input ----------
   * The wheel is a knob: it turns with the finger around its centre. One segment (30°) is one
   * zodiac year, so the date moves a year each time a segment boundary passes the pointer, keeping
   * its day of the year. On release (or when a flick dies down) the wheel settles on the date.
   */

  const MIN_ANGLE = wheelAngle(info(MIN_DATE));
  const MAX_ANGLE = wheelAngle(info(MAX_DATE));

  /** Pointer position relative to the wheel's centre, in SVG units, and its angle clockwise from 12 o'clock. */
  function polar(e: PointerEvent | MouseEvent): { r: number; deg: number } {
    const box = svg.getBoundingClientRect();
    const k = 390 / box.width;
    const x = (e.clientX - box.left) * k - CX;
    const y = (e.clientY - box.top) * k - CY;
    return { r: Math.hypot(x, y), deg: (Math.atan2(x, -y) * 180) / Math.PI };
  }

  let momentum = 0;
  let base = getDate();
  let baseYear = 0;
  /** Wheel angle under the pointer while spinning. */
  let spinAngle = 0;

  function beginSpin() {
    cancelAnimationFrame(momentum);
    momentum = 0;
    spinning = true;
    base = getDate();
    const d = info(base);
    baseYear = d.lunarYear;
    spinAngle = shownAngle ?? wheelAngle(d);
  }

  /** Turns the wheel to `angle` and moves the date to the year now under the pointer. */
  function spinTo(angle: number) {
    spinAngle = Math.min(MAX_ANGLE, Math.max(MIN_ANGLE, angle));
    setTransform(rot, spinAngle, false);
    shownAngle = spinAngle;
    const years = 1900 + Math.floor(spinAngle / 30) - baseYear;
    const before = getDate();
    setDate(addYears(base, years));
    if (getDate().jdn !== before.jdn) navigator.vibrate?.(5);
  }

  /** Ends a spin: the wheel eases from where it stopped onto the date's own angle. */
  function settle() {
    cancelAnimationFrame(momentum);
    momentum = 0;
    if (!spinning) return;
    spinning = false;
    const angle = wheelAngle(info(getDate()));
    setTransform(rot, angle, !reducedMotion());
    shownAngle = angle;
  }

  let dragId: number | null = null;
  let lastDeg = 0;
  let lastT = 0;
  let downT = 0;
  let moved = 0;
  let velocity = 0; // degrees of wheel angle per ms

  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const p = polar(e);
    if (p.r > 190) return; // the corners are not the wheel
    beginSpin();
    dragId = e.pointerId;
    svg.setPointerCapture(e.pointerId);
    lastDeg = p.deg;
    lastT = downT = e.timeStamp;
    moved = 0;
    velocity = 0;
    svg.classList.add('dragging');
  });

  svg.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dragId) return;
    const p = polar(e);
    // Near the hub the angle swings wildly for tiny moves: ignore it there.
    if (p.r < 20) return;
    let delta = p.deg - lastDeg;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastDeg = p.deg;
    moved += Math.abs(delta) * (p.r / 57.3);
    const dt = Math.max(1, e.timeStamp - lastT);
    lastT = e.timeStamp;
    // Clockwise finger = clockwise wheel = earlier animals come to the pointer.
    velocity = 0.7 * (-delta / dt) + 0.3 * velocity;
    spinTo(spinAngle - delta);
  });

  /** A tap on a segment turns the wheel the short way round to that animal. */
  function tapSegment(e: PointerEvent) {
    const p = polar(e);
    if (p.r < 62 || p.r > 176) return;
    const wheelDeg = ((((shownAngle ?? 0) + p.deg) % 360) + 360) % 360;
    const animal = Math.floor(wheelDeg / 30);
    const current = info(getDate()).year.animal;
    let n = (((animal - current) % 12) + 12) % 12;
    if (n > 6) n -= 12;
    if (n) setDate(addYears(getDate(), n));
  }

  function endDrag(e: PointerEvent) {
    if (e.pointerId !== dragId) return;
    dragId = null;
    svg.classList.remove('dragging');
    if (e.type === 'pointerup' && moved < 6 && e.timeStamp - downT < 500) {
      settle();
      tapSegment(e);
      return;
    }
    // A pause before release kills the flick.
    if (e.timeStamp - lastT > 80) velocity = 0;
    if (reducedMotion() || Math.abs(velocity) < 0.08) {
      settle();
      return;
    }
    let v = velocity;
    let prevT = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(48, t - prevT);
      prevT = t;
      v *= Math.pow(0.95, dt / 16);
      spinTo(spinAngle + v * dt);
      const atEdge = spinAngle <= MIN_ANGLE || spinAngle >= MAX_ANGLE;
      if (Math.abs(v) > 0.01 && !atEdge) momentum = requestAnimationFrame(tick);
      else settle();
    };
    momentum = requestAnimationFrame(tick);
  }
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);

  // Mouse wheel: one notch = one year. Trackpads: one year per WHEEL_STEP of travel.
  let wheelAcc = 0;
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (spinning && dragId === null) settle();
    const delta = e.deltaX || e.deltaY;
    let years: number;
    if (e.deltaMode !== 0 || Math.abs(delta) >= 50) {
      years = Math.sign(delta);
      wheelAcc = 0;
    } else {
      wheelAcc += delta;
      years = Math.trunc(wheelAcc / WHEEL_STEP);
      wheelAcc -= years * WHEEL_STEP;
    }
    if (years) setDate(addYears(getDate(), years));
  }, { passive: false });

  svg.addEventListener('keydown', (e) => {
    const d = getDate();
    let next: CDate | null = null;
    switch (e.key) {
      case 'ArrowLeft': case 'ArrowDown': next = e.shiftKey ? addDays(d, -1) : addYears(d, -1); break;
      case 'ArrowRight': case 'ArrowUp': next = e.shiftKey ? addDays(d, 1) : addYears(d, 1); break;
      case 'PageUp': next = addYears(d, -12); break;
      case 'PageDown': next = addYears(d, 12); break;
      case 'Home': next = today(); break;
    }
    if (next) {
      e.preventDefault();
      settle();
      setDate(next);
    }
  });

  render(info(getDate()), null);
  return render;
}
