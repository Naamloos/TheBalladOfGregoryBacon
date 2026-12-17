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
  audio.volume = Number(slider.value) / 100;
  slider.oninput = () => {
    audio.volume = Number(slider.value) / 100;
  };
  function play() {
    playing = true;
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
