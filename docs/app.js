const nodes = window.GEE_NODES;
const diagram = document.querySelector('#diagram');
const detail = document.querySelector('#detail');
const controls = new Map();

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function render(id) {
  const node = nodes.find(item => item.id === id) || nodes[0];
  controls.forEach((button, key) => button.setAttribute('aria-pressed', String(key === node.id)));
  detail.dataset.group = node.group;
  const heading = element('div', '', 'detail-heading');
  heading.append(element('span', node.stage, 'kicker'), element('h2', node.title), element('p', node.intro));
  const facts = element('dl', '', 'facts');
  for (const [label, body] of [...node.items, ['产出', node.output]]) {
    const row = element('div');
    row.append(element('dt', label), element('dd', body));
    facts.append(row);
  }
  detail.replaceChildren(heading, facts);
}

function updateFromLink() {
  render(window.location.hash.slice(1));
}

for (const node of nodes) {
  const button = element('button', '', 'node');
  button.type = 'button';
  button.dataset.node = node.id;
  button.dataset.group = node.group;
  button.setAttribute('aria-controls', 'detail');
  button.append(element('strong', node.title), element('span', node.hint));
  button.addEventListener('click', () => {
    if (window.location.hash === '#' + node.id) render(node.id);
    else window.location.hash = node.id;
  });
  controls.set(node.id, button);
  diagram.append(button);
}

diagram.addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  const buttons = Array.from(controls.values());
  const index = buttons.indexOf(document.activeElement);
  if (index < 0) return;
  event.preventDefault();
  const delta = event.key === 'ArrowRight' ? 1 : -1;
  const next = buttons[(index + delta + buttons.length) % buttons.length];
  next.focus();
  next.click();
});
window.addEventListener('hashchange', updateFromLink);
updateFromLink();
const fullscreen = document.querySelector('#fullscreen');
if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.textContent = '无法进入全屏';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? '退出全屏' : '全屏演示';
  });
}
