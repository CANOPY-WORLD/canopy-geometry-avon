// The inspection overlay uses existing water footprints. It cannot change terrain or colour a river.
// Each sheet starts with a JSON header and LF. Each tile has three little-endian columns
// of unsigned integers: skipped cells (32 bits), run length (16) and evidence code (16).
// Addresses are 1 m pixel indices scanned east then north from the southwest corner.
const messages=['','No second terrain sample','Terrain difference 1 m or less',
  'Terrain difference over 1 m, up to 2 m','Terrain difference over 2 m, up to 4 m',
  'Terrain difference over 4 m'];
const pending=new Map();
const dateRange=(a,b)=>a===b?a:a+' to '+b;

export function openSurveys(buffer,name) {
  const end=new Uint8Array(buffer).indexOf(10);
  if(end<1)throw Error('Missing survey header');
  const header=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,0,end)));
  const {version,tiles,surveys}=header;
  if(version!==1||name!==header.name||surveys[0]!==null)throw Error('Unexpected survey file');
  const data=new DataView(buffer,end+1),tables=new Map();
  let used=0;
  for(const [key,[offset,n]] of Object.entries(tiles)){
    if(offset!==used||!Number.isSafeInteger(n)||n<1||n>1000000||used+8*n>data.byteLength)
      throw Error('Bad survey index');
    const starts=new Uint32Array(n),lengths=new Uint16Array(n),codes=new Uint16Array(n);
    let next=0;
    for(let i=0;i<n;i++){
      const first=next+data.getUint32(offset+4*i,true);
      const len=data.getUint16(offset+4*n+2*i,true);
      const value=data.getUint16(offset+6*n+2*i,true);
      const band=value&7,flight=value>>>4;
      if(!len||first+len>1000000||!messages[band]||(band===1?flight!==0:!surveys[flight]))
        throw Error('Bad survey span');
      starts[i]=first;lengths[i]=len;codes[i]=value;
      next=first+len;
    }
    used+=8*n;
    tables.set(key,{starts,lengths,codes});
  }
  if(data.byteLength!==used)throw Error('Unused survey data');
  return {tables,surveys};
}

export function waterAt(sheet,tile,address) {
  const line=sheet.tables.get(tile);
  if(!line||!Number.isInteger(address)||address<0||address>=1000000)throw Error('Bad water address');
  const {starts,lengths,codes}=line;
  let l=0,h=starts.length;
  while(l<h){
    const m=(l+h)>>>1;
    if(starts[m]<=address)l=m+1;else h=m;
  }
  const i=l-1;
  if(i<0||address>=starts[i]+lengths[i])return null;
  const value=codes[i];
  return {band:value&7,outside:!!(value&8),dates:sheet.surveys[value>>>4]};
}

function sheetRequest(list,key,verified) {
  const descriptor=list[key],sig=descriptor.sha;
  if(pending.has(sig))return pending.get(sig);
  const file=verified(descriptor,sig).then(bytes=>openSurveys(bytes,key));
  if(pending.size>=2)pending.delete(pending.keys().next().value);
  pending.set(sig,file);
  file.catch(()=>{if(pending.get(sig)===file)pending.delete(sig)});
  return file;
}
function line(node,text,style=''){
  const item=document.createElement('small');
  item.textContent=text;if(style)item.className=style;
  node.append(item);return item;
}
function link(node,path,text,download=false){
  const a=document.createElement('a');a.href=path;a.textContent=text;
  if(download)a.download=path.split('/').pop();
  else{a.target='_blank';a.rel='noopener'}
  node.append(a,document.createElement('br'));
}
const format=n=>n.toLocaleString('en-GB');

export function terrainNotes(panel,cell) {
  if(cell.id==='b_-22_21'){
    line(panel,'The 25 m grid reaches only four land positions. A separate check covers all 2,871 mapped land pixels in 2018 and 2019. Median difference 0.06 m, maximum 0.50 m.');
    link(panel,'docs/land-checks.csv','All land comparisons (CSV)',true);
  }
  if(cell.id==='b_-9_24')
    line(panel,'One national survey covers the square. Four historic point cloud footprints touch only its boundary.');
  if(cell.returnRecord){
    const [dates,n,over]=cell.returnRecord;
    line(panel,'Separate ground returns · '+format(n)+' one-metre cells across '+dates+(dates===1?' archive date. ':' archive dates. ')+format(over)+' differences over 2 m. The two-DTM check still lacks a pair.');
    link(panel,'docs/ground-returns.csv','Point cloud comparisons (CSV)',true);
  }
  const measured=cell.control;
  if(measured){
    const [n,median,over]=measured;
    line(panel,'Ground measurements in the square · '+format(n)+' observations. The near mesh has a median absolute difference of '+median.toFixed(3)+' m. '+format(over)+' over 2 m.');
    if(cell.id==='b_-21_24'){
      line(panel,'Beachley · 211 ground measurements from January 2006 sit about 2.56 m above the model. Five airborne terrain surfaces agree within 0.16 m of the near mesh at those positions. The discrepancy remains open.','surveyGap');
      link(panel,'sources.html#beachley','Compare the five surveys');
    }
    link(panel,'docs/ground-checks.csv','Ground observations by square (CSV)',true);
  }
  const record=cell.waterRecord;
  if(record){
    const [,total,pairs,over,median]=record;
    if(total){
      const tail=pairs?' Median absolute difference '+median.toFixed(2)+' m. '+format(over)+' over 2 m.':'';
      line(panel,'Water locations inside the catchment in this square · '+format(pairs)+' of '+format(total)+' have two terrain surveys.'+tail);
    }else line(panel,'All sampled water locations in this square are outside the catchment.');
    link(panel,'docs/water-surveys.csv','Water comparisons by square (CSV)',true);
  }
}

export function showWaterCheck(parent,cell,x,y,sheets,verified) {
  if(!cell)return;
  if(cell.id==='b_-21_24'&&x>=45&&x<126&&y>=827&&y<897){
    const local=line(parent,'Beachley · ground surveys disagree here. Open the terrain check for dates.','surveyGap');
    local.dataset.terrain='beachley';
  }
  if(!cell.waterRecord)return;
  const [file]=cell.waterRecord;
  const east=Math.min(999,Math.max(0,Math.floor(x))),north=Math.min(999,Math.max(0,Math.floor(y)));
  const address=north*1000+east;
  const slot=document.createElement('details');
  slot.className='survey-check';slot.hidden=true;
  parent.append(slot);
  // The placeholder belongs to this click only. Later clicks remove it with the old selection.
  sheetRequest(sheets,file,verified).then(sheet=>{
    if(!slot.isConnected)return;
    const result=waterAt(sheet,cell.id,address);
    if(!result){slot.remove();return}
    const {band,outside,dates}=result;
    const title=document.createElement('summary');
    slot.dataset.water=String(band);slot.dataset.scope=outside?'outside':'catchment';
    slot.dataset.result=band===1?'unpaired':band>3?'review':'paired';
    title.textContent='Water pixel · '+messages[band]+(outside?' · outside boundary':'');
    slot.append(title);
    if(dates){
      const [a,b,project,c,d,archive,metres,member]=dates;
      line(slot,'National · '+dateRange(a,b)+' · '+project);
      line(slot,'Archive · '+dateRange(c,d)+' · '+(archive||'by date only')+' · '+metres+' m grid');
      line(slot,member);
    }else line(slot,'No eligible second terrain date at this mapped water position.');
    line(slot,'The check uses a 1 m pixel on a mapped water feature. Survey heights can change with tides or earthworks. Water depth and bed elevation are unknown.');
    link(slot,'sources.html#water-surveys','How this location was checked');
    slot.hidden=false;
  }).catch(()=>{
    if(!slot.isConnected)return;
    const warn=line(parent,'Water comparison unavailable. Select the location again to retry.','surveyGap');
    warn.dataset.water='unavailable';slot.replaceWith(warn);
  });
}


export function fragmentNotice(parent,cell,fragment){
  const check=cell?.fragmentChecks?.[fragment];
  if(!Array.isArray(check))return;
  const [n,over,median]=check;
  const note=document.createElement('details');
  note.className='survey-check';note.dataset.result='review';note.dataset.fragment=fragment;
  const label=document.createElement('summary');
  label.textContent='This mapped section needs review';
  note.append(label);
  line(note,'On the part inside the catchment in '+cell.id+', '+format(over)+' of '+format(n)+' paired terrain samples differ by over 2 m. Median absolute difference '+median.toFixed(2)+' m.');
  if(n<25)line(note,'Fewer than 25 paired samples. This short section may cover only part of the feature.');
  if(/^(?:ea)?culvert_/.test(fragment))
    line(note,'The line marks a covered reach. Ground measurements do not establish the height of the pipe or its bed.');
  else line(note,'This comparison covers the section. The selected pixel may have a different result.');
  line(note,fragment);link(note,'docs/water-review.csv','Sections for review (CSV)',true);
  parent.append(note);
}
