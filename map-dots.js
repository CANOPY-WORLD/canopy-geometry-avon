// Coordinates are in grid cells from the north-west corner. Keep each dot
// on a real pivot and regroup at the current screen scale, including on resize.
export function groupDots(marks, west, north, spacing) {
  const groups = [];
  // Keep familiar shortcuts visible when a district collapses to a few pixels.
  const priority = ['clifton_suspension_bridge','pulteney_bridge','bath_abbey','bristol_cathedral','saltford_works','netham_lock'];
  const rank = m => priority.includes(m.id) ? priority.indexOf(m.id) : priority.length;
  for (const mark of [...marks].sort((a,b)=>rank(a)-rank(b))) {
    const x = mark.x/1000 + 4 - west;
    const y = north - 4 - mark.y/1000;
    let nearest, best = spacing*spacing;
    for (const group of groups) {
      const distance = (group.x-x)**2 + (group.y-y)**2;
      if (distance < best) {
        nearest = group;
        best = distance;
      }
    }
    if (nearest) nearest.marks.push(mark);
    else groups.push({x,y,marks:[mark]});
  }
  return groups;
}

export function mapDots(grid, viewport, marks, bounds, visit, choose) {
  const layer = document.createElement('div');
  layer.className = 'mapDots';
  grid.append(layer);
  const popup = document.createElement('div');
  popup.id = 'dotPopup';
  popup.hidden = true;
  document.body.append(popup);
  let anchor, open = false, scale = 0;
  function hide() {
    anchor?.removeAttribute('aria-expanded');
    anchor = null;
    open = false;
    popup.hidden = true;
    popup.replaceChildren();
  }
  function position() {
    const r = anchor.getBoundingClientRect();
    const x = r.left + r.width/2 - popup.offsetWidth/2;
    popup.style.left = Math.max(6, Math.min(x, innerWidth-popup.offsetWidth-6))+'px';
    const top = r.top-popup.offsetHeight-7;
    popup.style.top = (top>=6 ? top : Math.min(innerHeight-popup.offsetHeight-6,r.bottom+7))+'px';
  }
  function preview(button) {
    if (open) return;
    anchor = button;
    popup.removeAttribute('aria-label');
    popup.setAttribute('role','tooltip');
    popup.className = 'dotHint';
    popup.textContent = button.getAttribute('aria-label');
    popup.hidden = false;
    position();
  }
  function select(mark) {
    hide();
    visit(mark);
  }
  function showList(button, group) {
    if (open && button===anchor) return hide();
    hide();
    anchor = button;
    open = true;
    button.setAttribute('aria-expanded','true');
    popup.className = 'dotList';
    popup.setAttribute('role','group');
    popup.setAttribute('aria-label','Nearby landmarks');
    const heading = document.createElement('strong');
    heading.textContent = group.length===1 ? 'Landmark' : group.length+' landmarks';
    const tile = document.createElement('button');
    tile.textContent = 'Open '+group[0].tile;
    tile.onclick = () => { hide(); choose(group[0].tile); };
    const header = document.createElement('div');
    header.append(heading,tile);
    popup.append(header);
    const options = document.createElement('section');
    if (group.length>8) {
      const input = document.createElement('input');
      input.type = 'search';
      input.placeholder = 'Filter nearby landmarks';
      input.setAttribute('aria-label',input.placeholder);
      input.oninput = () => {
        const text = input.value.trim().toLowerCase();
        for (const item of options.children) item.hidden = !item.textContent.toLowerCase().includes(text);
        heading.textContent = options.querySelectorAll('button:not([hidden])').length+' of '+group.length;
        options.scrollTop = 0;
        position();
      };
      input.onkeydown = e=>{
        if (e.key==='Enter') options.querySelector('button:not([hidden])')?.click();
      };
      popup.append(input);
    }
    popup.append(options);
    const sorted = group.slice(1).sort((a,b)=>a.name.localeCompare(b.name,'en'));
    for (const mark of [group[0],...sorted]) {
      const option = document.createElement('button');
      option.textContent = mark.name;
      option.onclick = () => select(mark);
      options.append(option);
    }
    popup.hidden = false;
    popup.scrollTop = 0;
    position();
    options.firstElementChild.focus({preventScroll:true});
  }
  document.addEventListener('pointerdown', e=>{
    if (!popup.contains(e.target) && !anchor?.contains(e.target)) hide();
  }, true);
  document.addEventListener('focusin', e=>{
    if (open && !popup.contains(e.target) && e.target!==anchor) hide();
  });
  document.addEventListener('keydown', e=>{
    if (e.key==='Escape' && open) {
      e.stopPropagation();
      const button = anchor;
      hide();
      button.focus({preventScroll:true});
    }
  });
  viewport.addEventListener('scroll',hide);
  return function render(size) {
    hide();
    if (size===scale) return;
    scale = size;
    const {west,north,cols,rows} = bounds;
    const expanded = grid.closest('.expanded');
    const gap = expanded ? (matchMedia('(pointer: coarse)').matches ? 15 : 10) : 6;
    const groups = groupDots(marks,west,north,gap/size);
    const fragment = document.createDocumentFragment();
    for (const {x,y,marks:group} of groups) {
      const button = document.createElement('button');
      button.className = 'landmarkDot';
      button.style.left = x/cols*100+'%';
      button.style.top = y/rows*100+'%';
      const extra = group.length-1;
      button.dataset.count = group.length;
      button.dataset.landmark = group[0].id;
      button.setAttribute('aria-label',group[0].name+(extra ? ' · +'+extra+' nearby' : ''));
      button.onpointerenter = e=>{ if(e.pointerType!=='touch') preview(button); };
      button.onfocus = ()=>preview(button);
      button.onpointerleave = button.onblur = ()=>{ if (!open && anchor===button) hide(); };
      button.onclick = e=>{
        if (extra || e.pointerType==='touch') showList(button,group);
        else select(group[0]);
      };
      fragment.append(button);
    }
    layer.replaceChildren(fragment);
  };
}
