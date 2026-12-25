// Small demos of each project. Nothing is saved or sent anywhere.
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function make(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function pressOnly(group, chosen) {
  for (const button of group.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === chosen));
  }
}

// EVA: safe requests run at once, the others wait for a card
const asks = {
  timer: { done: 'Timer set for 10 minutes. It stays on this PC, so no approval is needed.' },
  cloud: { title: 'Send this task to the cloud?', warn: 'Data leaves this PC', detail: 'One file will be sent: plan.md', yes: 'Approved. Only plan.md was sent.', no: 'Denied. Nothing left this PC.' },
  app: { title: 'Open the music app?', warn: 'Starts a program', detail: 'EVA can only open apps you added.', yes: 'Approved. The music app is open.', no: 'Denied. Nothing was opened.' },
};
function evaSays(text) {
  $('eva-main').replaceChildren(make('p', text, 'eva-line'));
  $('eva-state').textContent = 'Idle';
}
$('asks').addEventListener('click', (event) => {
  const asked = event.target.closest('button');
  if (!asked) return;
  const ask = asks[asked.dataset.ask];
  if (ask.done) return evaSays(ask.done);
  const box = make('div', undefined, 'approval');
  const buttons = make('div', undefined, 'row');
  for (const [label, answer, className] of [['Deny', ask.no, ''], ['Approve', ask.yes, 'approve']]) {
    const button = make('button', label, className);
    button.type = 'button';
    button.addEventListener('click', () => {
      evaSays(answer);
      asked.focus();
    });
    buttons.append(button);
  }
  box.append(make('p', ask.warn, 'warn'), make('h3', ask.title), make('p', ask.detail), buttons);
  $('eva-main').replaceChildren(box);
  $('eva-state').textContent = 'Waiting for you';
});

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

// UFC Command Center: ten $10 picks each, so profit = wins x payout - losses x $10
const analysts = [['Nina', 8, 2], ['Rob', 6, 5], ['Zoe', 5, 11], ['Kai', 4, 20]].map(([name, wins, payout]) => {
  const li = make('li');
  const track = make('span', undefined, 'bar-track');
  const fill = make('span', undefined, 'bar-fill');
  const value = make('span');
  track.append(fill);
  li.append(make('span', name), track, value);
  return { li, fill, value, wins, profit: wins * payout - (10 - wins) * 10 };
});
function rankBy(by) {
  const before = new Map(analysts.map(({ li }) => [li, li.getBoundingClientRect().top]));
  const top = Math.max(...analysts.map((a) => Math.abs(a[by])));
  analysts.sort((a, b) => b[by] - a[by]);
  for (const a of analysts) {
    a.value.textContent = by === 'wins' ? a.wins + ' of 10' : (a.profit < 0 ? '−$' : '+$') + Math.abs(a.profit);
    a.fill.classList.toggle('loss', a[by] < 0);
    a.fill.style.transform = `scaleX(${Math.abs(a[by]) / top})`;
  }
  $('analysts').replaceChildren(...analysts.map((a) => a.li));
  $('verdict').textContent = by === 'wins'
    ? 'Nina looks like the best: 8 wins out of 10.'
    : 'Nina picks easy favorites that pay little, so she loses money. Kai wins half as often and earns the most.';
  if (calm.matches) return;
  for (const { li } of analysts) {
    const moved = before.get(li) - li.getBoundingClientRect().top;
    if (before.get(li) && moved) li.animate([{ transform: `translateY(${moved}px)` }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' });
  }
}
$('rank').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;
  pressOnly($('rank'), button);
  rankBy(button.dataset.by);
});
rankBy('wins');

// Finance app: piggy bank
let saved = 60;
const GOAL = 100;
function showSaved() {
  $('saved').textContent = '$' + saved;
  $('goal').textContent = saved >= GOAL ? 'Goal reached!' : `$${GOAL - saved} to go for a $${GOAL} goal`;
  $('pig-level').style.transform = `scaleY(${saved / GOAL})`;
  $('deposit').disabled = saved >= GOAL;
  $('withdraw').disabled = saved <= 0;
}
const at = (x, y, turn, sx = 1, sy = sx) => `translate(-50%, -50%) translate(${x}%, ${y}%) rotate(${turn}deg) scale(${sx}, ${sy})`;
const coinIn = [
  { transform: at(-150, -170, -40, 0.9), opacity: 0 },
  { transform: at(-105, -215, 10), opacity: 1, offset: 0.2 },
  { transform: at(0, -80, 200), opacity: 1, offset: 0.8, easing: 'ease-in' },
  { transform: at(0, 12, 220, 0.9, 0.25), opacity: 0 },
];
const coinOut = [
  { transform: at(0, 0, 0, 0.6), opacity: 0 },
  { transform: at(0, -115, -15), opacity: 1, offset: 0.4 },
  { transform: at(135, -45, 50), opacity: 0 },
];
function moveMoney(amount) {
  saved = Math.min(GOAL, Math.max(0, saved + amount));
  if (calm.matches) return showSaved();
  const coin = $('coin').animate(amount > 0 ? coinIn : coinOut, { duration: amount > 0 ? 500 : 350 });
  if (amount < 0) return showSaved();
  coin.onfinish = () => {
    showSaved();
    const jump = saved >= GOAL ? 'translateY(-14px)' : 'scale(1.03, 0.95)';
    $('pig').querySelector('svg').animate([{ transform: 'none' }, { transform: jump }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
  };
  coin.oncancel = showSaved;
}
$('deposit').addEventListener('click', () => moveMoney(10));
$('withdraw').addEventListener('click', () => moveMoney(-10));
requestAnimationFrame(showSaved);

// Phone tracker
const purchases = [['Lunch', 12], ['Bus', 3.5], ['Cinema', 12]];
function showPurchases() {
  $('purchases').replaceChildren(...purchases.map(([what, cost]) => {
    const li = make('li');
    li.append(make('span', what), make('span', '$' + cost.toFixed(2)));
    return li;
  }));
  $('spent').textContent = '$' + purchases.reduce((sum, [, cost]) => sum + cost, 0).toFixed(2);
}
$('spend').addEventListener('submit', (event) => {
  event.preventDefault();
  const { what, cost } = event.target.elements;
  if (!what.value.trim()) return;
  purchases.unshift([what.value.trim(), Number(cost.value)]);
  event.target.reset();
  showPurchases();
  $('purchases').scrollTop = 0;
});
showPurchases();

// Team site
const heroes = {
  Strategist: 'Rocket, Luna, Loki, Mantis',
  Duelist: 'Iron Fist, Punisher, Winter Soldier, Hela',
  Vanguard: 'Venom, Thor, Groot, Magneto',
};
$('roles').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  pressOnly($('roles'), button);
  $('heroes').textContent = heroes[button.textContent];
});
$('look').addEventListener('click', () => {
  const dark = $('team').dataset.look === 'light';
  $('team').dataset.look = dark ? 'dark' : 'light';
  $('look').textContent = dark ? 'Switch to light' : 'Switch to dark';
});

// Bookstore
const books = [
  ['Dracula', 'Bram Stoker', 'Horror'], ['Emma', 'Jane Austen', 'Romance'], ['The Time Machine', 'H. G. Wells', 'Sci-fi'],
  ['Frankenstein', 'Mary Shelley', 'Horror'], ['Persuasion', 'Jane Austen', 'Romance'], ['The Invisible Man', 'H. G. Wells', 'Sci-fi'],
  ['Jane Eyre', 'Charlotte Brontë', 'Romance'], ['Carmilla', 'Sheridan Le Fanu', 'Horror'], ['The Lost World', 'Arthur Conan Doyle', 'Sci-fi'],
];
const spines = books.map(([title, author, genre], i) => {
  const spine = make('button', title, `k${(i % 6) + 1} h${(i % 3) + 1}`);
  spine.type = 'button';
  spine.setAttribute('aria-pressed', 'false');
  spine.addEventListener('click', () => {
    pressOnly($('shelf'), spine);
    $('book').textContent = `${title}, by ${author}. ${genre}.`;
  });
  return spine;
});
$('shelf').append(...spines);
$('genres').append(...['All', 'Horror', 'Romance', 'Sci-fi'].map((genre) => {
  const button = make('button', genre);
  button.type = 'button';
  button.setAttribute('aria-pressed', String(genre === 'All'));
  button.addEventListener('click', () => {
    pressOnly($('genres'), button);
    pressOnly($('shelf'), null);
    spines.forEach((spine, i) => {
      const out = genre !== 'All' && books[i][2] !== genre;
      spine.classList.toggle('out', out);
      spine.disabled = out;
    });
    $('book').textContent = 'Pick a book from the shelf.';
  });
  return button;
}));

// Live chat: both windows show every message
const chats = [...$('chats').querySelectorAll('.chat')];
function say(user, text) {
  for (const chat of chats) {
    const list = chat.querySelector('ul');
    list.append(make('li', text, chat.dataset.user === user ? 'mine' : ''));
    list.scrollTop = list.scrollHeight;
  }
}
say('Ana', 'Are you online?');
say('Leo', 'Yes, I see you right away');
for (const chat of chats) {
  chat.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = chat.elements.text;
    if (input.value.trim()) say(chat.dataset.user, input.value.trim());
    input.value = '';
  });
}

// Movie catalog
const films = [
  ['Metropolis', 1927, 'Fritz Lang', 'Sci-fi'], ['The General', 1926, 'Buster Keaton', 'Comedy'],
  ['Nosferatu', 1922, 'F. W. Murnau', 'Horror'], ['The Kid', 1921, 'Charlie Chaplin', 'Comedy'],
];
let film = 0;
function showFilm(step) {
  film = (film + step + films.length) % films.length;
  const [title, year, director, genre] = films[film];
  $('ticket').className = 'ticket k' + (film + 1);
  $('ticket').querySelector('.film-year').textContent = year;
  $('ticket').querySelector('h3').textContent = title;
  $('ticket').querySelector('.film-info').textContent = `${genre}, directed by ${director}`;
}
$('prev').addEventListener('click', () => showFilm(-1));
$('next').addEventListener('click', () => showFilm(1));
showFilm(0);

// Employee records
function hire(name, job) {
  const li = make('li');
  const remove = make('button', 'Remove', 'btn quiet small');
  remove.type = 'button';
  remove.setAttribute('aria-label', 'Remove ' + name);
  remove.addEventListener('click', () => {
    li.remove();
    $('hire').elements.person.focus();
  });
  li.append(make('span', name), make('span', job), remove);
  $('people').append(li);
}
hire('Maya', 'Engineer');
hire('Tom', 'Sales');
$('hire').addEventListener('submit', (event) => {
  event.preventDefault();
  const { person, job } = event.target.elements;
  if (!person.value.trim() || !job.value.trim()) return;
  hire(person.value.trim(), job.value.trim());
  event.target.reset();
  person.focus();
});
$('sign').addEventListener('click', () => {
  const locked = $('staff').dataset.locked === 'true';
  $('staff').dataset.locked = String(!locked);
  $('sign').textContent = locked ? 'Sign out' : 'Sign in to edit';
});
