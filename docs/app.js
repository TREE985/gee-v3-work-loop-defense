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
  controls.forEach((control, key) => {
    if (control.tagName === 'BUTTON') control.setAttribute('aria-pressed', String(key === node.id));
  });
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
  const control = element(node.page ? 'a' : 'button', '', 'node');
  control.dataset.node = node.id;
  control.dataset.group = node.group;
  control.append(element('strong', node.title), element('span', node.hint));
  if (node.page) {
    control.href = node.page;
    control.append(element('span', '查看技术路线', 'node-link-label'));
  } else {
    control.type = 'button';
    control.setAttribute('aria-controls', 'detail');
    control.addEventListener('click', () => {
      if (window.location.hash === '#' + node.id) render(node.id);
      else window.location.hash = node.id;
    });
  }
  controls.set(node.id, control);
  diagram.append(control);
}

diagram.addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  const items = Array.from(controls.values());
  const index = items.indexOf(document.activeElement);
  if (index < 0) return;
  event.preventDefault();
  const delta = event.key === 'ArrowRight' ? 1 : -1;
  const next = items[(index + delta + items.length) % items.length];
  next.focus();
  if (next.tagName === "A") window.location.hash = next.dataset.node;
  else next.click();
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
