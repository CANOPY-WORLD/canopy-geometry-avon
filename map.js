import {heightRoute,showHeights} from './height-view.js?v=avon-heights-d1';
import {soilRoute,soilActive,soilSquare} from './soil-view.js?v=avon-soils-v21';
import {reachKey,reachFor,reachLabels,reachCard,nearbyChecks} from './reach-view.js?v=avon-soils-v21';
import {lineKey,bankLine,lineLabels,lineCard,revealLines,comparisonsFor} from './bank-lines.js?v=avon-lines-v20';
import {roadKey,roadFit,roadLabels,roadCard} from './road-fits.js?v=avon-profiles-v17';
import {bridgeJoin,joinKey,joinLabels,joinCard} from './bridge-water.js?v=avon-banks-v16';
import {basinLocation} from './saltford.js?v=avon-saltford-v08';
import {mappedWaterID} from './intermittent.js?v=avon-tides-v03';
import {seasonalNotice} from './survey.js?v=avon-lines-v20';
import {brookID,brookFor,brookLabels,brookNote} from './openings.js?v=avon-soils-v21';
import {mapDots} from './map-dots.js?v=avon-estuary21';
let renderDots;
import {gazetteer,buildingID,isPassage} from './locate.js?v=avon-tides-v03';
let searchAvon;
import {revealSourceLayer} from './drape.js?v=avon-soils-v21';
import {renderReport,pondNotice,traceNotice,flowNotice} from './report.js?v=avon-tides-v03';
import {bridgeEvidence} from './evidence.js?v=avon-estuary21';
import {initialRelief,prepare,verified} from './source.js?v=avon-tides-v03';
import {prepareCatalogue} from './landmarks.js?v=avon-heights-d1';
import {openCity} from './camera.js?v=avon-heights-d1';
const $ = id => document.getElementById(id);
let selectTile;
const placesByID=new Map();
// The catalogue is downloaded only for an identifier query.
let catalogue, hydroDescriptor;
function sourceKey(text) {
  const near=reachKey(text)||brookID(text)||joinKey(text)||roadKey(text)||lineKey(text);
  if(near)return near;
  const s=text.trim().toLowerCase().replace(/\s+v\d+$/,'')
    .replace(/^os openmap local /,'os_').replace(/^os open rivers /,'or_')
    .replace(/^(?:ea )?aims /,'ea_').replace(/^osm /,'osm_').replaceAll('-','');
  if(/^(?:defra_)?ukensw_(?:[a-z0-9]+_)?(?:tp|dp)[0-9]+$/.test(s))return 'defra_'+s.replace(/^defra_/,'').toUpperCase();
  if(/^ea_[0-9]+$/.test(s))return s;
  if(/^(?:osm_)?[wnr]\d+$/.test(s))return s.startsWith('osm_')?s:'osm_'+s;
  if(/^(?:(?:o[rs]|fit)_)?[a-f0-9]{32}$/.test(s))return s;
  return '';
}
async function findSource(text,update=true){
  const key=sourceKey(text);
  if(!key)return false;
  const input=$('findPlace');
  function problem(message){
    if(panel.classList.contains('expanded'))$('mapStatus').textContent=message;
    else {input.setCustomValidity(message); input.reportValidity();}
  }
  try {
    if(!catalogue)catalogue=verified(hydroDescriptor,hydroDescriptor.sha).then(JSON.parse);
    const index=await catalogue;
    const row=bankLine(key),reach=reachFor(key);
    const id=[reach?.way,row?.way,key,'or_'+key,'os_'+key,mappedWaterID(key)].find(candidate=>candidate&&Object.hasOwn(index,candidate));
    if(!id){
      const basin=basinLocation(key);
      if(basin){
        const tile='b_-7_2',kind='treatment';
        revealSourceLayer(kind);
        input.value='';input.setCustomValidity('');input.blur();
        choose(tile,false,{...basin,id:'record_'+key,kind,tile,place:true,source:key,span:104});
        if(update)setRoute('source-'+key);
        $('elevation').textContent='Saltford · '+basin.name;
        const summary=document.createElement('small'),note=document.createElement('small');
        summary.textContent=key+' · BNG E '+(380000+basin.x).toFixed(1)+' · N '+(170000+basin.y).toFixed(1)+' m';
        note.textContent='Select the rim or the inferred 2014 surface for evidence. Use Landmark models and Saltford 2014 to see both.';
        $('observed').replaceChildren(summary,note);
        $('probe').scrollTop=0;$('probe').hidden=false;
        return true;
      }
      if(await searchAvon.building(key,update))return true;
      if(key.startsWith('osm_w')&&await searchAvon.street(key.slice(4),update,true))return true;
      if(!update)showWhole();
      problem('No indexed water record, street anchor or building for this ID.');return true;
    }
    const [mx,my,z,kind,label,style,version,assessment]=index[id];
    const section=reach||row||bridgeJoin(id)||brookFor(id)||roadFit(id),[x,y]=section?.xy||[mx,my];
    revealSourceLayer(kind);
    revealLines(row,id);
    const tile='b_'+(Math.floor(x/1000)+4)+'_'+(Math.floor(y/1000)+4);
    input.value='';input.setCustomValidity('');input.blur();
    const sharedSpan=['osm_w673437079','osm_w912985733','osm_w85523488','osm_w85525221'].includes(id);
    const name=sharedSpan||id==='osm_w85523487'?'Avonmouth Bridge · M5':label||kind;
    const crossing=kind==='bridge'&&[...placesByID.values()].find(m=>m.plan?.includes(id));
    const spot={id:'record_'+(row||reach?key:id),name:reach?reach.brook+' · '+reach.label:name,x,y,z:reach?reach.height:row?row.ground:crossing?crossing.z:z,tile,kind,source:id,place:true,span:row?Math.max(74,row.length*1.9):(section||id==='osm_w29882361')?104:kind==='wastewater'?770:310};
    choose(tile,false,spot);
    if(update)setRoute('source-'+(row||reach?key:id));
    $('elevation').textContent=id.startsWith('ea_')?((label?label+' · ':'')+style):name===kind?kind:name+' · '+kind;
    const value=document.createElement('small');
    value.textContent=id.startsWith('defra_')?'Defra · Article 15':id+(version?' v'+version:'')+' · '+style;
    const xy=document.createElement('small');
    xy.textContent='BNG E '+(380000+x).toFixed(1)+' · N '+(170000+y).toFixed(1)+' m';
    $('observed').replaceChildren(value,xy);
    if(id.startsWith('ea_')){
      const details=document.createElement('small');
      details.textContent='EA AIMS · '+id.slice(3)+(kind==='eaoutlet'?' · A mapped outfall alone does not identify sewage discharge.':kind==='eaculvert'?' · Ground above a mapped culvert. No pipe depth is inferred.':' · Mapped asset location.');
      $('observed').append(details);
    }
    $('probe').scrollTop=0;
    if(reach){
      $('elevation').textContent=reach.brook+' · '+reach.ref;
      value.textContent=reach.fragment;
      reachCard($('observed'),reach,xy);
      $('layers').hidden=true;
      $('showLayers').setAttribute('aria-expanded','false');
      $('probe').hidden=false;
      return true;
    }
    renderReport($('observed'),id,hydroDescriptor.reported);
    pondNotice($('observed'),id,hydroDescriptor);
    seasonalNotice($('observed'),id);
    traceNotice($('observed'),id,hydroDescriptor);
    flowNotice($('observed'),id,hydroDescriptor);
    if(kind==='bridge' && !assessment?.length && cells.get(tile)?.button.dataset.inside==='false'){
      const note=document.createElement('small');
      note.textContent=crossing?'Mapped alignment. A fitted 3D deck is available under Landmark models and Bridges.':'Mapped crossing plan. No deck elevation is asserted here.';
      $('observed').append(note);
      if(crossing){
        const link=document.createElement('button');
        link.textContent='View '+crossing.name;
        link.onclick=()=>choose(crossing.tile,true,crossing);
        $('observed').append(link);
      }
    }
    nearbyChecks($('observed'),id);
    if(row)lineCard($('observed'),row.key);
    else comparisonsFor($('observed'),id);
    joinCard($('observed'),id);
    if(!roadCard($('observed'),id)&&!brookNote($('observed'),id)&&assessment?.length)$('observed').append(bridgeEvidence(assessment,id));
    else if(sharedSpan){
      const note=document.createElement('small');
      note.textContent='Shared span · osm_w85523487';
      $('observed').append(note,bridgeEvidence(index.osm_w85523487[7],'osm_w85523487'));
    }
    $('probe').hidden=false;
    return true;
  } catch(error) {
    catalogue=null;
    if(!update)showWhole();
    if(await searchAvon.building(key,update))return true;
    problem('The water index is unavailable. Please retry.');return true;
  }
}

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
  renderDots?.(size);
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
    button.dataset.id = c.id; button.dataset.inside=String(c.inside);button.dataset.terrain=String(c.terrainDelivered);
    button.style.gridArea = (north - c.y) + ' / ' + (c.x - west + 1);
    const local = c.terrainDelivered;
    button.style.setProperty('--tone', c.estuary ? '#25738c' : local ? '#185846' : c.inside ? '#abcab4' : '#d6d6ca');
    const label = c.id + ' · ' + (local ? (c.estuary?'Estuary terrain':'3D terrain')+(c.groups?' · '+c.groups+' buildings':'') : c.inside ? 'Reference · pending terrain' : 'EA reference only · outside project');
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
    [e + (4-west)*1000, (north-4)*1000 - n].join(' ')).join('L') ).join(''));
  river.append(path);
  const footprint = document.createElementNS(ns, 'polygon');
  footprint.id = 'footprint';
  river.append(footprint);
  nodes.append(river);
  // Callouts point to the indexed pivot. Pointer events stay on the cells.
  const places = [['bristol','Bristol','north'],['bath','Bath','south'],
    ['chippenham','Chippenham','north'],['frome','Frome','south'],['severn_m4','Severn','north']];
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
  const projectCount=records.filter(c=>c.inside).length;
  const terrainCount=records.filter(c=>c.terrainDelivered).length;
  const extension=records.filter(c=>c.estuary).length;
  const outside=records.filter(c=>!c.inside&&!c.estuary).length;
  const total=$('total');
  total.textContent=terrainCount.toLocaleString('en-GB')+' terrain tiles · '+projectCount.toLocaleString('en-GB')+' catchment · '+extension+' estuary';
  total.title=(projectCount+extension-terrainCount).toLocaleString('en-GB')+' pending · '+outside+' reference only · '+records.length.toLocaleString('en-GB')+' indexed';
  total.dataset.estuary=extension;total.dataset.project=projectCount;total.dataset.terrain=terrainCount;total.dataset.reference=outside;
  $('gridCounts').textContent=total.textContent+' · '+outside+' reference only';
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
  if(landmark?.local){
    for(const id of ['marksLayer',landmark.category==='bridge'?null:'housesLayer']){
      if(id&&!$(id).checked){$(id).checked=true;$(id).dispatchEvent(new Event('change',{bubbles:true}))}
    }
    if(landmark.category==='bridge')revealSourceLayer('bridge');
  }
  if(landmark?.id?.startsWith('report_')&&landmark.source)return findSource(landmark.source,update);
  const cell = cells.get(id);
  if (!cell) {
    $('mapStatus').textContent = 'Tile unavailable. Try b_-1_-2.';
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
  if (update) setRoute(landmark?'place-'+landmark.id:soilActive()?'soil-'+id:id);
  expand(false);
  describe(cell.button);
  selectTile(id, landmark);
  if(!landmark&&soilActive())soilSquare(id);
}

function setupSearch(meta,loadLandmarks) {
  const input = $('findPlace');
  const marks = new Map(meta.landmarks.map(m => [m.id,m]));
  const normalize = name => name.toLowerCase().replace(/[^a-z0-9]/g,'');
  const names = new Map(meta.landmarks.map(m => [normalize(m.name),m]));
  for(const mark of meta.landmarks.filter(m=>m.local||m.estuary))for(const label of mark.alias||[])names.set(normalize(label),mark);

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
  const issue=message=>{
    if(panel.classList.contains('expanded'))$('mapStatus').textContent=message;
    else{input.setCustomValidity(message);input.reportValidity()}
  };
  searchAvon=gazetteer(meta.search,(mark,update)=>{
    input.value='';input.setCustomValidity('');input.blur();
    const layer=mark.kind==='building'?$('housesLayer'):null;
    if(layer&&!layer.checked){layer.checked=true;layer.dispatchEvent(new Event('change',{bubbles:true}))}
    if(mark.kind==='passage'){
      revealSourceLayer('bridge');
      revealSourceLayer({streets:'road',tracks:'rail',paths:'walk'}[mark.layer]);
    }
    if(mark.kind==='street'){revealSourceLayer('road');revealSourceLayer('walk')}
    choose(mark.tile,false,mark);
    if(update)setRoute(mark.id);
    $('elevation').textContent=mark.name;
    const line=document.createElement('small');
    line.textContent=mark.tile+' · '+(mark.match?'Overlapping plan · '+mark.match:mark.kind==='street'?'OSM '+mark.id.slice(7)+' · street anchor':'Select a roof for its survey record.');
    if(mark.kind==='passage'){
      const provenance=mark.basis==='mapped'?'mapped':'estimated';
      line.textContent=mark.tile+' · '+mark.id+(mark.version?' v'+mark.version:'')+' · '+mark.width+' m '+provenance+' width · estimated grade';
    }
    $('observed').replaceChildren(line);
    $('probe').hidden=false;
  },issue);
  reachLabels($('placesList'));reachLabels($('placeMap'));
  brookLabels($('placesList'));brookLabels($('placeMap'));
  joinLabels($('placesList'));joinLabels($('placeMap'));
  roadLabels($('placesList'));roadLabels($('placeMap'));
  lineLabels($('placesList'));lineLabels($('placeMap'));
  searchAvon.suggest(input,$('placesList'));
  searchAvon.suggest($('tileID'),$('placeMap'));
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
    if(reachKey(input.value)||brookID(input.value)||joinKey(input.value)||roadKey(input.value)){await findSource(input.value);return}
    await expandSearch();
    if(/ · w[0-9]+$/.test(input.value)){await searchAvon.street(input.value);return}
    visit(names.get(normalize(input.value)));
  };
  input.onkeydown = async e => {
    if (e.key !== 'Enter') return;
    const id = input.value.trim().toLowerCase();
    if(isPassage(id)){
      e.preventDefault();if(!await searchAvon.street(id))issue('No crossing with this ID.');return;
    }
    if(/^(?:bld_|building[ -]|ov_)/.test(id)&&buildingID(id)){
      e.preventDefault();if(!await searchAvon.building(id))issue('No building with this ID.');return;
    }
    if(sourceKey(id)){e.preventDefault();await findSource(id);return}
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
    if(names.has(key)){visit(names.get(key));return}
    if(await searchAvon.street(id,true,true))return;
    const mark = key && meta.landmarks.find(m => normalize(m.name).includes(key));
    if (mark) visit(mark);
    else {
      if(await searchAvon.street(id))return;
      input.setCustomValidity('Choose a place, a street, a building ID or a tile such as b_-1_-2.');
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
  const point=/^soil-at-([0-9]{6})-([0-9]{6})$/.exec(id);
  if(point){
    const e=Number(point[1])+.5,n=Number(point[2])+.5;
    const tile='b_'+(Math.floor(e/1000)-376)+'_'+(Math.floor(n/1000)-166);
    if(cells.has(tile)){
      soilRoute();
      $('layers').hidden=true;$('showLayers').setAttribute('aria-expanded','false');
      choose(tile,false,{id,place:true,x:e-380000,y:n-170000,span:205,inclination:.08});
      soilSquare(tile,[e,n]);
      return;
    }
  }
  const fit=/^estimate-(osm_w(?:1082556578|40391248|111761202))(?:-(2016|2005))?$/.exec(id);
  if(fit&&(!fit[2]||fit[1]==='osm_w1082556578')){
    $('camFits').checked=true;
    if(fit[1]==='osm_w1082556578')$('camView').value=fit[2]||'0';
    $('layers').querySelector('[value=bridge]').checked=true;
    $('camFits').dispatchEvent(new Event('change',{bubbles:true}));
    return findSource(fit[1],false);
  }
  if(id==='soil'||id.startsWith('soil-b_')&&cells.has(id.slice(5))){
    soilRoute();
    $('layers').hidden=true;$('showLayers').setAttribute('aria-expanded','false');
    return id==='soil'?showWhole():choose(id.slice(5),false);
  }
  if (!id || id === 'whole') return showWhole();
  if(id.startsWith('source-')&&sourceKey(id.slice(7)))return findSource(id.slice(7),false);
  if(isPassage(id))return searchAvon.street(id,false).then(ok=>{if(!ok)showWhole()});
  if(id.startsWith('street-')||id.startsWith('building-')){
    const lookup=id.startsWith('street-')?searchAvon.street:searchAvon.building;
    return lookup(id,false).then(ok=>{if(!ok)showWhole()});
  }
  const sample=heightRoute(id);
  if(sample){
    const mark=placesByID.get(sample.key);
    if(mark?.local&&mark.proof){
      choose(mark.tile,false,mark);
      return showHeights(mark,sample.point);
    }
  }
  if(id.startsWith('place-')){
    const place=placesByID.get(id.slice(6));
    if(place)return choose(place.tile,false,place);
  }
  if (cells.has(id)) choose(id,false);
  else showWhole();
  if (id === 'map') expand(true);
}

async function start() {
  try {
    const status=verified('status.json');
    prepare('viewer/engine.js');
    prepare('viewer/finishes.js');
    prepare('coverage.json');
    prepareCatalogue();
    prepare(initialRelief,initialRelief.sha);
    const meta = JSON.parse(await status);
    const west = Math.min(...meta.cells.map(c=>c.x));
    const north = Math.max(...meta.cells.map(c=>c.y))+1;
    const city = await openCity(meta, corners => {
      $('footprint').setAttribute('points',corners.map(([x,y]) =>
        [x+(4-west)*1000,(north-4)*1000-y].join(',')).join(' '));
    }, choose);
    selectTile = city.select;
    hydroDescriptor=meta.hydro;
    draw(meta);
    const local=meta.landmarks.filter(m=>m.local);
    if(local.length){
      const visit=m=>choose(m.tile,true,m);
      renderDots=mapDots(grid,viewport,local,{west,north,cols,rows},visit,choose);
      if(size)renderDots(size);
    }
    for(const mark of meta.landmarks)placesByID.set(mark.id,mark);
    setupSearch(meta,city.loadLandmarks);
    const extra=$('placeMap');
    for(const m of meta.landmarks)extra.append(new Option(m.tile,m.name));
    const mapInput=$('tileID');
    async function findTile(){
      const term=mapInput.value.trim().toLowerCase();
      if(sourceKey(term))return findSource(term);
      if(buildingID(term)&&await searchAvon.building(term))return;
      const id=term.replace(/^(?!b_)/,'b_');
      if(!cells.has(id)&&!meta.landmarks.some(m=>m.name.toLowerCase()===term)&&await searchAvon.street(term,true,true))return;
      const mark=meta.landmarks.find(m=>m.local&&m.name.toLowerCase()===term)||meta.landmarks.find(m=>m.name.toLowerCase()===term)||
                 (term&&meta.landmarks.find(m=>m.name.toLowerCase().includes(term)));
      if(cells.has(id))choose(id);
      else if(mark)choose(mark.tile,true,mark);
      else if(!await searchAvon.street(term))$('mapStatus').textContent='No matching tile, place, building or street.';
    }
    $('goTile').onclick=findTile;
    mapInput.onchange=()=>{if(reachKey(mapInput.value)||brookID(mapInput.value)||joinKey(mapInput.value)||roadKey(mapInput.value)||/ · w[0-9]+$/.test(mapInput.value)||meta.landmarks.some(m=>m.name===mapInput.value))findTile()};
    $('whole').onclick = () => {
      setRoute(soilActive()?'soil':'whole');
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
