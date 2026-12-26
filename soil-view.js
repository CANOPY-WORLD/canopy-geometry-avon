// Use the checked viewer loader. The map, camera and terrain stay in the existing scene.
import {verified} from './source.js?v=avon-tides-v03';
import {soilIndex,origin,atGrid,groups,catalogue,readRuns,classify,ascii} from './soil-data.js?v=avon-soils-v21';
const $=id=>document.getElementById(id);
let active=false,index,opening,cover,original,overlay,three,bbox,refresh,state='off',steps='',
    turn=0,current='',updateFrame=0,requested=[];
const buffers=new Map(),inFlight=new Map(),images=new Map();
let pending=null,reusable=null,expiry=0;
// Decode the existing large overview asynchronously when the browser can do
// that straight from its own HTTP cache. No fetch from the network is allowed.
function startBackdrop(){
  const img=original?.image;
  if(reusable||overlay||pending||!img?.currentSrc||!globalThis.createImageBitmap)return;
  let request;
  try{
    const url=new URL(img.currentSrc);
    if(url.origin!==location.origin||!url.pathname.endsWith('/overview.webp')||
       !['http:','https:'].includes(url.protocol)||navigator.serviceWorker?.controller)return;
    request=new Request(url,{mode:'same-origin',cache:'only-if-cached'});
    if(request.cache!=='only-if-cached')return;
  }catch{return}
  const job=pending={};
  job.ready=new Promise(resolve=>{
    job.finish=()=>{clearTimeout(job.id);job.done=true;resolve()};
    job.id=setTimeout(job.finish,650);
  });
  fetch(request).then(r=>r.ok&&r.url===request.url?r.blob():null)
    .then(b=>b&&!job.done?createImageBitmap(b):null)
    .then(b=>{
      if(!b)return;
      if(!job.done&&original.image===img&&b.width===img.naturalWidth&&b.height===img.naturalHeight)job.image=b;
      else b.close();
    }).then(job.finish,job.finish);
}
function stopBackdrop(){
  if(!pending)return;
  pending.finish();pending.image?.close();pending=null;
}
function forgetPreview(){
  clearTimeout(expiry);
  if(reusable)reusable.width=reusable.height=0;
  reusable=null;
}
const make=(host,tag,text,cls)=>{
  const q=document.createElement(tag);
  if(cls)q.className=cls;
  if(text!=null)q.textContent=text;
  host.append(q);return q;
};
const sheet=(w,h=w)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
};
const group=code=>code?index.units[code][3]:0;
const rgb=Object.fromEntries(Object.entries(groups).map(([id,[,color]])=>[id,color.slice(1).match(/../g).map(c=>parseInt(c,16))]));
function obtain(){
  if(!opening)opening=verified(soilIndex,soilIndex.sha).then(JSON.parse).then(catalogue).then(j=>index=j)
    .catch(error=>{opening=null;throw error});
  return opening;
}
async function block(i){
  if(buffers.has(i))return buffers.get(i);
  if(!inFlight.has(i)){
    const desc=index.files[i];
    const load=verified(desc,desc.sha).then(bytes=>{buffers.set(i,bytes);return bytes})
      .finally(()=>inFlight.delete(i));
    inFlight.set(i,load);
  }
  return inFlight.get(i);
}
function runs(id,step){
  const f=index.tiles[id][step][0];
  return readRuns(index,id,step,buffers.get(f));
}
// All maps use north at the top. Keep the raster anchored to the same BNG cell at every zoom.
function fillSoil(id,step,data){
  let at=0;
  for(const word of runs(id,step)){
    const c=word&127,[r,v,b]=rgb[group(c)],alpha=(((word>>7)&7)*255+2)>>2;
    const end=(word>>>10)*4;
    while(at<end){
      data[at++]=r;data[at++]=v;data[at++]=b;data[at++]=alpha;
    }
  }
}
function bitmap(id,step){
  const key=id+':'+step;
  if(images.has(key))return images.get(key);
  const size=1000/step,el=sheet(size),g=el.getContext('2d');
  const pixels=g.createImageData(size,size),data=pixels.data;
  fillSoil(id,step,data);
  g.putImageData(pixels,0,0);
  if(step===50)return el;
  if(images.size>=16){
    const oldest=images.keys().next().value;
    const old=images.get(oldest);old.width=old.height=0;images.delete(oldest);
  }
  images.set(key,el);
  return el;
}
function recolour(){
  if(!cover)return;
  if(!active||!buffers.has(0)){
    cover.map=original;
    if(overlay){
      // Free the GPU texture immediately. Keep at most one CPU canvas for
      // eight seconds so that an immediate off/on needs no second decode.
      forgetPreview();
      reusable=overlay.image;overlay.dispose();overlay=null;
      expiry=setTimeout(forgetPreview,8000);
    }
    return;
  }
  if(pending&&!pending.done)return;
  if(!overlay&&reusable){
    clearTimeout(expiry);overlay=new three.CanvasTexture(reusable);reusable=null;
    overlay.colorSpace=three.SRGBColorSpace;overlay.anisotropy=4;
  }
  if(!overlay){
    const [west,,east,north]=bbox,size=(east-west)/50,height=(north-bbox[1])/50;
    const mask=sheet(size,height),ctx=mask.getContext('2d');
    // Decode the regional map once into a single image. Row views reuse a
    // 20 x 20 tile, keeping the same cell order and alpha as the detail view.
    const step=50,side=1000/step,stride=side*4;
    const imageData=ctx.createImageData(size,height);
    const tile=new Uint8ClampedArray(side*stride);
    const rows=Array.from({length:side},(_,i)=>tile.subarray(i*stride,(i+1)*stride));
    for(const id of Object.keys(index.tiles)){
      const [e,n]=origin(id);
      const x=(e-380000-west)/step,y=(north-n+170000-1000)/step;
      fillSoil(id,step,tile);
      for(let row=0;row<side;row++){
        imageData.data.set(rows[row],4*((y+row)*size+x));
      }
    }
    ctx.putImageData(imageData,0,0);
    const image=sheet(size*2,height*2),p=image.getContext('2d');
    p.drawImage(pending?.image||original.image,0,0,image.width,image.height);
    stopBackdrop();
    p.imageSmoothingEnabled=false;p.globalAlpha=.78;p.drawImage(mask,0,0,image.width,image.height);
    mask.width=mask.height=0;
    overlay=new three.CanvasTexture(image);
    overlay.colorSpace=three.SRGBColorSpace;overlay.anisotropy=4;
  }
  cover.map=overlay;
}
export function attachSoil(T,material,extent){
  stopBackdrop();forgetPreview();
  three=T;cover=material;original=material.map;bbox=extent;
  recolour();
}
export function soilActive(){return active}
export function paintSoil(g,d){
  if(!active||!index)return;
  const id='b_'+(d.e/1000+4)+'_'+(d.n/1000+4),tile=index.tiles[id];
  if(!tile)return;
  const step=d.spacing===2&&buffers.has(tile[1][0])?1:buffers.has(1)?10:buffers.has(0)?50:0;
  if(!step)return;
  const image=bitmap(id,step);
  g.save();g.translate(d.e,d.n+1000);g.scale(1,-1);
  g.globalAlpha=.8;g.imageSmoothingEnabled=false;g.drawImage(image,0,0,1000,1000);g.restore();
}
function announce(next,note){
  state=next;
  $('soilStatus').textContent=note;
  $('soilStatus').dataset.state=next;
  $('cityCanvas').dataset.soils=next;
  $('cityCanvas').dataset.soilStep=active?steps:'';
}
function redraw(){
  if(updateFrame)return;
  const finish=()=>{updateFrame=0;recolour();refresh(false)};
  // Show the classification on terrain already in view before compositing
  // the whole-catchment backdrop. Read current state again on the next frame.
  if(active&&buffers.has(0)&&!overlay&&current.startsWith('district:')){
    refresh(false);
    updateFrame=requestAnimationFrame(()=>{updateFrame=requestAnimationFrame(finish)});
  }else updateFrame=requestAnimationFrame(finish);
}
function errorNote(){
  announce('unavailable','Soil data unavailable at this scale. Toggle Soils to retry.');
}
async function loadView(regional,ids){
  const revision=++turn;
  try{
    await obtain();
    if(!active||turn!==revision)return;
    const wanted=regional?[0]:[0,1,...new Set(ids.filter(id=>index.tiles[id]).map(id=>index.tiles[id][1][0]))];
    const change=wanted.some(i=>!buffers.has(i));
    if(change){
      announce('loading','Loading soil classifications…');
      await block(0);
      if(!active||turn!==revision)return;
      if(!overlay&&!regional){
        redraw();
        if(pending&&!pending.done)pending.ready.then(()=>{
          if(active&&turn===revision&&!overlay)redraw();
        });
      }
      await Promise.all(wanted.map(block));
    }
    if(!active||turn!==revision)return;
    if(pending&&!pending.done){
      if(!regional)refresh(false);
      await pending.ready;
      if(!active||turn!==revision)return;
    }
    steps=regional?'50':wanted.length>2?'1,10':'10';
    announce('ready',regional?'50 m display · Select a square for details.':'Tap the ground for 1 m grid values.');
    if(change||!overlay||requested.some(x=>!wanted.includes(x)))redraw();
    requested=wanted;
  }catch(error){
    if(active&&turn===revision){stopBackdrop();errorNote();redraw()}
  }
}
export function planSoil(regional,precise){
  if(!active)return;
  const key=regional?'region':'district:'+precise.join();
  if(current===key)return;
  current=key;
  loadView(regional,precise);
}
function link(host,label,path){
  const a=make(host,'a',label);a.href=path;
  if(path.endsWith('.csv'))a.download=path.split('/').pop();
  else{a.target='_blank';a.rel='noopener'}
}
function swatch(host,n){
  const item=make(host,'i');item.style.backgroundColor=groups[n][1];item.setAttribute('aria-hidden','true');
}
export function soilLabel(root,xy){
  root.dataset.locator=xy.join(',');
  window.dispatchEvent(new Event('surface-ready'));
}
function toggle(on){
  if(on===active)return;
  active=on;current='';steps='';turn++;
  if(on)startBackdrop();else stopBackdrop();
  $('soils').setAttribute('aria-pressed',String(on));
  $('soilLayer').checked=on;
  $('soilKey').hidden=!on;
  if(!active){
    if($('observed').querySelector('.soilReadout'))$('probe').hidden=true;
    for(const item of images.values())item.width=item.height=0;
    images.clear();requested=[];
    if(location.hash.startsWith('#soil-at-')){
      const [, ,e,n]=location.hash.slice(1).split('-');
      history.replaceState(history.state,'','#'+atGrid(Number(e),Number(n),1).id);
    }else if(location.hash==='#soil'||location.hash.startsWith('#soil-b_'))
      history.replaceState(history.state,'',location.hash.replace(/^#soil(?:-|$)/,location.hash==='#soil'?'#whole':'#'));
  }
  announce(on?'loading':'off',on?'Loading soil classifications…':'');
  recolour();refresh(true);
}
export function startSoil(repaint){
  refresh=repaint;
  const legend=$('soilLegend');
  for(const i of [3,4,5,6,7,8,9,0]){
    const item=make(legend,'span');swatch(item,i);make(item,'span',groups[i][0]);
  }
  $('soils').onclick=()=>{
    toggle(!active);
    if(active&&/^#?(?:whole|b_-?\d+_-?\d+)?$/.test(location.hash)){
      const address=location.hash.slice(1);
      history.replaceState(history.state,'',address.startsWith('b_')?'#soil-'+address:'#soil');
    }
  };
  $('soilLayer').onchange=e=>{e.stopPropagation();toggle(e.target.checked)};
  $('soilKey').open=innerWidth>860&&innerHeight>690;
  $('cityCanvas').dataset.soils='off';
}
export function soilRoute(){toggle(true)}
function entry(code){
  if(!code)return 'Unclassified';
  const [m,s,n]=index.units[code];
  return n.toLowerCase().replace(/\b[a-z]/g,x=>x.toUpperCase())+' · '+s;
}
function ratio(v){
  const p=v*100;
  return p>0&&p<.1?'<0.1%':p>99.9&&p<100?'>99.9%':p.toFixed(1)+'%';
}
function composition(root,tile){
  const bands=make(root,'div',null,'soilBands');bands.setAttribute('aria-hidden','true');
  const details=make(root,'details');const nonzero=tile.parts.filter(p=>p[0]).length;
  make(details,'summary',nonzero+' mapped symbol'+(nonzero===1?'':'s')+' · '+(tile.area/1e6).toLocaleString('en-GB',{maximumFractionDigits:6})+' km² in catchment');
  for(const [code,area] of tile.parts){
    const part=make(bands,'i');part.style.backgroundColor=groups[group(code)][1];part.style.width=(100*area/tile.area)+'%';
    const row=make(details,'div',null,'soilPart');
    swatch(row,group(code));make(row,'span',entry(code));make(row,'span',ratio(area/tile.area));
  }
  make(details,'small','Area shares use the original polygons within this square’s catchment boundary.');
}
function menu(host,name,options){
  const select=make(host,'select');select.setAttribute('aria-label',name);
  for(const [id,label] of options)select.add(new Option(label,id));
  return select;
}
function exportsFor(host,id,tile){
  const bar=make(host,'div',null,'soilDownloads');
  const size=menu(bar,'Soil grid spacing',[[1,'1 m'],[10,'10 m'],[50,'50 m']]);
  const field=menu(bar,'Soil grid field',[['musid','MUSID'],['symbol','Symbol code'],['cover','Cover %']]);
  const save=make(bar,'button','Save ASC');save.type='button';save.title='Save the selected 1 km square as a British National Grid ASCII grid';
  const help=make(host,'small','');help.setAttribute('role','status');
  function ready(){
    const step=Number(size.value),f=tile[step][0];
    save.disabled=!buffers.has(f);
    help.textContent=save.disabled?'Loading '+step+' m cells…':'EPSG:27700 · '+(1000/step)+' × '+(1000/step)+' cells. '+(field.value==='cover'?'0% lies outside.':'0 = no class. Check Cover % at edges.');
    if(save.disabled)block(f).then(()=>{if(size.isConnected&&Number(size.value)===step)ready()})
      .catch(()=>{if(Number(size.value)===step)help.textContent='Grid unavailable. Reopen the square to retry.'});
  }
  size.onchange=field.onchange=ready;ready();
  save.onclick=()=>{
    const step=Number(size.value),k=field.value;
    const data=ascii(index,id,runs(id,step),step,k);
    const url=URL.createObjectURL(new Blob([data],{type:'text/plain'}));
    const a=make(host,'a');a.href=url;a.download='avon_'+id+'_'+k+'_'+step+'m.asc';a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
}
async function content(panel,id,location){
  const root=make(panel,'section',null,'soilReadout');root.dataset.soil=id;
  const head=make(root,'div',null,'soilTitle');make(head,'strong','Soils · '+id);
  const line=make(root,'div','Reading soil map…','soilSample');
  try{
    const meta=await obtain(),tile=meta.tiles[id];
    if(!active||!root.isConnected)return;
    if(!tile){line.textContent='Outside the mapped Avon catchment.';return}
    line.textContent='';
    if(location){
      const step=1;
      const pt=atGrid(location[0],location[1],step);
      soilLabel(root,[pt.e-380000,pt.n-170000]);
      await block(tile[step][0]);
      if(!active||!root.isConnected)return;
      const {code,pct}=classify(runs(id,step),pt.offset);
      swatch(line,group(code));
      make(line,'span',!pct?'Outside the catchment':entry(code));
      if(code){
        const [unit,symbol,,g]=meta.units[code];
        make(root,'small',groups[g][0]+' · MUSID '+unit+(symbol.startsWith('U')?' · urban estimate, unsurveyed':''));
      }else if(pct)make(root,'small','No soil assignment here. This is not evidence of open water.');
      make(root,'small','1 m cell centre · E '+pt.e+' · N '+pt.n);
      root.dataset.code=String(code);root.dataset.cover=String(pct);
    }else{
      const main=tile.parts[0];swatch(line,group(main[0]));
      make(line,'span',entry(main[0])+' · '+ratio(main[1]/tile.area));
      if(main[0]){
        const [unit,symbol,,g]=meta.units[main[0]];
        make(root,'small',groups[g][0]+' · MUSID '+unit+(symbol.startsWith('U')?' · urban estimate, unsurveyed':''));
      }else make(root,'small',tile.parts.length>1?'The largest share has no recorded class.':'No soil class here. Cover % shows the catchment boundary.');
    }
    composition(root,tile);
    exportsFor(root,id,tile);
    const links=make(root,'div',null,'soilLinks');
    const [e,n]=location||origin(id).map(x=>x+500);
    if(!location){const share=make(links,'a','Centre cell');share.href='#soil-at-'+Math.floor(e)+'-'+Math.floor(n)}
    link(links,'Symbol key','docs/soil-key.csv');link(links,'All areas','docs/soil-areas.csv');link(links,'Source & grid','sources.html#soils');
  }catch(error){line.textContent='Soil grid unavailable. Toggle Soils to retry.'}
}
export function soilPoint(host,x,y){
  if(!active)return;
  const e=380000+x,n=170000+y;
  content(host,atGrid(e,n,1).id,[e,n]);
}
export function soilSquare(id,point=null){
  if(!active)return;
  const parent=$('observed');
  $('elevation').textContent='National Soil Map';
  parent.replaceChildren();$('probe').hidden=false;$('probe').scrollTop=0;
  content(parent,id,point);
}
