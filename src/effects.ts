import wow from '../assets/source/sfx/anime-wow-sound-effect-mp3cut.mp3';
import rizz from '../assets/source/sfx/blush-rizz-sound-effect.mp3';
import angry from '../assets/source/sfx/faaah (angry voice).mp3';
import fart from '../assets/source/sfx/fart-meme-sound.mp3';
import shock from '../assets/source/sfx/oh-my-god-meme.mp3';
import cat from '../assets/source/sfx/oiia-oiia-cat-sound.mp3';
import rabbit from '../assets/source/sfx/rabbit sound.mp3';
import walk from '../assets/source/sfx/squidward-walk-effect.mp3';
import surprise from '../assets/source/sfx/surprise reaction.mp3';
import boom from '../assets/source/sfx/vine boom.mp3';
import error from '../assets/source/sfx/windows-error-sound_9PcNR0C.mp3';

import { setMechanicalVolume } from './ambience';

const clips = { wow, rizz, angry, fart, shock, cat, rabbit, walk, surprise, boom, error, sad: '/sad.ogg' };
type Cue = keyof typeof clips;
const channel = new Audio();
const last = new Map<Cue, number>();
let volume = 0.55;
export function connectEffects(slider: HTMLInputElement) {
  const apply = () => {
    volume = Number(slider.value) / 100;
    setMechanicalVolume(volume);
    adjust();
  };
  apply();
  slider.addEventListener('input', apply);
}
let gain = 1;
function adjust() {
  channel.volume = volume * gain;
}

export function effect(cue: Cue, quiet = false) {
  const now = performance.now();
  if (now - (last.get(cue) ?? -Infinity) < 1400 || !volume) return;
  if (quiet && !channel.paused) return;
  last.set(cue, now);
  gain = quiet ? 0.38 : 0.8;
  adjust();
  channel.src = clips[cue];
  void channel.play().catch(() => {});
}
export function stopEffects() {
  channel.pause();
}
