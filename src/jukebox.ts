const tracks = [
  ['monkeys', 'Monkeys Spinning Monkeys', 'USUAN1400011'],
  ['duck', 'Fluffing a Duck', 'USUAN1100768'],
  ['sneaky', 'Sneaky Snitch', 'USUAN1100772'],
  ['elevator', 'Local Forecast - Elevator', 'USUAN1300012'],
];
export function jukebox() {
  const audio = new Audio();
  let index = 0,
    playing = false,
    failures = 0;
  let baseVolume = 0.18;
  let envGain = 1;
  let audioCtx: AudioContext | null = null;
  let filter: BiquadFilterNode | null = null;
  const slider = document.querySelector<HTMLInputElement>('#music')!;
  const credits = document.querySelector('.songs')!;
  credits.innerHTML =
    'Music by Kevin MacLeod · ' +
    tracks
      .map(
        ([, title, id]) =>
          '<a target="_blank" rel="noopener" href="https://incompetech.com/music/royalty-free/index.html?isrc=' +
          id +
          '">' +
          title +
          '</a>',
      )
      .join(' / ') +
    ' / <a target="_blank" rel="noopener" href="https://incompetech.com/music/royalty-free/music.html">Pixel Peeker Polka - faster</a> (title)' +
    ' · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · <a target="_blank" rel="noopener" href="/luckiestguy-license.txt">Luckiest Guy font license</a>';
  const applyVolume = () => {
    audio.volume = Math.max(0, Math.min(1, baseVolume * envGain));
  };
  baseVolume = Number(slider.value) / 100;
  applyVolume();
  slider.addEventListener('input', () => {
    baseVolume = Number(slider.value) / 100;
    applyVolume();
  });
  function connectFilter() {
    if (audioCtx) return;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    try {
      audioCtx = new Ctor();
      const source = audioCtx.createMediaElementSource(audio);
      filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 18000;
      source.connect(filter);
      filter.connect(audioCtx.destination);
    } catch {
      audioCtx = null;
      filter = null;
    }
  }
  function play() {
    playing = true;
    connectFilter();
    if (audioCtx && audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
    if (!audio.src) audio.src = '/' + tracks[index][0] + '.mp3';
    void audio.play().catch(() => {
      /* Browser may require another gesture. */
    });
  }
  function next() {
    index = (index + 1) % tracks.length;
    audio.src = '/' + tracks[index][0] + '.mp3';
    if (playing) play();
    return tracks[index][1];
  }
  function setEnvironment(inside: boolean, distance: number, rush: boolean, night: boolean) {
    // Crisp and present near the jukebox indoors; muffled and softer across town or inside shops.
    const distFactor = Math.max(0.18, Math.min(1, 1.12 - distance / 34));
    envGain = inside ? Math.max(0.65, distFactor) : distFactor * (night ? 0.36 : 0.46);
    applyVolume();
    const rate = rush ? 1.07 : night ? 0.94 : 1;
    if (Math.abs(audio.playbackRate - rate) > 0.01) audio.playbackRate = rate;
    if (filter && audioCtx && audioCtx.state === 'running') {
      filter.frequency.setTargetAtTime(inside ? 18000 : 1050, audioCtx.currentTime, 0.14);
    }
  }
  audio.onended = next;
  audio.onplaying = () => {
    failures = 0;
  };
  audio.onerror = () => {
    if (++failures < tracks.length) next();
  };
  return {
    play,
    next,
    setEnvironment,
    pause() {
      playing = false;
      audio.pause();
    },
  };
}

// Title theme: loops on the title screen and fades out at clock-in. Autoplay usually needs a gesture,
// so it retries on the first key or pointer press.
export function titleTheme() {
  const audio = new Audio('/title.mp3');
  const slider = document.querySelector<HTMLInputElement>('#music')!;
  let stopped = false;
  audio.loop = true;
  audio.volume = Number(slider.value) / 100;
  slider.addEventListener('input', () => {
    if (!stopped) audio.volume = Number(slider.value) / 100;
  });
  const start = () => {
    if (!stopped) void audio.play().catch(() => undefined);
  };
  start();
  document.addEventListener('pointerdown', start, { once: true });
  document.addEventListener('keydown', start, { once: true });
  return {
    stop() {
      if (stopped) return;
      stopped = true;
      const fade = setInterval(() => {
        audio.volume = Math.max(0, audio.volume - 0.04);
        if (audio.volume === 0) {
          clearInterval(fade);
          audio.pause();
        }
      }, 40);
    },
  };
}
