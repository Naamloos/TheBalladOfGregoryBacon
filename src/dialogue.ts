import { paintPortrait } from './portraits';
import './dialogue.css';

// The one textbox every speaker uses: a portrait, a name plate and the line.
export function speakerBox() {
  const root = document.createElement('div');
  root.className = 'say';
  root.innerHTML =
    '<i class="portrait" aria-hidden="true"></i><div class="say-text"><b></b><p class="bubble"></p></div>';
  const face = root.querySelector<HTMLElement>('.portrait')!;
  const name = root.querySelector('b')!;
  const bubble = root.querySelector('p')!;
  return {
    root,
    show(who: string, text: string) {
      face.hidden = !paintPortrait(face, who);
      name.textContent = who;
      bubble.textContent = text;
    },
  };
}

// A line said in passing while the game keeps running. It never takes input.
let passing: ReturnType<typeof speakerBox> | undefined;
let timeout = 0;

export function bark(who: string, text: string) {
  if (!passing) {
    passing = speakerBox();
    passing.root.classList.add('bark');
    passing.root.setAttribute('role', 'status');
  }
  passing.show(who, text);
  const hud = document.querySelector('#hud')!;
  // Re-appending restarts the entrance when the speaker changes.
  if (passing.root.dataset.who !== who || !passing.root.isConnected) hud.append(passing.root);
  passing.root.dataset.who = who;
  clearTimeout(timeout);
  timeout = window.setTimeout(hideBark, Math.max(3000, text.length * 70));
}

export function hideBark() {
  clearTimeout(timeout);
  passing?.root.remove();
}
