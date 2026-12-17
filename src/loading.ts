// Drives the loading screen declared in index.html. It paints before any script runs.
const screen = document.querySelector<HTMLElement>('#loading');
const status = screen?.querySelector<HTMLElement>('[data-status]');
const bar = screen?.querySelector<HTMLElement>('[data-bar]');

const nextPaint = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

// Shows a stage and waits for it to paint, since the heavy setup that follows blocks rendering.
export async function loadingStep(text: string, progress: number) {
  if (!screen || !status || !bar) return;
  status.textContent = text;
  bar.style.setProperty('--progress', String(progress));
  await nextPaint();
}

// Fades the screen out and removes it once the world has drawn its first frame.
export function loadingDone() {
  if (!screen) return;
  bar?.style.setProperty('--progress', '1');
  document.body.classList.remove('loading');
  screen.classList.add('done');
  const remove = () => screen.remove();
  screen.addEventListener('transitionend', remove, { once: true });
  setTimeout(remove, 800);
}
