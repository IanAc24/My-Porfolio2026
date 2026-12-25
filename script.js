// Switches the app screens between languages and themes.
const stage = document.getElementById('stage');
const switches = document.getElementById('switches');
const screens = [...stage.querySelectorAll('img[data-screen]')];
const state = { lang: 'en', theme: 'light' };
let turn = 0;

const fileFor = (screen) => `assets/img/${screen}-${state.lang}-${state.theme}.webp`;

async function show() {
  const mine = ++turn;
  stage.dataset.theme = state.theme;
  for (const button of switches.querySelectorAll('button')) {
    const [key] = Object.keys(button.dataset);
    button.setAttribute('aria-pressed', String(button.dataset[key] === state[key]));
  }
  screens.forEach((img) => img.classList.add('is-changing'));

  // Load all three first, so the screens change together
  const files = screens.map((img) => fileFor(img.dataset.screen));
  await Promise.allSettled(files.map((src) => {
    const next = new Image();
    next.src = src;
    return next.decode();
  }));
  if (mine !== turn) return; // a newer choice was made while loading

  screens.forEach((img, i) => {
    img.src = files[i];
    img.classList.remove('is-changing');
  });
}

switches.hidden = false;
switches.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  Object.assign(state, button.dataset);
  show();
});
