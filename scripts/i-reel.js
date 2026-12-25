// I Reel: the phone controls the player. Playback runs faster than real time.
const reel = [
  ['Harbor Nine', 96, 27, 'Keep the harbor behind you.', 'Deja el puerto a tu espalda.'],
  ['Night Desk', 52, 0, 'The city is still awake.', 'La ciudad sigue despierta.'],
  ['The Long Road', 64, 0, 'One more hill, then home.', 'Una colina más y a casa.'],
];
let playing = 0; // which film
let second = reel[0][2];
let clock = null;
const clockText = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function showReel() {
  const [name, length, , english, spanish] = reel[playing];
  $('reel').dataset.film = playing;
  $('reel').toggleAttribute('data-playing', clock !== null);
  $('film').textContent = name;
  $('time').textContent = clockText(second) + ' / ' + clockText(length);
  $('played').style.transform = `scaleX(${second / length})`;
  $('sun').style.transform = `translateY(${(second / length) * 110 - 40}px)`;
  $('subs').children[0].textContent = english;
  $('subs').children[1].textContent = spanish;
  $('reel-play').setAttribute('aria-label', clock === null ? 'Play' : 'Pause');
}
function pauseReel() {
  clearInterval(clock);
  clock = null;
}
function goToFilm(step) {
  playing = (playing + step + reel.length) % reel.length;
  second = 0;
  showReel();
}
$('reel-play').addEventListener('click', () => {
  if (clock !== null) pauseReel();
  else clock = setInterval(() => {
    second += 1;
    if (second > reel[playing][1]) goToFilm(1);
    else showReel();
  }, 250);
  showReel();
});
$('reel-prev').addEventListener('click', () => goToFilm(-1));
$('reel-next').addEventListener('click', () => goToFilm(1));
$('reel-subs').addEventListener('click', (event) => {
  const show = $('subs').hidden;
  $('subs').hidden = !show;
  event.currentTarget.setAttribute('aria-pressed', String(show));
});
showReel();
