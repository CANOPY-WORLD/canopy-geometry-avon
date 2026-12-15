import {verified} from './source.js';
import {openCity} from './camera.js?v=tiles1';
const $ = id => document.getElementById(id);
let selectTile;
const panel = $('chooser'), grid = $('cityGrid'), viewport = $('scrollMap');
const cells = new Map();
let cols, rows, size, selected, cursor;
const idFor = (x, y) => 'b_' + x + '_' + y;

function focusTile(cell) {
  if (!cell) return;
  if (cursor) cursor.button.tabIndex = -1;
  cursor = cell;
  cursor.button.tabIndex = 0;
  cursor.button.focus({preventScroll:true});
  cursor.button.scrollIntoView({block:'nearest', inline:'nearest'});
  describe(cursor.button);
}

grid.onkeydown = e => {
  const delta = {ArrowRight:[1,0], ArrowLeft:[-1,0], ArrowUp:[0,1], ArrowDown:[0,-1]}[e.key];
  const here = cells.get(e.target.dataset.id);
  if (!here || !delta) return;
  e.preventDefault();
  for (let n = 1; n <= Math.max(cols, rows); n++) {
    const cell = cells.get(idFor(here.x + n*delta[0], here.y + n*delta[1]));
    if (cell) return focusTile(cell);
  }
};

function resize(next = 0) {
  if (!cells.size || !viewport.clientWidth) return;
  const x = next && size ? (viewport.scrollLeft + viewport.clientWidth / 2) / size : cols / 2;
  const y = next && size ? (viewport.scrollTop + viewport.clientHeight / 2) / size : rows / 2;
  const fit = Math.min(viewport.clientWidth / cols, viewport.clientHeight / rows);
  size = Math.min(64, Math.max(fit, next));
  grid.style.width = cols * size + 'px';
  grid.style.height = rows * size + 'px';
  viewport.scrollTo(x * size - viewport.clientWidth / 2, y * size - viewport.clientHeight / 2);
}

function draw({cells: records, rivers, landmarks}) {
  const xs = records.map(c => c.x), ys = records.map(c => c.y);
  const west = Math.min(...xs), north = Math.max(...ys) + 1;
  cols = Math.max(...xs) - west + 1;
  rows = north - Math.min(...ys);
  grid.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
  grid.style.gridTemplateRows = 'repeat(' + rows + ',1fr)';
  const nodes = document.createDocumentFragment();
  for (const c of records) {
    if (!Number.isInteger(c.x) || !Number.isInteger(c.y) || c.id !== idFor(c.x, c.y)) continue;
    const button = document.createElement('button');
    button.className = 'square';
    button.dataset.id = c.id;
    button.style.gridArea = (north - c.y) + ' / ' + (c.x - west + 1);
    const local = c.status !== 'reference';
    button.style.setProperty('--tone', local ? '#185846' : '#88bd9e');
    const label = c.id + ' · ' + (local ? '3D tile' : 'Reference grid');
    button.setAttribute('aria-label', label);
    button.tabIndex = -1;
    button.onfocus = () => describe(button);
    button.onpointerenter = e => { if (e.pointerType === 'mouse') describe(button); };
    button.onclick = () => choose(c.id);
    cells.set(c.id, {button, local, x:c.x, y:c.y});
    nodes.append(button);
  }
  const ns = 'http://www.w3.org/2000/svg';
  const river = document.createElementNS(ns, 'svg');
  river.setAttribute('viewBox', [0,0,cols*1000,rows*1000].join(' '));
  river.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', rivers.map(poly => 'M' + poly.map(([e,n]) =>
    [e + (4-west)*1000, (north-4)*1000 - n].join(' ')).join('L') + 'Z').join(''));
  river.append(path);
  const footprint = document.createElementNS(ns, 'polygon');
  footprint.id = 'footprint';
  river.append(footprint);
  nodes.append(river);
  // Callouts point to the indexed pivot. Pointer events stay on the cells.
  const places = [['bristol','Bristol','north'],['bath','Bath','south'],
    ['chippenham','Chippenham','north'],['frome','Frome','south']];
  for (const [id, name, side] of places) {
    const loc = landmarks.find(item => item.id === id);
    if (!loc) continue;
    const pin = document.createElement('span');
    pin.className = 'mapPin ' + side;
    pin.style.left = (loc.x/1000 + 4 - west) / cols * 100 + '%';
    pin.style.top = (north - 4 - loc.y/1000) / rows * 100 + '%';
    const label = document.createElement('span');
    label.textContent = name;
    pin.append(label);
    nodes.append(pin);
  }
  cursor = cells.get('b_-18_6') || cells.values().next().value;
  cursor.button.tabIndex = 0;
  grid.replaceChildren(nodes);
  $('total').textContent = cells.size.toLocaleString('en-GB') + ' tiles';
}

function describe(button) {
  const label = button?.getAttribute('aria-label') || 'Whole Avon';
  $('tileText').textContent = label;
  $('mapStatus').textContent = label;
}

function setRoute(value) {
  const url = new URL(location.href);
  url.hash = value;
  history.replaceState(history.state, '', url);
}

function expand(open) {
  panel.classList.remove('folded');
  $('foldMap').textContent = '−';
  $('foldMap').setAttribute('aria-label', 'Collapse map');
  panel.classList.toggle('expanded', open);
  $('foldMap').setAttribute('aria-expanded', 'true');
  $('expandMap').setAttribute('aria-expanded', String(open));
  $('expandMap').setAttribute('aria-label', open ? 'Return to 3D' : 'Expand Avon map');
  $('expandMap').textContent = open ? 'Back to 3D ×' : 'Expand ⤢';
  $('atlasFrame').inert = open;
  $('editor').inert = open;
  resize();
  describe(selected);
}

function choose(id, update = true, landmark) {
  const cell = cells.get(id);
  if (!cell) {
    $('mapStatus').textContent = 'Tile unavailable. Try b_8_3.';
    return;
  }
  selected?.classList.remove('selected');
  selected?.removeAttribute('aria-current');
  cursor.button.tabIndex = -1;
  cursor = cell;
  selected = cell.button;
  selected.tabIndex = 0;
  selected.classList.add('selected');
  selected.setAttribute('aria-current', 'location');
  $('tileID').value = id;
  if (update) setRoute(id);
  expand(false);
  describe(cell.button);
  selectTile(id, landmark);
}

function setupSearch(meta,loadLandmarks) {
  const input = $('findPlace');
  const marks = new Map(meta.landmarks.map(m => [m.id,m]));
  const normalize = name => name.toLowerCase().replace(/[^a-z0-9]/g,'');
  const names = new Map(meta.landmarks.map(m => [normalize(m.name),m]));

  for (const mark of meta.landmarks) $('placesList').append(new Option(mark.tile, mark.name));
  let expanded;
  function expandSearch() {
    if (!expanded) expanded = loadLandmarks().then(() => {
      for (const mark of meta.landmarks) {
        if (marks.has(mark.id)) continue;
        marks.set(mark.id,mark);
        names.set(normalize(mark.name),mark);
        $('placesList').append(new Option(mark.tile,mark.name));
      }
    });
    return expanded;
  }
  input.onfocus = expandSearch;
  function visit(mark) {
    if (!mark) return;
    input.value = '';
    input.blur();
    choose(mark.tile,true,mark);
  }
  for (const button of document.querySelectorAll('[data-spot]'))
    button.onclick = () => visit(marks.get(button.dataset.spot));
  input.oninput = () => input.setCustomValidity('');
  input.onchange = async () => {
    await expandSearch();
    visit(names.get(normalize(input.value)));
  };
  input.onkeydown = async e => {
    if (e.key !== 'Enter') return;
    const id = input.value.trim().toLowerCase();
    if (cells.has(id)) {
      input.value = '';
      input.blur();
      choose(id);
      return;
    }
    e.preventDefault();
    await expandSearch();
    if (id !== input.value.trim().toLowerCase()) return;
    const key = normalize(id);
    const mark = names.get(key) || (key && meta.landmarks.find(m => normalize(m.name).includes(key)));
    if (mark) visit(mark);
    else {
      input.setCustomValidity('Choose a landmark or enter a tile such as b_-1_-2.');
      input.reportValidity();
    }
  };
}

function toggleMap() {
  const open = !panel.classList.contains('expanded');
  setRoute(open ? 'map' : selected?.dataset.id || '');
  expand(open);
}

$('expandMap').onclick = toggleMap;
$('foldMap').onclick = () => {
  const folded = panel.classList.toggle('folded');
  $('foldMap').textContent = folded ? '+' : '−';
  $('foldMap').setAttribute('aria-label', folded ? 'Show map' : 'Collapse map');
  $('foldMap').setAttribute('aria-expanded', String(!folded));
  if (!folded) resize();
};
grid.onpointerleave = () => describe(selected);
$('mapIn').onclick = () => resize(size * 1.7);
$('mapOut').onclick = () => resize(size / 1.7);
$('mapFit').onclick = () => resize();
$('goTile').onclick = () => choose($('tileID').value.trim().toLowerCase().replace(/^(?!b_)/, 'b_'));
$('tileID').onkeydown = e => { if (e.key === 'Enter') $('goTile').click(); };
for (const button of panel.querySelectorAll('[data-cell]')) button.onclick = () => choose(button.dataset.cell);
window.addEventListener('resize', () => resize());
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && panel.classList.contains('expanded')) toggleMap();
});

function showWhole() {
  selected?.classList.remove('selected');
  selected?.removeAttribute('aria-current');
  selected = null;
  $('tileID').value = '';
  expand(false);
  describe();
  selectTile('whole');
}

function route() {
  const id = location.hash.slice(1);
  if (!id || id === 'whole') return showWhole();
  if (cells.has(id)) choose(id,false);
  else showWhole();
  if (id === 'map') expand(true);
}

async function start() {
  try {
    const meta = JSON.parse(await verified('status.json'));
    const west = Math.min(...meta.cells.map(c=>c.x));
    const north = Math.max(...meta.cells.map(c=>c.y))+1;
    const city = await openCity(meta, corners => {
      $('footprint').setAttribute('points',corners.map(([x,y]) =>
        [x+(4-west)*1000,(north-4)*1000-y].join(',')).join(' '));
    }, choose);
    selectTile = city.select;
    draw(meta);
    setupSearch(meta,city.loadLandmarks);
    $('whole').onclick = () => {
      setRoute('whole');
      showWhole();
    };
    route();
    window.addEventListener('hashchange', route);
  } catch (error) {
    console.error(error);
    panel.hidden = true;
    $('atlasFrame').innerHTML = '<p>Avon coverage could not be loaded. <button type="button">Retry</button>.</p>';
    $('atlasFrame').querySelector('button').onclick = () => location.reload();
  }
}
if (!new URLSearchParams(location.search).has('place')) start();
