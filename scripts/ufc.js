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
  for (const { li } of analysts) li.getAnimations().forEach((slide) => slide.cancel());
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
