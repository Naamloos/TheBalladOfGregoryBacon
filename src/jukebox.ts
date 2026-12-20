const tracks = {
  title: ['scp-x7x', 'SCP-x7x (6th Floor)', 'USUAN2000013'],
  shift: ['bummin-on-tremelo', 'Bummin on Tremelo', 'USUAN1700032'],
  night: ['miami-viceroy', 'Miami Viceroy', 'USUAN1700019'],
  story: ['evening', 'Evening', 'USUAN2300002'],
  film: ['ethernight-club', 'Ethernight Club', 'USUAN2100002'],
  fight: ['mistake-the-getaway', 'Mistake the Getaway', 'USUAN1100699'],
};
type Cue = keyof typeof tracks;
export const musicFile = (cue: Cue) => '/' + tracks[cue][0] + '.mp3';

export function jukebox() {
  const audio = new Audio();
  let current: Cue = 'shift';
  let phase: Cue = 'shift';
  let playing = false;
  audio.loop = true;
  let baseVolume = 0.18;
  let envGain = 1;
  let audioCtx: AudioContext | null = null;
  let filter: BiquadFilterNode | null = null;
  const slider = document.querySelector<HTMLInputElement>('#music')!;
  const credits = document.querySelector('.songs')!;
  credits.innerHTML =
    'Music by Kevin MacLeod · ' +
    [...new Map(Object.values(tracks).map((track) => [track[2], track])).values()]
      .map(
        ([, title, id]) =>
          '<a target="_blank" rel="noopener" href="https://incompetech.com/music/royalty-free/index.html?isrc=' +
          id +
          '">' +
          title +
          '</a>',
      )
      .join(' / ') +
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
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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
    if (!audio.src) audio.src = musicFile(current);
    void audio.play().catch(() => {
      /* Browser may require another gesture. */
    });
  }
  function select(cue: Cue) {
    if (cue === current) return;
    current = cue;
    audio.src = musicFile(cue);
    if (playing) play();
  }
  function next() {
    select(current === 'shift' ? 'night' : 'shift');
    return tracks[current][1];
  }
  function score(cue: 'story' | 'fight' | 'shift' | 'night') {
    if (phase === cue) return;
    phase = cue;
    select(cue);
    if (cue === 'story' || cue === 'fight') {
      envGain = cue === 'story' ? 0.48 : 0.9;
      applyVolume();
      audio.playbackRate = 1;
      if (filter && audioCtx) filter.frequency.setTargetAtTime(18000, audioCtx.currentTime, 0.1);
    }
  }
  function setEnvironment(inside: boolean, distance: number, rush: boolean, night: boolean) {
    score(night ? 'night' : 'shift');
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
  let failures = 0;
  audio.onplaying = () => {
    failures = 0;
  };
  audio.onerror = () => {
    if (++failures < 3) next();
  };
  return {
    score,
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
  const audio = new Audio(musicFile('title'));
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
