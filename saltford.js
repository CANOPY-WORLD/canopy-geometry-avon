// Saltford uses one mesh for several buildings and repeats some components
// across basins. Attribute the selected triangle or instance, including rims.
const verified = new WeakMap();
const basins = new Map([
  ['osm_w860506530', {name:'West basin',x:-10808.29,y:-1773.37,z:20.55}],
  ['osm_w860506531', {name:'East basin',x:-10758.04,y:-1765.36,z:20.50}]
]);

export function basinLocation(id) {
  return basins.get(id);
}

function checksum(geometry, matrix) {
  const position=geometry.attributes.position.array;
  const bytes=new Uint8Array(position.byteLength+(matrix?.byteLength||0));
  bytes.set(new Uint8Array(position.buffer,position.byteOffset,position.byteLength));
  if(matrix)bytes.set(new Uint8Array(matrix.buffer,matrix.byteOffset,matrix.byteLength),position.byteLength);
  return crypto.subtle.digest('SHA-256',bytes)
    .then(a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join(''));
}

export function featureNumber(part, unit) {
  if(!part||!Number.isSafeInteger(unit)||unit<0||unit>=(part.instances||part.faces))return -1;
  const ids=part.ranges;
  let a=0,b=ids.length/2;
  while(a<b){
    const i=(a+b)>>>1;
    if(unit<ids[2*i])b=i;
    else a=i+1;
  }
  return ids[2*a+1]??-1;
}

export async function saltfordPart(index, scene, hit) {
  if(!index||!scene||index.scene!==scene||!hit?.object?.geometry?.attributes?.position)return;
  const mesh=hit.object,group=mesh.parent,geometry=mesh.geometry;
  if(!group||group.children.length!==index.parts.length||geometry.index)return;
  const part=index.parts[group.children.indexOf(mesh)];
  if(!part||part.section!==(mesh.userData?.section||''))return;
  if(part.faces*3!==geometry.attributes.position.count||part.instances!==(mesh.isInstancedMesh?mesh.count:0))return;
  if(!Number.isSafeInteger(hit.faceIndex)||hit.faceIndex<0||hit.faceIndex>=part.faces)return;
  const unit=part.instances?hit.instanceId:hit.faceIndex;
  const n=featureNumber(part,unit);
  if(n<0||!index.features[n])return;
  const position=geometry.attributes.position,mat=mesh.instanceMatrix;
  const cached=verified.get(mesh);
  let sum;
  if(cached&&cached.p===position&&cached.m===mat&&cached.pv===position.version&&cached.mv===mat?.version)sum=cached.sum;
  else {
    sum=checksum(geometry,mat?.array);
    verified.set(mesh,{p:position,m:mat,pv:position.version,mv:mat?.version,sum});
  }
  if(await sum!==part.shapeSha||position!==geometry.attributes.position||mat!==mesh.instanceMatrix)return;
  const last=verified.get(mesh);
  if(last?.sum!==sum||position.version!==last.pv||mat?.version!==last.mv)return;
  return index.features[n];
}

// The lookup covers only cells where this dated overlay is the uppermost visible surface.
// A click close to the edge or under a walkway can lack a matching metre centre.
export function supportAt(grid, e, n) {
  if(!grid||!Number.isFinite(e)||!Number.isFinite(n))return;
  const i=Math.floor(e)-grid.offset[0],j=Math.floor(n)-grid.offset[1];
  if(i<0||j<0||i>=grid.width||j>=grid.height)return;
  const ch=grid.classes[j*grid.width+i];
  if(!ch||!/[0-5]/.test(ch))return;
  const code=Number(ch);
  return {archive:code>=3?2005:2014,match:['sparse','near','other'][code%3]};
}

const put=(host,tag,text)=>{
  const el=document.createElement(tag);el.textContent=text;host.append(el);return el;
};
const count=v=>v.toLocaleString('en-GB');
const number=z=>Number.isFinite(z)?z.toFixed(2):'—';
function link(host,url,text){const a=put(host,'a',text);a.href=url;return a}

// A transverse section through the fitted main slope. Attachments and side ranges are omitted.
function showRoof(card,profile) {
  const box=document.createElement('details');box.className='worksRoof';card.append(box);
  put(box,'summary','Roof section and two survey dates');
  const {ridge,plate,dates,grid,positions}=profile;
  const pitch=(dates[0].risePerMetre+dates[1].risePerMetre)/2;
  const half=(ridge-plate)/pitch;
  const chart=document.createElementNS('http://www.w3.org/2000/svg','svg');
  chart.setAttribute('role','img');
  chart.setAttribute('aria-label','Main roof only. Eaves '+number(plate)+' m, ridge '+number(ridge)+' m above Ordnance Datum.');
  chart.setAttribute('viewBox','0 0 256 119');
  chart.style.cssText='display:block;width:100%;max-width:310px;margin:5px auto 0';
  box.append(chart);
  const symbol=(kind,attrs,label)=>{
    const el=document.createElementNS(chart.namespaceURI,kind);
    for(const [key,v] of Object.entries(attrs))el.setAttribute(key,String(v));
    if(label)el.textContent=label;
    chart.append(el);
  };
  const mid=128,base=89,scale=104/half,high=base-(ridge-plate)*scale;
  const cap={fill:'#17463d','text-anchor':'middle','font-size':12,'font-weight':600};
  symbol('rect',{x:0,y:0,width:256,height:119,rx:6,fill:'#f6f5ed'});
  symbol('polygon',{points:'24,89 128,'+high+' 232,89',fill:'#d1e7d7',stroke:'#246054','stroke-width':1.8});
  symbol('text',{...cap,x:mid,y:high-6},'Ridge '+number(ridge)+' m');
  symbol('text',{...cap,x:mid,y:106},'Eaves '+number(plate)+' m');
  symbol('text',{...cap,x:mid,y:81},(Math.atan(pitch)*180/Math.PI).toFixed(1)+'°');
  put(box,'small','Main slope in metres ODN. Eaves are inferred.'+(profile.wingRidge?' The lower wing rises to '+number(profile.wingRidge)+' m.':' The cross gable and a high feature near '+number(profile.upperFeature)+' m are omitted here. Its use is unknown.'));
  for(const r of dates){
    const first=r.first;
    put(box,'small',r.survey+' · fitted ridge '+r.fittedRidge.toFixed(3)+' m. On '+count(first.old.count)+' original first returns, '+first.old.over2+' differences exceeded 2 m before and '+first.original[1].over2+' after. Including added cover, '+first.new.over2+' of '+first.new.count+' exceed 2 m.');
  }
  put(box,'small','Old reference '+number(profile.previousTarget)+' m, inferred. At the same '+positions.fixed+' paired centres, '+grid.old.over2+' differences exceeded 2 m before and '+grid.original[1].over2+' after. The eaves add '+positions.extra+' centres, including '+positions.extraHigh+' above 2 m.');
  put(box,'small','Both flights informed the fit. Roof edges, openings and finishes remain interpretations.');
}

// Plan view. Two static observations do not establish motion or operation.
function showDirections(card,record) {
  const box=document.createElement('details');box.className='armDates';
  card.appendChild(box);
  put(box,'summary','Cross-arm direction on two dates');
  const [a,b]=record.dates;
  put(box,'small','The 3D arm follows the January 2019 fit. Saltford 2014 changes the basin surfaces only.');
  const svg=(parent,type,attrs)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',type);
    for(const [k,v]of Object.entries(attrs))el.setAttribute(k,String(v));
    parent.appendChild(el);
    return el;
  };
  const deg=d=>d.degrees.toFixed(1)+'°';
  const plan=svg(box,'svg',{viewBox:'0 0 252 119',role:'img',width:'100%','aria-label':'North up. 2014 axis '+deg(a)+' and 2019 axis '+deg(b)+' counterclockwise from east.'});
  plan.style.cssText='display:block;max-width:290px;margin:4px auto 0';
  for(const [i,d]of record.dates.entries()){
    const cx=i?188:64,cy=46,ax=d.degrees*Math.PI/180,dx=39*Math.cos(ax),dy=-39*Math.sin(ax);
    const start=record.full?-1:0,ink=i?'#145c59':'#914116';
    svg(plan,'circle',{cx,cy,r:39,stroke:'#667e7c',fill:'#fdfcf7'});
    svg(plan,'line',{x1:cx-39,y1:cy,x2:cx+39,y2:cy,stroke:'#bac9c6','stroke-dasharray':'3 3'});
    svg(plan,'line',{x1:cx,y1:cy-39,x2:cx,y2:cy+39,stroke:'#bac9c6','stroke-dasharray':'3 3'});
    svg(plan,'line',{x1:cx+start*dx,y1:cy+start*dy,x2:cx+dx,y2:cy+dy,stroke:ink,'stroke-width':4,'stroke-linecap':'round'});
    svg(plan,'circle',{cx,cy,r:4,fill:'#203e39'});
    svg(plan,'text',{x:cx,y:104,fill:ink,'font-size':12,'font-weight':600,'text-anchor':'middle'}).textContent=d.date.slice(0,4)+' · '+deg(d);
  }
  put(box,'small','North up. Axes run counterclockwise from grid east, modulo 180°. The smaller angle between them is '+record.separation.toFixed(1)+'°.');
  for(const d of record.dates){
    put(box,'small',d.date+' · '+d.fitWithinOne+' of '+d.points+' selected first returns lie within 1 m of that date’s fitted axis. '+d.modelWithinOne+(d.modelWithinOne===1?' lies':' lie')+' within 1 m of the model axis.');
  }
  put(box,'small','These are two static fits to elevated returns around the same centre. They cannot establish operation or a current position.');
}

export async function showSaltford(panel,doc,hit) {
  let f;
  try { f=await saltfordPart(doc.additional?.assetChecks,doc.sha,hit); }
  catch { /* A failed match leaves the verified site record available. */ }
  if(!panel.isConnected)return;
  const card=document.createElement('div');
  card.className='worksPart';panel.insertBefore(card,panel.querySelector('b'));
  if(!f){
    put(card,'small','Individual structure unavailable. The checks below cover the site.');
    return;
  }
  panel.dataset.part=f.source;
  panel.dataset.asset=f.role;
  panel.dataset.result=f.check.status;
  put(card,'b',f.title+' · '+({within:'Within thresholds on paired cells',review:'Review',limited:'Limited coverage'}[f.check.status]));
  put(card,'small',(f.sources||[f.source]).join(' · '));
  const c=f.check;
  if(f.role==='bridge'||f.role==='extension'){
    put(card,'small','Built after both surveys. The earlier returns describe the previous surface. The model height is inferred.');
  }else if(f.support){
    const g=f.support,d=supportAt(g,hit.point.x,-hit.point.z);
    put(card,'small','Inferred plane at '+number(g.level)+' m ODN, based on December 2014 returns. No depth or operating state is implied.');
    if(d){
      panel.dataset.support=d.match;
      panel.dataset.archive=String(d.archive);
      put(card,'b','This 1 m square · December 2014');
      put(card,'small',d.match==='sparse'?'No retained first return in this square. The level extends from the basin fit.':
        d.match==='near'?'The local first-return median is within 0.50 m of the fitted plane.':
          'The local first-return median differs from the fitted plane by more than 0.50 m.');
      put(card,'small',d.archive===2005?'The paired surface check here uses 2005 and 2019. The 2014 point check above is separate.':
        'The paired surface check here uses 2014 and 2019.');
    }else{
      put(card,'small','No exposed plane at this metre centre. Only basin-wide evidence applies.');
    }
  }else if(f.role==='fixed'){
    put(card,'small',(f.method==='fitted rim'?'Fitted rim':'Inferred rim')+' · '+number(f.rim)+' m ODN. Surrounding survey returns can include railings and walkways.');
  }else{
    const levels=f.controls.map(i=>doc.checks.controls[i].top);
    const range=levels.length===1?number(levels[0]):number(Math.min(...levels))+'–'+number(Math.max(...levels));
    put(card,'small','Roof reference · '+range+' m ODN · '+f.method+'.');
  }
  if(c.n*2<f.cells){
    panel.dataset.coverage='minority';
    card.style.borderColor='#b06419';card.style.background='#fff1d9';
    put(card,'b','Limited comparison · fewer than half of the visible centres have pairs.').style.color='#874212';
  }
  put(card,'small',count(c.n)+' paired centres out of '+count(f.cells)+' · '+number(c.medianAbs)+' m median · '+count(c.over2)+' over 2 m ('+number(c.pct)+'%).');
  const section=doc.additional.roofStudy?.profiles?.find(a=>a.source===f.source);
  if(section)showRoof(card,section);
  const direction=doc.additional.assetChecks.alignments?.find(a=>a.source===f.source);
  if(direction)showDirections(card,direction);
  const detail=document.createElement('details');detail.className='coverageDates';card.append(detail);
  put(detail,'summary','Coverage and survey dates');
  put(detail,'small','Uppermost visible part with all layers on. '+count(f.cells-c.n)+' unpaired. Survey heights differ by over 4 m at '+count(f.over4)+' positions.');
  put(detail,'small','2019 paired with 2014 at '+count(f.projects[0])+' centres and with 2005 at '+count(f.projects[1])+'.');
  for (const r of f.returns){
    put(detail,'small',r.year+' · '+count(r.samples)+' of '+count(f.cells)+' squares contain first returns. The median in '+count(r.near)+' squares is within 0.50 m of the rendered height.');
  }
  put(detail,'small','These are separate point and surface checks. Some of the same observations informed the fit.');
  link(detail,'docs/saltford-parts.csv','All structure checks (CSV)');
  link(detail,'#source-defra_UKENSW_WXW_TP000005','Defra works location');
  if(basins.has(f.source))link(detail,'#source-'+f.source,'Locate this basin');
  put(panel,'b','Site-wide checks');
}
