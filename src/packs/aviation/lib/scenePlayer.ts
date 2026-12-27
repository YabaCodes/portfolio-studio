/**
 * Browser-side driver shared by the aviation scenes.
 *
 * A scene is static by default: one stage showing its first frame, with the
 * closing words as plain text underneath. `playScene` adds `is-live` to the
 * track when motion is welcome and the screen is tall enough, which pins the
 * stage and plays the scene against scroll position. Reduced motion, a phone
 * turned on its side, no JavaScript and print all keep the static frame.
 */
import { canPlayScene, isLineClipped, restoresScroll, scrollProgress } from './sceneMath';

/** A canvas's 2D drawing context, or null when the browser cannot give one. Never throws. */
export function canvasContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  try {
    return canvas.getContext('2d');
  } catch {
    return null;
  }
}

/** Stars, drawn once from a seeded generator so every visit shows the same sky. */
export function drawStars(canvas: HTMLCanvasElement, seed: number): void {
  const context = canvasContext(canvas);
  if (!context) return;
  const width = (canvas.width = canvas.offsetWidth);
  const height = (canvas.height = canvas.offsetHeight);
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  context.fillStyle = '#fff';
  for (let i = 0; i < 140; i++) {
    const y = random() * height;
    context.globalAlpha = (1 - y / height) * (0.3 + random() * 0.7);
    context.fillRect(random() * width, y, random() < 0.15 ? 2 : 1, random() < 0.15 ? 2 : 1);
  }
}

export interface SceneHooks {
  /** Draw the frame for a scroll progress of 0 to 1. Only called while the scene is live. */
  render(progress: number): void;
  /** Return to the static first frame: undo everything `render` wrote. */
  reset(): void;
  /** The stage may have changed size. Called while live, before the frame is drawn. */
  resize?(): void;
}

/**
 * Runs a scene. `track` is the scroll distance and `stage` the pinned frame
 * inside it. A `[data-el="line"]` inside the track is the closing line: when
 * it is cut short the track gets `is-clipped`, and the full paragraph is shown
 * as plain text under the scene instead.
 */
export function playScene(track: HTMLElement, stage: HTMLElement, hooks: SceneHooks): { redraw(): void } {
  const line = track.querySelector<HTMLElement>('[data-el="line"]');
  const demoBar = document.querySelector<HTMLElement>('[data-demo-topbar]');

  // Demo pages pin a bar above the theme. The stage sticks just below it, or
  // at the very top when that bar is not sticky (as on phones).
  let pinTop = 0;
  function measure() {
    if (demoBar) {
      const sticky = getComputedStyle(demoBar).position === 'sticky';
      track.style.setProperty('--av-pin-top', `${sticky ? Math.round(demoBar.getBoundingClientRect().height) : 0}px`);
    }
    pinTop = parseFloat(getComputedStyle(stage).top) || 0;
    track.classList.toggle(
      'is-clipped',
      Boolean(
        line &&
          isLineClipped(line.scrollHeight, line.clientHeight, line.offsetTop + line.offsetHeight, stage.clientHeight),
      ),
    );
    hooks.resize?.();
  }

  let live = false;
  let queued = false;
  function tick() {
    queued = false;
    if (!live) return;
    hooks.render(scrollProgress(track.getBoundingClientRect().top, pinTop, track.offsetHeight, stage.offsetHeight));
  }
  function ask() {
    if (queued || !live) return;
    queued = true;
    requestAnimationFrame(tick);
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Going live makes the track several screens taller. A visitor who scrolled
  // down the static page before this script ran is kept on what they were
  // reading by the browser. On a reload the browser has instead put back a
  // position saved while the scene was playing, so that number is kept.
  let keepScroll = restoresScroll(
    (performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined)?.type,
  );
  function sync() {
    const play = canPlayScene(reducedMotion.matches, window.innerHeight);
    if (play !== live) {
      live = play;
      const saved = window.scrollY;
      track.classList.toggle('is-live', live);
      if (!live) {
        hooks.reset();
        track.classList.remove('is-clipped');
      } else if (keepScroll && window.scrollY !== saved) {
        window.scrollTo({ top: saved, behavior: 'instant' });
      }
    }
    keepScroll = false;
    if (live) {
      measure();
      tick();
    }
  }

  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', sync);
  reducedMotion.addEventListener('change', sync);
  // Text is measured again once the web fonts arrive, as they change its size.
  document.fonts?.ready.then(sync);
  sync();

  return { redraw: ask };
}
