// Site-wide motion: smooth scrolling (Lenis) kept in step with GSAP ScrollTrigger, the header theme,
// and the phone menu. Content never depends on this file: if it fails, everything is still visible.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export let lenis: Lenis | null = null;

if (!reduce) {
  lenis = new Lenis({ anchors: { offset: -88 } });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}

// recalculate scroll positions once fonts and images have settled
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());

export { gsap, ScrollTrigger };

/* ---------- header: light or dark text depending on the section beneath it ---------- */
const header = document.querySelector<HTMLElement>('[data-site-header]');
const bands = [...document.querySelectorAll<HTMLElement>('[data-header]')];
let queued = false;
function updateHeader() {
  queued = false;
  if (!header) return;
  const y = 36;
  let theme = bands[0]?.dataset.header ?? 'light';
  for (const b of bands) {
    const r = b.getBoundingClientRect();
    if (r.top <= y && r.bottom > y) { theme = b.dataset.header ?? theme; break; }
  }
  header.dataset.theme = theme;
  header.classList.toggle('is-scrolled', scrollY > 8);
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(updateHeader); } }, { passive: true });
addEventListener('resize', updateHeader);
updateHeader();

/* ---------- phone menu ---------- */
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-button]');
function setMenu(open: boolean) {
  if (!header || !menuBtn) return;
  header.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
}
menuBtn?.addEventListener('click', () => setMenu(!header?.classList.contains('is-open')));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header?.classList.contains('is-open')) { setMenu(false); menuBtn?.focus(); }
});
header?.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
