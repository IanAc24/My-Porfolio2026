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
  box.tabIndex = -1;
  box.focus({ preventScroll: true });
  $('eva-state').textContent = 'Waiting for you';
});
