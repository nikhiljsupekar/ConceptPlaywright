import { Page } from '@playwright/test';

/**
 * Visual aids for headed runs (enabled when HIGHLIGHT=1, see playwright.slowmo.config.ts):
 *  - outlines the element Playwright acts on (and its label) until the next one,
 *  - shows a red dot where the mouse is,
 *  - shows a speed slider (bottom-right) that sets the delay before each action.
 *    Drag it while the tests run; initial value comes from SLOWMO (ms, default 1000).
 */

const DELAYED_ACTIONS = [
  'click', 'dblclick', 'check', 'uncheck', 'setChecked', 'fill', 'clear',
  'selectOption', 'hover', 'press', 'pressSequentially', 'focus',
];

let patched = false;

/** Make every locator action wait for the slider's current delay first. */
function patchLocatorActions(page: Page) {
  if (patched) return;
  patched = true;
  const proto = Object.getPrototypeOf(page.locator('body'));
  for (const name of DELAYED_ACTIONS) {
    const original = proto[name];
    if (typeof original !== 'function') continue;
    proto[name] = async function (this: any, ...args: any[]) {
      const ms = await this.page()
        .evaluate(() => (window as any).__pwDelay ?? 0)
        .catch(() => 0);
      if (ms > 0) await new Promise((r) => setTimeout(r, ms));
      return original.apply(this, args);
    };
  }
}

export async function installHighlights(page: Page) {
  patchLocatorActions(page);
  const initialDelay = Number(process.env.SLOWMO) || 1000;

  await page.addInitScript((initial: number) => {
    (window as any).__pwDelay = initial;

    // Highlight stays until the next element is acted on, so it is easy to see.
    let clearPrev: (() => void) | null = null;

    const mark = (el: HTMLElement, label: boolean) => {
      const prev = {
        outline: el.style.outline,
        offset: el.style.outlineOffset,
        shadow: el.style.boxShadow,
        bg: el.style.backgroundColor,
        transition: el.style.transition,
      };
      el.style.transition = 'none';
      el.style.outline = '3px solid #ff2d2d';
      el.style.outlineOffset = '2px';
      el.style.boxShadow = '0 0 12px 4px rgba(255, 45, 45, 0.7)';
      if (label || !(el instanceof HTMLInputElement && /checkbox|radio/.test(el.type))) {
        el.style.backgroundColor = 'rgba(255, 235, 59, 0.6)';
      }
      return () => {
        el.style.outline = prev.outline;
        el.style.outlineOffset = prev.offset;
        el.style.boxShadow = prev.shadow;
        el.style.backgroundColor = prev.bg;
        el.style.transition = prev.transition;
      };
    };

    const flash = (el: Element | null) => {
      if (!(el instanceof HTMLElement)) return;
      if (el.closest('#pw-speed-panel')) return; // don't highlight the slider itself
      clearPrev?.();
      const undo = [mark(el, false)];
      // Also highlight the field's label (e.g. "Country:", "Colors:").
      const labels = (el as HTMLInputElement).labels;
      if (labels) labels.forEach((l) => undo.push(mark(l, true)));
      clearPrev = () => undo.forEach((u) => u());
    };

    const setup = () => {
      const dot = document.createElement('div');
      dot.style.cssText =
        'position:fixed;z-index:2147483647;width:18px;height:18px;margin:-9px 0 0 -9px;' +
        'border-radius:50%;background:rgba(255,0,0,.75);border:2px solid #fff;' +
        'pointer-events:none;left:-50px;top:-50px;';
      document.documentElement.appendChild(dot);

      window.addEventListener('mousemove', (e) => {
        dot.style.left = e.clientX + 'px';
        dot.style.top = e.clientY + 'px';
      }, true);

      for (const type of ['mousedown', 'focusin', 'input', 'change']) {
        window.addEventListener(type, (e) => flash(e.target as Element), true);
      }

      // Speed slider: delay (ms) before each Playwright action.
      const panel = document.createElement('div');
      panel.id = 'pw-speed-panel';
      panel.style.cssText =
        'position:fixed;right:12px;bottom:12px;z-index:2147483646;padding:8px 12px;' +
        'background:#222;color:#fff;font:13px/1.3 sans-serif;border-radius:8px;' +
        'box-shadow:0 2px 10px rgba(0,0,0,.4);';
      const text = document.createElement('div');
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '4000';
      slider.step = '100';
      slider.value = String((window as any).__pwDelay);
      slider.style.cssText = 'width:200px;display:block;margin-top:4px;';
      const render = () => {
        text.textContent = 'Speed: ' + slider.value + ' ms delay per action';
      };
      slider.addEventListener('input', () => {
        (window as any).__pwDelay = Number(slider.value);
        render();
      });
      render();
      panel.append(text, slider);
      document.documentElement.appendChild(panel);
    };

    if (document.documentElement) setup();
    else document.addEventListener('DOMContentLoaded', setup);
  }, initialDelay);
}
