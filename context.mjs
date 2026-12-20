// ENU map coordinates in metres. The display scene may rotate north to -Z.
const palette = ['#d93539','#239963','#2860cc','#e2a039'];
export function northAngle(right, up) {
  return Math.atan2(right, up) * 180 / Math.PI;
}

export function pagesInView(corners, pages) {
  const bounds = [0,1].map(k => corners.map(p => p[k]));
  const range = a => [Math.floor((Math.min(...a)-150)/2000),Math.floor((Math.max(...a)+150)/2000)];
  const [left,right] = range(bounds[0]), [bottom,top] = range(bounds[1]);
  const keys = [];
  for(let i=left;i<=right;i++) for(let j=bottom;j<=top;j++){
    const id = i+'_'+j;
    if(Object.hasOwn(pages,id)) keys.push(id);
  }
  return keys;
}

async function unpack(id, hash) {
  const response = await fetch('./context/'+id+'.gz?v='+hash.slice(0,12),{signal:AbortSignal.timeout(20000)});
  if(!response.ok) throw Error(id);
  let bytes = await response.arrayBuffer();
  if(new Uint8Array(bytes)[0]===31){
    bytes = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const digest = await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==hash) throw Error(id);
  const [roads,footprints] = JSON.parse(new TextDecoder().decode(bytes));
  const [i,j] = id.split('_').map(Number);
  const paths = palette.map(()=>new Path2D());
  for(const [kind,...xy] of footprints){
    const path = paths[kind];
    path.moveTo(i*2000+xy[0]/10,j*2000+xy[1]/10);
    for(let k=2;k<xy.length;k+=2) path.lineTo(i*2000+xy[k]/10,j*2000+xy[k+1]/10);
    path.closePath();
  }
  return {roads,paths};
}

export function mapContext(T,camera,target,draw,height,worldAxes) {
  const $ = id => document.getElementById(id);
  const names = $('streetNames'), types = $('buildingTypes'), status = $('contextNote');
  const cache = new Map(), pending = new Set(), failed = new Set();
  let pages, timer, requested, maskKey, active = false;
  const labelsCanvas = $('streetOverlay'), ctx = labelsCanvas.getContext('2d');
  const sheet = document.createElement('canvas');
  const texture = {value:null};
  const tint = new T.CanvasTexture(sheet);
  tint.generateMipmaps = false;
  tint.minFilter = tint.magFilter = T.NearestFilter;
  const origin = new T.Vector3();
  const enabled = {value:false};
  const variants = new WeakMap();

  // Preserve the original lighting, finishes, visibility and picking geometry.
  function material(base){
    if(variants.has(base)) return variants.get(base);
    const copy = base.clone();
    copy.customProgramCacheKey = ()=>'building-context-v1';
    copy.onBeforeCompile = shader => {
      base.onBeforeCompile(shader);
      Object.assign(shader.uniforms,{useMapTint:enabled,mapTint:texture,mapFrame:{value:origin}});
      shader.vertexShader = 'varying vec2 mapXY;\n'+shader.vertexShader.replace('#include <project_vertex>',
        `#include <project_vertex>
         vec3 sitePoint = (modelMatrix * vec4(transformed,1.0)).xyz;
         mapXY = ${worldAxes};`);
      shader.fragmentShader = 'varying vec2 mapXY; uniform bool useMapTint; uniform sampler2D mapTint; uniform vec3 mapFrame;\n'+
        shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        if(useMapTint){
          vec2 uvMap = (mapXY-mapFrame.xy)*mapFrame.z;
          if(all(greaterThanEqual(uvMap,vec2(0.))) && all(lessThanEqual(uvMap,vec2(1.)))){
            vec4 paint = texture2D(mapTint,uvMap);
            if(paint.a>.5) diffuseColor.rgb = pow(paint.rgb,vec3(2.2));
          }
        }`);
    };
    variants.set(base,copy);
    return copy;
  }

  function plan(view){
    if(!pages){
      if(pending.has('index')||failed.has('index')) return;
      pending.add('index');
      fetch('./context/index.json?v=c1514171b197',{signal:AbortSignal.timeout(20000)})
        .then(r=>r.json()).then(data=>{pages=data.pages;if(!pages)throw Error('Index');})
        .catch(()=>failed.add('index')).finally(()=>{pending.delete('index');draw();});
      return;
    }
    const keys = pagesInView(view.corners,pages);
    const signature = keys.join(',');
    if(signature===requested) return;
    requested = signature;
    clearTimeout(timer);
    timer = setTimeout(()=>{
      for(const id of keys){
        if(cache.has(id)||pending.has(id)||failed.has(id)) continue;
        pending.add(id);
        unpack(id,pages[id]).then(data=>{
          cache.set(id,data);
          if(cache.size>48){cache.delete(cache.keys().next().value);requested=undefined;}
        }).catch(()=>failed.add(id)).finally(()=>{pending.delete(id);draw();});
      }
    },120);
  }

  function paint(keys,span){
    const size = span<1000 ? 1800 : 4800;
    const x = Math.round(target.x/200)*200-size/2, y = Math.round(target.y/200)*200-size/2;
    const key = [x,y,size,...keys].join('/');
    if(key===maskKey) return;
    maskKey = key;
    sheet.width = sheet.height = 2048;
    const c = sheet.getContext('2d'), scale = sheet.width/size;
    c.setTransform(scale,0,0,-scale,-x*scale,(y+size)*scale);
    for(let k=palette.length-1;k>=0;k--){
      c.fillStyle = palette[k];
      for(const id of keys) c.fill(cache.get(id).paths[k]);
    }
    origin.set(x,y,1/size);
    texture.value = tint;
    tint.needsUpdate = true;
  }

  function streets(keys){
    const w = $('cityCanvas').clientWidth, h = $('cityCanvas').clientHeight;
    const ratio = Math.min(2,window.devicePixelRatio);
    labelsCanvas.width = w*ratio;
    labelsCanvas.height = h*ratio;
    ctx.scale(ratio,ratio);
    ctx.font = '600 12px system-ui';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#fffffaf5';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#183338';
    const point = new T.Vector3(), taken = new Set();
    const labels = [];
    const frame = labelsCanvas.getBoundingClientRect();
    const obstacles = ['mapContext','chooser','terrainPanel','cameraTools','places','cameraStatus','probe','layers']
      .map($).filter(el=>el && !el.hidden).map(el=>el.getBoundingClientRect());
    const east = target.x, north = target.y;
    const candidates = keys.flatMap(id=>cache.get(id).roads).sort((a,b)=>a[0]-b[0] ||
      ((a[1]-east)**2+(a[2]-north)**2)-((b[1]-east)**2+(b[2]-north)**2));
    for(const [,east,north,name] of candidates){
      if(taken.has(name)) continue;
      point.set(east,north,height(east,north)).project(camera);
      const x=(1+point.x)*w/2, y=(1-point.y)*h/2;
      if(x<0||x>w||y<60||y>h-38) continue;
      const r=ctx.measureText(name).width/2+10;
      if(x<r||x>w-r||labels.some(b=>Math.abs(x-b.x)<r+b.r&&Math.abs(y-b.y)<33)) continue;
      if(obstacles.some(b=>frame.left+x+r>b.left && frame.left+x-r<b.right &&
        frame.top+y+6>b.top && frame.top+y-16<b.bottom)) continue;
      ctx.strokeText(name,x,y);
      ctx.fillText(name,x,y);
      labels.push({x,y,r});
      taken.add(name);
      if(labels.length>=Math.ceil(w*h/22000)) break;
    }
  }

  for(const button of [names,types]) button.onclick = ()=>{
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
    failed.clear();
    requested = undefined;
    draw();
  };
  function update(view){
    const m = camera.matrixWorld.elements;
    $('needle').style.transform = 'rotate('+northAngle(m[1],m[5])+'deg)';
    const showNames = names.getAttribute('aria-pressed')==='true';
    const showTypes = types.getAttribute('aria-pressed')==='true';
    enabled.value = false;
    labelsCanvas.hidden = true;
    $('contextKey').hidden = !showTypes;
    status.hidden = !showNames&&!showTypes;
    if(status.hidden || view.span>3000 || view.regional){
      if(active){clearTimeout(timer);requested=undefined;active=false;}
      if(!status.hidden) status.textContent = 'Zoom in to a neighbourhood (3 km or less)';
      return;
    }
    active = true;
    plan(view);
    const ids = pages ? pagesInView(view.corners,pages) : [];
    const keys = ids.filter(id=>cache.has(id));
    const error = failed.has('index')||ids.some(id=>failed.has(id));
    status.textContent = error ? 'Some map data unavailable · toggle to retry' :
      !pages||keys.length<ids.length ? 'Loading map data…' :
      !keys.length ? 'No mapped data here' : 'OSM tags · incomplete · approximate fit';
    if(showTypes && keys.length){paint(keys,view.span);enabled.value=true;}
    if(showNames && keys.length){labelsCanvas.hidden=false;streets(keys);}
  }
  return {material,update};
}
