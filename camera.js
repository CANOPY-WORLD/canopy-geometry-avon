import {renderReport,pondNotice,traceNotice,flowNotice} from './report.js?v=be45d66a5cae';
import {bridgeEvidence} from './evidence.js?v=be45d66a5cae';
import {drapedMaterial,freeDrape,updateLayers,repaint,datum,identify,spanMesh,pickTerrain} from './drape.js?v=be45d66a5cae';
import {verified, loadModule} from './source.js?v=be45d66a5cae';
import {createBlend} from './blend.js?v=be45d66a5cae';
import {createSheets} from './sheets.js?v=be45d66a5cae';
import {overview} from './overview.js?v=be45d66a5cae';
import {visibleCells} from './viewport.js?v=be45d66a5cae';
import {drawPins} from './overview.js?v=be45d66a5cae';

const $ = id => document.getElementById(id);
const clamp = (v,min,max) => Math.max(min,Math.min(v,max));

export async function openCity(meta, onView, choose) {
  const [engine, finishes, exclusions] = await Promise.all([
    verified('viewer/engine.js'), verified('viewer/finishes.js'), JSON.stringify(meta.exclusions || {})
  ]);
  await loadModule(finishes);
  const {THREE:T, OrbitControls, finish, locations} = await loadModule(engine);
  const canvas = $('cityCanvas');
  const renderer = new T.WebGLRenderer({canvas,antialias:true});
  renderer.setClearColor(0xeaece2);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1,1,1,-1,1,36000);
  camera.up.set(0,0,1);
  const controls = new OrbitControls(camera,canvas);
  controls.screenSpacePanning = false;
  controls.minPolarAngle = 0.01;
  controls.maxPolarAngle = 1.07;
  controls.mouseButtons.LEFT = T.MOUSE.PAN;
  controls.mouseButtons.RIGHT = T.MOUSE.ROTATE;
  controls.touches.ONE = T.TOUCH.PAN;
  controls.touches.TWO = T.TOUCH.DOLLY_ROTATE;
  const target = controls.target;
  const sun = new T.DirectionalLight(0xfff6e7,2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.bias = -0.0002;
  const sky = new T.HemisphereLight(0xfffcfa,0xc9d9e9,1.95);
  sky.position.set(0,0,1);
  scene.add(sun,sun.target,sky);
  const materials = {
    mass:new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),
    surface:new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),
    prop:new T.MeshStandardMaterial({roughness:.92}),
    foliage:new T.MeshStandardMaterial({flatShading:true}),
    single:new T.MeshLambertMaterial({vertexColors:true}),
    repeat:new T.MeshLambertMaterial()
  };
  let width, height, drawID, timer, focus, landmark, view, initialized = false;
  const cells = new Map(meta.cells.map(c => [c.id,c]));
  const claims = new Map();
  for (const [name, mapping] of Object.entries(JSON.parse(exclusions))) {
    for (const [id, ids] of Object.entries(mapping)) {
      if (!claims.has(id)) claims.set(id,[]);
      for (const group of ids) claims.get(id).push([group,name]);
    }
  }

  const localIDs = new Set(meta.landmarks.filter(m=>!m.place).map(m=>m.id));
  async function loadLandmarks() { return localIDs; }

  let wanted = new Map();
  const loaded = new Map(), pending = new Set(), failed = new Set();
  const workers = [{}, {}, {}];
  function remove(id) {
    const old = loaded.get(id);
    if (!old) return;
    scene.remove(old);
    for (const mesh of old.children) {
      freeDrape(mesh.material);
      mesh.geometry.dispose();
      if (mesh.isInstancedMesh) mesh.dispose();
    }
    loaded.delete(id);
  }
  function install(job, payload) {
    const node = new T.Group();
    node.position.fromArray(payload.offset);
    node.userData.mode = job.mode;
    for (const part of payload.parts) {
      const geometry = new T.BufferGeometry();
      for (const key of ['position','normal','color','uv']) {
        const values = part[key];
        if (values) geometry.setAttribute(key,new T.BufferAttribute(values,key==='uv'?2:3,values.BYTES_PER_ELEMENT===1));
      }
      if (part.index) geometry.setIndex(new T.BufferAttribute(part.index,1));
      const material = payload.drape ? drapedMaterial(T,payload.drape) : part.type==='finish' ? finish(part.style) : materials[part.type];
      let mesh;
      if (part.matrix) {
        mesh = new T.InstancedMesh(geometry,material,part.matrix.length/16);
        mesh.instanceMatrix.array.set(part.matrix);
        mesh.instanceColor = new T.InstancedBufferAttribute(part.tints,3);
      } else mesh = new T.Mesh(geometry,material);
      mesh.userData.replacement = part.replacement;
      mesh.receiveShadow = true;
      mesh.castShadow = !job.surface && (!job.street || part.type==='foliage');
      node.add(mesh);
    }
    if(payload.drape?.decks.length)node.add(spanMesh(T,payload.drape));
    remove(job.key);
    loaded.set(job.key,node);
    scene.add(node);
    if(payload.drape) refreshHeight();
  }
  function complete(slot, data) {
    const job = slot.job;
    slot.job = null;
    pending.delete(job.key);
    if (wanted.get(job.key)?.mode === job.mode) {
      try {
        if (data.error) throw Error(data.error);
        install(job,data);
      } catch (error) {
        failed.add(job.key);
        console.warn(job.key,error);
      }
    }
    dispatch();
    draw();
  }
  function dispatch() {
    for (const slot of workers) {
      if (slot.job) continue;
      const job = [...wanted.values()].find(j => !pending.has(j.key) && !failed.has(j.key)
        && loaded.get(j.key)?.userData.mode !== j.mode);
      if (!job) break;
      // Reclaim the module cache as the user travels across the catchment.
      if (!slot.worker || slot.runs >= 48) {
        slot.worker?.terminate();
        slot.worker = new Worker(new URL('./tiles.js?v=be45d66a5cae',import.meta.url),{type:'module'});
        slot.runs = 0;
        slot.worker.onmessage = e => complete(slot,e.data);
        slot.worker.onerror = e => {
          slot.worker.terminate();
          slot.worker = null;
          if (slot.job) complete(slot,{error:e.message});
        };
      }
      slot.job = job;
      pending.add(job.key);
      slot.runs++;
      slot.worker.postMessage(job);
    }
  }

  const blend = createBlend(T,renderer);
  const overviewScene = new T.Scene();
  // Navigation operates in ENU as in London. The render boundary rotates both
  // world roots and the draw camera by -90° around E: (E,N,U) -> (E,U,-N).
  const orient = new T.Matrix4().makeRotationX(-Math.PI/2);
  const displayCamera = camera.clone();
  scene.rotation.x=overviewScene.rotation.x=-Math.PI/2;
  updateLayers(meta.hydro);
  function fieldAt(x,y) {
    const id='land:b_'+(Math.floor(x/1000)+4)+'_'+(Math.floor(y/1000)+4);
    return loaded.get(id)?.children[0]?.material.userData.drape;
  }
  function refreshHeight(){
    const d=fieldAt(target.x,target.y);
    if(!d || view?.regional)return;
    const h=datum(d,target.x,target.y);
    if(Math.abs(h-target.z)<.01)return;
    camera.position.z+=h-target.z;target.z=h;
    camera.updateMatrixWorld();ground.constant=-h;
  }
  $('showLayers').onclick=()=>{
    const p=$('layers');p.hidden=!p.hidden;
    $('showLayers').setAttribute('aria-expanded',String(!p.hidden));
    if(!p.hidden)$('probe').hidden=true;
  };
  $('layers').onchange=()=>{
    updateLayers();
    for(const node of loaded.values())for(const mesh of node.children){
      repaint(mesh.material);
      if(mesh.material.userData.span)mesh.visible=$('layers').querySelector('[value="bridge"]').checked;
    }
    $('probe').hidden=true;
    draw();
  };
  $('closeProbe').onclick=()=>$('probe').hidden=true;
  $('topView').onclick=()=>{
    stopZoom();
    camera.position.set(0,-.01,1).normalize().multiplyScalar(14000).add(target);
    controls.update();changed(true);
  };
  let click;
  canvas.addEventListener('pointerdown',e=>{
    click=!view?.regional&&e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null;
  });
  canvas.addEventListener('pointercancel',()=>{click=null});
  canvas.addEventListener('click',e=>{
    if(click===null||view?.regional||e.button!==0||(click&&Math.hypot(e.clientX-click[0],e.clientY-click[1])>4))return;
    click=undefined;
    const box=canvas.getBoundingClientRect();
    const nx=2*(e.clientX-box.left)/box.width-1, ny=1-2*(e.clientY-box.top)/box.height;
    const scan=new T.Raycaster();
    scan.setFromCamera({x:nx,y:ny},displayCamera);
    const surfaces=[...loaded.values()].map(g=>g.children[0]).filter(m=>m?.material?.userData.drape);
    const spans=[...loaded.values()].flatMap(g=>g.children.filter(m=>m.material?.userData?.span&&m.visible));
    let hit=pickTerrain(T,scan,surfaces);
    const crossing=scan.intersectObjects(spans,false)[0];
    if(crossing&&(!hit||crossing.distance<hit.distance))hit=crossing;
    let span,deckHeight;
    if(hit?.object.material.userData.span){
      span=hit.object.userData.ids[hit.faceIndex];
      deckHeight=hit.point.y;
      const down=new T.Raycaster(new T.Vector3(hit.point.x,750,hit.point.z),new T.Vector3(0,-1,0));
      hit=pickTerrain(T,down,surfaces);
    }
    if(!hit){$('probe').hidden=true;return}
    const {x,y:h,z}=hit.point,y=-z,d=hit.object.material.userData.drape;
    const matches=identify(d,x,y,Math.min(8,Math.max(.6,4/camera.zoom)),span);
    $('elevation').textContent=h.toFixed(2)+' m ODN · terrain';
    const targetBox=$('observed');targetBox.replaceChildren();
    const info=document.createElement('small');
    info.textContent='BNG E '+(x+380000).toFixed(1)+' · N '+(y+170000).toFixed(1)+' m · '+d.spacing+' m mesh'+(d.spacing===2?' + 1 m inserts':'');
    targetBox.append(info);
    if(d.spacing>2){
      const note=document.createElement('small');
      note.textContent='Generalised relief · zoom in for a finer elevation';
      targetBox.append(note);
    }
    const tileID='b_'+(d.e/1000+4)+'_'+(d.n/1000+4);
    const audit=cells.get(tileID)?.survey;
    if(audit){
      const item=document.createElement('details'),summary=document.createElement('summary');
      item.className='survey-check';item.dataset.tile=tileID;
      item.dataset.result=audit.review?'review':audit.n?'paired':'unpaired';
      summary.textContent=tileID+' · '+(audit.review?'Survey dates disagree':audit.n?'Two-date terrain check':'No paired terrain sample');
      item.append(summary);
      const add=text=>{const line=document.createElement('small');line.textContent=text;item.append(line)};
      add('Display estimate from the EA 2022 bare-ground composite. Survey comparisons are tile-wide.');
      if(audit.n){
        add(audit.n.toLocaleString('en-GB')+' grid samples · '+audit.median.toFixed(2)+' m median absolute difference · '+audit.pct.toFixed(2)+'% over 2 m');
        if(audit.dateOnly)add(audit.dateOnly+' pairs rely on dates without both project identifiers.');
        if(audit.review){
          const [hits,context]=audit.quarry?[audit.quarry,'quarry areas']:[audit.wood,'woodland'];
          add(hits+' of '+audit.over2m+' large differences fall in mapped '+context+'. Treat present ground height as uncertain.');
        }
      }else add('There is no common 25 m sample from two eligible surveys for this square.');
      const link=document.createElement('a');link.href='docs/checks.csv';link.textContent='Download tile checks (CSV)';link.download='avon-terrain-checks.csv';item.append(link);
      targetBox.append(item);
    }
    if(span){
      const note=document.createElement('div');
      note.textContent='Inferred deck · approx. '+deckHeight.toFixed(1)+' m ODN';
      targetBox.append(note);
      const check=d.decks.find(row=>row[0]===span)?.[4];
      if(check?.length)targetBox.append(bridgeEvidence(check,span));
    }
    for(const {title,provider,style,code} of matches){
      if(code.startsWith('defra_')){
        renderReport(targetBox,code,meta.hydro.reported);
        continue;
      }
      const block=document.createElement('div'),citation=document.createElement('small');
      block.textContent=title+(style?' · '+style.replaceAll('_',' '):'');
      citation.textContent=provider;block.append(citation);targetBox.append(block);
      pondNotice(block,code,meta.hydro);
      traceNotice(block,code,meta.hydro);
      flowNotice(block,code,meta.hydro);
    }
    $('probe').hidden=false;
    if(!$('layers').hidden)$('showLayers').click();
  });

  overviewScene.add(sun.clone(),sky.clone());
  const backdrop = new T.Group();
  scene.add(backdrop);
  const sheets = meta.sheets ? createSheets(T,backdrop,draw) : {update(){},render(){return true;}};
  let city, opening, fitting = false;
  function loadCity() {
    if (city || opening) return;
    opening = overview(T, width < 700 || renderer.capabilities.maxTextureSize < 6300, meta)
      .then(group => {
        city = group;
        sheets.useRelief?.(group.userData.relief);
        overviewScene.add(city);
        backdrop.add(city.getObjectByName('ground'));
        if (view.regional) for (const id of loaded.keys()) remove(id);
      }).catch(error => {
        console.warn(error);
        failed.add('overview');
      }).finally(() => { opening = null; draw(); });
  }

  function plan() {
    const queue = [];
    const visible = visibleCells(meta.cells,view.corners);
    if(!view.regional){
      // Include raised cells just outside the intersection with the navigation plane.
      const have=new Set(visible.map(c=>c.id));
      const dx=(camera.position.x-target.x)/(camera.position.z-target.z);
      const dy=(camera.position.y-target.y)/(camera.position.z-target.z);
      const xx=view.corners.map(p=>p[0]), yy=view.corners.map(p=>p[1]);
      const w=Math.min(...xx),e=Math.max(...xx),s=Math.min(...yy),n=Math.max(...yy);
      for(const c of meta.cells){
        if(!c.terrain||have.has(c.id))continue;
        const lo=c.low-target.z,hi=c.high-target.z;
        const x=c.x*1000-3500,y=c.y*1000-3500;
        if(x+500>=w+Math.min(lo*dx,hi*dx)&&x-500<=e+Math.max(lo*dx,hi*dx)&&
           y+500>=s+Math.min(lo*dy,hi*dy)&&y-500<=n+Math.max(lo*dy,hi*dy))visible.push(c);
      }
    }
    canvas.dataset.terrain=visible.filter(c=>c.terrain).length;
    sheets.update(view.span < view.far && view.span > view.limit*.48 ? visible.filter(c=>c.terrain) : []);
    if (!failed.has('overview')) loadCity();
    if (view.regional) {
      if (city) {
        for (const id of loaded.keys()) remove(id);
      }
      wanted.clear();
      for (const id of failed) if (id !== 'overview') failed.delete(id);
      canvas.dataset.cells = visible.length;
      draw();
      return;
    }
    const ids = new Set(visible.map(c => c.id));
    const distance = (x,y) => Math.hypot(target.x-x,target.y-y);
    const close = view.span < 1750;
    for (const c of visible) {
      if (c.status === "reference") continue;
      const d = distance(c.x*1000-3500,c.y*1000-3500);
      const detail = close && d < 860;
      const add = (key,mode,priority,options) =>
        queue.push({key,mode,priority,x:c.x,y:c.y,...options});
      const spacing=view.span<1450&&d<1500?2:view.span<2900&&d<2050?4:view.span<4500?10:20;
      if (c.realm) add('land:'+c.id,'land'+spacing,d,{surface:true,file:c.realm,sha:c.realmSha,
        terrain:c.terrain,terrainSha:c.terrainSha,terrainBytes:c.terrainBytes,spacing});
      if (c.status !== 'empty') {
        const hide = claims.get(c.id)||[];
        add(c.id,detail?'detail':'base',d+180,{...c,detail,hide});
      }
      if (c.details && (close || (view.span < 4200 && d < 1200))) {
        add('street:'+c.id,'street',d+550,{street:true,file:c.details,sha:c.detailsSha});
      }
    }
    for (const mark of meta.landmarks) {
      if (mark.place) continue;
      const d = distance(mark.x,mark.y);
      const b = locations[mark.id]?.bounds;
      const intersects = mark.core ? ids.has(mark.tile) : mark.geometryTiles.some(t => ids.has(t));
      const near = d < (close ? 1500 : 800);
      if (!intersects && !(mark.core && near && b)) continue;
      // Keep base buildings at broad scales and outside the camera neighbourhood.
      if (mark.local && !mark.fallback && (view.span > 4200 || d > 850)) continue;
      if (mark.core && !near && view.span > 2100) continue;
      queue.push({...mark, key:mark.id, mode:'icon', icon:true, priority:d+450});
    }
    wanted = new Map(queue.sort((a,b)=>a.priority-b.priority).map(j=>[j.key,j]));
    for (const id of loaded.keys()) if (!wanted.has(id)) remove(id);
    for (const id of failed) if (!wanted.has(id)) failed.delete(id);
    canvas.dataset.cells = visible.length;
    dispatch();
    draw();
  }

  function draw() {
    if (drawID) return;
    drawID = requestAnimationFrame(() => {
      drawID = 0;
      for (const node of loaded.values())
        for (const m of node.children) if (m.userData.replacement) m.visible = !loaded.has(m.userData.replacement);
      const shadows = view.span < 3800;
      sun.castShadow = shadows;
      if (shadows) {
        sun.target.position.copy(target);
        sun.position.copy(target).add(new T.Vector3(-1000,-1400,2350));
        const r = Math.max(240,view.span*.72);
        Object.assign(sun.shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:1,far:6000});
        sun.shadow.camera.updateProjectionMatrix();
        renderer.shadowMap.needsUpdate = true;
      }
      const far = view.far;
      drawPins(T, camera, meta, view, focus);
      const sharp = sheets.render(clamp((far-view.span)/(far*.23),0,1));
      const t = city ? clamp((view.span/view.limit-.78)/.22,0,1) : 0;
      const opacity = t*t*(3-2*t);
      // The same ground fills gaps under district tiles while they stream.
      displayCamera.copy(camera);
      displayCamera.applyMatrix4(orient);
      displayCamera.updateMatrixWorld();
      // Orthographic depth bias for the backdrop only. Shifting along the
      // sightline preserves every projected coordinate while keeping the
      // coarse interpolation behind the loaded near terrain.
      camera.getWorldDirection(backdrop.position).multiplyScalar(920);
      blend(scene,overviewScene,displayCamera,opacity,backdrop);
      const complete = [...wanted.values()].filter(j => loaded.get(j.key)?.userData.mode===j.mode).length;
      const ready = !timer && !motion && (view.regional ? !!city && sharp : !!city && complete===wanted.size);
      canvas.dataset.state = failed.size?'error':ready?'ready':'loading';
      $('progress').textContent = failed.size ? failed.size+' unavailable' :
        view.regional ? (city ? (sharp ? meta.active.toLocaleString('en-GB')+' terrain tiles · Overview' : 'Refining map…') : 'Opening overview…') :
        ready ? (cells.get(focus)?.inside===false?'EA reference only · outside project':Number(canvas.dataset.terrain)?canvas.dataset.terrain+' terrain tiles in view':cells.has(focus)&&!cells.get(focus).terrainDelivered?'Project tile · terrain pending':'No terrain in view') : 'Loading '+complete+' / '+wanted.size;
      $('retry').hidden = !failed.size;
    });
  }

  const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0,0,1),0);
  function point(x,y) {
    ray.setFromCamera({x,y},camera);
    return ray.ray.intersectPlane(ground,new T.Vector3());
  }
  function changed(immediate = false) {
    if (!initialized) return;
    canvas.dataset.state = 'loading';
    const tx=clamp(target.x,-32000,34000),ty=clamp(target.y,-36000,32000);
    const surface=fieldAt(tx,ty);
    const z=surface && !fitting ? datum(surface,tx,ty) : fitting || !surface ? 0 : target.z;
    const shift=new T.Vector3(tx,ty,z).sub(target);
    ground.constant=-z;
    target.add(shift);
    camera.position.add(shift);
    controls.minZoom = Math.min(width/90000,height/88000);
    controls.maxZoom = height/46;
    camera.zoom = clamp(camera.zoom,controls.minZoom,controls.maxZoom);
    const w = width/camera.zoom, h = height/camera.zoom/Math.cos(controls.getPolarAngle());
    const limit = width < 700 ? 4800 : 6500;
    const regional = Math.max(w,h) > limit;
    // A tilted city can extend behind a district-scale camera.
    const distance = Math.max(14000, h*.55+2000);
    camera.position.sub(target).setLength(distance).add(target);
    camera.far = distance*2+8000;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const corners = [[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y]) => point(x,y).toArray().slice(0,2));
    const switched = view?.regional !== regional;
    view = {corners,span:Math.max(w,h),regional,limit,far:width < 700 ? 9000 : 13500};
    canvas.dataset.mode = regional ? 'overview' : 'district';
    $('layerHint').textContent=regional?'Zoom into a 3D tile to change its water layers.':'Click the ground for elevation and source IDs.';
    for(const input of $('layers').querySelectorAll('input'))input.disabled=regional&&!['grid','border'].includes(input.value);
    if(regional)$('probe').hidden=true;
    $('whole').setAttribute('aria-pressed',String(fitting));
    onView(corners,w,h);
    $('extent').textContent = (w/1000).toFixed(2)+' × '+(h/1000).toFixed(2)+' km';
    $('wider').disabled = camera.zoom <= controls.minZoom;
    $('closer').disabled = camera.zoom >= controls.maxZoom;
    if (immediate || switched) {
      clearTimeout(timer);
      timer = 0;
      plan();
    } else if (!timer) timer = setTimeout(() => { timer = 0; plan(); },120);
    draw();
  }
  function resize() {
    stopZoom();
    const scale = height ? height/camera.zoom : 0;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(width,height,false);
    Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
    if (fitting) return fitCity();
    if (scale) camera.zoom = height/scale;
    changed(true);
  }
  function select(id, mark, reset = false) {
    stopZoom();
    if (id === 'whole') { focus = id; return fitCity(); }
    fitting = false;
    const c = cells.get(id);
    if (!c) return;
    $('probe').hidden=true;
    focus = id;
    landmark = mark;
    const delta = new T.Vector3(mark?.x ?? c.x*1000-3500,mark?.y ?? c.y*1000-3500,mark?.z ?? c.z ?? 0).sub(target);
    target.add(delta);
    const districtZoom = Math.max(Math.min(height/2200,width/2250),
      Math.max(width,height/Math.cos(.55))/(width < 700 ? 4600 : 6300));
    if (reset || mark || !initialized || view?.regional) {
      camera.position.set(0,-Math.sin(.55),Math.cos(.55)).multiplyScalar(14000).add(target);
      if (mark?.span) camera.zoom = Math.max(Math.min(width,height)/mark.span,Math.max(width,height/Math.cos(.55))/(width<700?4300:6000));
      else if (mark && !mark.place) {
        const b = locations[mark.id]?.bounds;
        const scale = b ? Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2]) : 260;
        camera.zoom = Math.min(width,height)/Math.max(180,scale*1.9);
      } else camera.zoom = districtZoom;
    } else {
      camera.position.add(delta);
      camera.zoom = Math.min(camera.zoom,districtZoom);
    }
    controls.update();
    initialized = true;
    changed(true);
  }
  function fitCity() {
    initialized = false;
    fitting = true;
    focus = 'whole';
    landmark = null;
    target.set(1000,-2000,0);
    camera.position.set(0,-Math.sin(.55),Math.cos(.55)).multiplyScalar(40000).add(target);
    controls.minZoom = Math.min(width/90000,height/88000);
    camera.zoom = Math.min(width/78000,height/71000);
    controls.update();
    initialized = true;
    changed(true);
  }
  // Animate in log space for a constant relative scale per step. The ground
  // point under the cursor stays fixed even with a rotated, tilted camera.
  let motion, frame;
  function stopZoom() {
    cancelAnimationFrame(frame);
    motion = null;
  }
  function zoom(factor, x = 0, y = 0) {
    if (!initialized) return;
    fitting = false;
    const goal = clamp((motion?.goal ?? camera.zoom)*factor,controls.minZoom,controls.maxZoom);
    if (!motion && goal===camera.zoom) return;
    const running = !!motion;
    motion = {goal,x,y};
    if (running) return;
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let then = performance.now();
    function step(now) {
      const {goal,x,y} = motion;
      const initial = camera.zoom;
      const anchor = point(x,y).sub(target);
      const logDelta = Math.log(goal/initial);
      const fraction = 1-Math.exp(-clamp(now-then,8,50)/48);
      then = now;
      const done = instant || Math.abs(logDelta)<.002;
      camera.zoom = done ? goal : initial*Math.exp(logDelta*fraction);
      anchor.multiplyScalar(1-initial/camera.zoom);
      target.add(anchor);
      camera.position.add(anchor);
      changed(done);
      if (done) motion = null;
      else frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    e.stopImmediatePropagation();
    const rect = canvas.getBoundingClientRect();
    const unit = e.deltaMode===1 ? 16 : e.deltaMode===2 ? height : 1;
    const amount = clamp(e.deltaY*unit*(e.ctrlKey ? .009 : .00165),-.28,.28);
    zoom(Math.exp(-amount),2*(e.clientX-rect.left)/width-1,1-2*(e.clientY-rect.top)/height);
  },{capture:true,passive:false});
  controls.addEventListener('start',stopZoom);
  controls.addEventListener('change',() => {
    if (initialized) fitting = false;
    changed();
  });
  controls.addEventListener('end',() => changed(true));
  window.addEventListener('surface-ready',draw);
  let down;
  canvas.addEventListener('pointerdown',e => {
    down = e.isPrimary && e.button===0 && view?.regional ? [e.clientX,e.clientY] : null;
  });
  canvas.addEventListener('pointercancel',() => { down = null; });
  canvas.addEventListener('pointermove',e => {
    if (down && Math.hypot(e.clientX-down[0],e.clientY-down[1])>5) down = null;
  });
  canvas.addEventListener('pointerup',e => {
    if (!down || !view.regional || Math.hypot(e.clientX-down[0],e.clientY-down[1])>5) return;
    down = null;
    const box = canvas.getBoundingClientRect();
    const hit = point(2*(e.clientX-box.left)/width-1,1-2*(e.clientY-box.top)/height);
    const id = 'b_'+(Math.floor(hit.x/1000)+4)+'_'+(Math.floor(hit.y/1000)+4);
    if (cells.has(id)) choose(id);
  });
  canvas.addEventListener('dblclick', e => {
    const box = canvas.getBoundingClientRect();
    const hit = point(2*(e.clientX-box.left)/width-1,1-2*(e.clientY-box.top)/height);
    camera.position.add(hit.clone().sub(target));
    target.copy(hit);
    zoom(1.75);
  });
  $('closer').onclick = () => zoom(1.22);
  $('wider').onclick = () => zoom(1/1.22);
  $('resetView').onclick = () => select(focus,landmark,true);
  $('retry').onclick = () => { failed.clear(); plan(); };
  $('north').onclick = () => {
    stopZoom();
    const angle = controls.getPolarAngle();
    camera.position.set(0,-Math.sin(angle),Math.cos(angle)).multiplyScalar(14000).add(target);
    controls.update();
    changed(true);
  };
  window.addEventListener('keydown', e => {
    if (!initialized || $('atlasFrame').inert || e.target.matches('input,button,a') || e.ctrlKey || e.metaKey || e.altKey) return;
    const dir = {arrowup:[0,1],w:[0,1],arrowdown:[0,-1],s:[0,-1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[e.key.toLowerCase()];
    if (!dir) return;
    e.preventDefault();
    stopZoom();
    const right = new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0);
    const delta = new T.Vector3(-right.y,right.x,0).multiplyScalar(dir[1]).addScaledVector(right,dir[0]);
    delta.multiplyScalar(height/camera.zoom*.065);
    camera.position.add(delta);
    target.add(delta);
    controls.update();
  });
  $('gridLayer').onchange = $('borderLayer').onchange = draw;
  resize();
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('pagehide', e => {
    if (!e.persisted) for (const slot of workers) slot.worker?.terminate();
  });
  return {select,loadLandmarks};
}
