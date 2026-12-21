import {intermittent} from './intermittent.js?v=avon-tides-v03';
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
    inputNotes(panel,cell);
  }
}

export function showWaterCheck(parent,cell,x,y,sheets,verified,nearLine) {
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
    title.textContent=(nearLine?'Mapped line vicinity':'Water pixel')+' · '+messages[band]+(outside?' · outside boundary':'');
    slot.append(title);
    if(nearLine){
      line(slot,'Near '+nearLine+'. The terrain check includes mapped alignments even when hidden. This pixel does not confirm water on the ground.');
      link(slot,'sources.html#bank-lines','Why the lines differ');
    }
    if(!outside&&dates&&inputConflict(cell.id,address)){
      slot.dataset.composite='review';
      title.textContent+=' · Check composite terrain';
      const note=line(slot,'At this position the 1 m composite terrain differs from each survey by more than 2 m. The display mesh can smooth the surface.','surveyGap');
      note.dataset.composite='both';
      link(slot,'sources.html#terrain-input','Read the terrain comparison');
    }
    if(dates){
      const [a,b,project,c,d,archive,metres,member]=dates;
      line(slot,'National · '+dateRange(a,b)+' · '+project);
      line(slot,'Archive · '+dateRange(c,d)+' · '+(archive||'by date only')+' · '+metres+' m grid');
      line(slot,member);
    }else line(slot,'No eligible second terrain date at this mapped position.');
    line(slot,'The check uses a 1 m pixel in the water survey mask. Survey heights can change with tides or earthworks. Water depth and bed elevation are unknown.');
    link(slot,'sources.html#water-surveys','How this location was checked');
    slot.hidden=false;
  }).catch(()=>{
    if(!slot.isConnected)return;
    const warn=line(parent,'Water comparison unavailable. Select the location again to retry.','surveyGap');
    warn.dataset.water='unavailable';slot.replaceWith(warn);
  });
}


export function fragmentNotice(parent,cell,fragment){
  inputSection(parent,cell,fragment);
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

// A distinct terrain comparison. No modification of the two flight bands.
const thirdByTile={"b_-27_9":6019,"b_-27_10":4899,"b_-26_9":11934,"b_-26_10":8946,"b_-26_11":2493,"b_-26_12":3570,"b_-25_9":577,"b_-25_10":55534,"b_-25_11":188518,"b_-24_8":1057,"b_-24_9":20387,"b_-24_10":171891,"b_-24_11":186,"b_-23_2":772,"b_-23_3":91,"b_-23_4":397,"b_-23_8":124,"b_-23_9":58770,"b_-23_10":105997,"b_-22_1":2683,"b_-22_2":8958,"b_-22_3":12287,"b_-22_4":4994,"b_-22_5":217,"b_-22_8":1934,"b_-22_9":111168,"b_-22_10":115787,"b_-21_-9":2060,"b_-21_-8":2388,"b_-21_1":3627,"b_-21_2":10268,"b_-21_3":10645,"b_-21_4":8020,"b_-21_5":1387,"b_-21_6":710,"b_-21_8":108751,"b_-21_9":25232,"b_-21_10":6659,"b_-21_11":5225,"b_-21_12":2637,"b_-21_13":167,"b_-20_2":2319,"b_-20_3":1445,"b_-20_4":7402,"b_-20_5":10054,"b_-20_6":112078,"b_-20_7":95168,"b_-20_8":58876,"b_-20_11":1273,"b_-20_12":1844,"b_-20_13":929,"b_-20_14":2632,"b_-19_-10":7060,"b_-19_-9":79,"b_-19_2":113,"b_-19_3":5086,"b_-19_4":187,"b_-19_5":414,"b_-19_6":162896,"b_-19_7":292,"b_-19_8":1161,"b_-19_9":161,"b_-19_14":1499,"b_-19_15":2320,"b_-18_-11":11736,"b_-18_-10":4308,"b_-18_-9":4433,"b_-18_-8":304,"b_-18_3":3432,"b_-18_4":4894,"b_-18_5":7175,"b_-18_6":95102,"b_-18_7":2616,"b_-18_8":2431,"b_-18_9":2290,"b_-18_14":2054,"b_-18_15":5139,"b_-17_-10":1499,"b_-17_-9":1479,"b_-17_-8":1185,"b_-17_-7":55,"b_-17_-6":304,"b_-17_3":30,"b_-17_4":536,"b_-17_5":7378,"b_-17_6":29992,"b_-17_7":16171,"b_-17_8":3145,"b_-17_9":964,"b_-16_-17":128,"b_-16_-16":102,"b_-16_-11":3682,"b_-16_-10":229,"b_-16_-9":8450,"b_-16_3":2204,"b_-16_4":15,"b_-16_5":22602,"b_-16_6":3022,"b_-16_7":1375,"b_-16_8":11409,"b_-16_9":151,"b_-15_-17":193,"b_-15_-16":23399,"b_-15_-15":3533,"b_-15_-10":16986,"b_-15_-9":7463,"b_-15_-8":21,"b_-15_3":2,"b_-15_4":818,"b_-15_5":6473,"b_-15_6":31108,"b_-15_7":1367,"b_-15_8":35,"b_-14_-18":1269,"b_-14_-17":2926,"b_-14_-16":12405,"b_-14_-15":696,"b_-14_-10":2279,"b_-14_-9":10971,"b_-14_3":145,"b_-14_4":1553,"b_-14_5":7530,"b_-14_6":14527,"b_-14_7":4213,"b_-13_-18":579,"b_-13_-17":10418,"b_-13_-16":5349,"b_-13_-15":1830,"b_-13_-10":3355,"b_-13_-9":12511,"b_-13_-8":2562,"b_-13_2":6407,"b_-13_3":2294,"b_-13_4":5195,"b_-13_5":11427,"b_-13_6":2519,"b_-12_-20":254,"b_-12_-19":3099,"b_-12_-18":7289,"b_-12_-17":6495,"b_-12_-15":1236,"b_-12_-14":3787,"b_-12_-13":505,"b_-12_-10":107,"b_-12_-9":11580,"b_-12_-8":801,"b_-12_2":4973,"b_-12_3":11390,"b_-12_4":9303,"b_-12_5":4,"b_-11_-19":1990,"b_-11_-18":9619,"b_-11_-17":234,"b_-11_-14":1810,"b_-11_-13":5199,"b_-11_-12":7291,"b_-11_-10":73,"b_-11_-9":17217,"b_-11_-8":741,"b_-11_1":10518,"b_-11_2":18567,"b_-11_3":17498,"b_-11_4":7409,"b_-11_16":831,"b_-10_-18":18937,"b_-10_-17":954,"b_-10_-14":3658,"b_-10_-13":2172,"b_-10_-12":10512,"b_-10_-11":1650,"b_-10_-9":13899,"b_-10_0":59,"b_-10_1":3390,"b_-10_2":11527,"b_-10_3":18814,"b_-10_4":7091,"b_-10_16":16135,"b_-10_17":6678,"b_-9_-19":25026,"b_-9_-18":14766,"b_-9_-17":3370,"b_-9_-13":2489,"b_-9_-12":10498,"b_-9_-11":1569,"b_-9_-9":12521,"b_-9_-8":1684,"b_-9_1":2236,"b_-9_2":14690,"b_-9_3":19533,"b_-9_4":486,"b_-9_15":708,"b_-9_16":6309,"b_-9_17":6534,"b_-8_-24":199,"b_-8_-18":19867,"b_-8_-17":1325,"b_-8_-13":5102,"b_-8_-12":11470,"b_-8_-11":1639,"b_-8_-9":5631,"b_-8_-8":4398,"b_-8_0":11682,"b_-8_1":10094,"b_-8_2":14627,"b_-8_3":11678,"b_-8_4":9521,"b_-8_16":7040,"b_-8_17":542,"b_-7_-25":1611,"b_-7_-18":13849,"b_-7_-17":9440,"b_-7_-13":855,"b_-7_-12":9612,"b_-7_-11":5133,"b_-7_-10":10682,"b_-7_-9":185,"b_-7_-8":8719,"b_-7_-5":11983,"b_-7_-2":530,"b_-7_-1":7844,"b_-7_0":12130,"b_-7_1":9899,"b_-7_2":24243,"b_-7_3":5740,"b_-7_4":5,"b_-7_15":3327,"b_-7_16":10550,"b_-7_17":1812,"b_-7_18":51,"b_-6_-20":2361,"b_-6_-18":17854,"b_-6_-17":15661,"b_-6_-12":520,"b_-6_-11":14479,"b_-6_-10":256,"b_-6_-8":6070,"b_-6_-7":6801,"b_-6_-5":2052,"b_-6_-4":3191,"b_-6_-3":1779,"b_-6_-2":313,"b_-6_-1":5722,"b_-6_0":3470,"b_-6_1":415,"b_-6_2":3859,"b_-6_3":2323,"b_-6_5":1193,"b_-6_6":2674,"b_-6_7":74408,"b_-6_8":2802,"b_-6_15":4696,"b_-6_16":3366,"b_-6_17":9148,"b_-6_18":225,"b_-6_19":4394,"b_-6_20":2889,"b_-6_21":2316,"b_-5_-25":5425,"b_-5_-24":5536,"b_-5_-23":2300,"b_-5_-22":598,"b_-5_-20":13803,"b_-5_-19":319,"b_-5_-18":26933,"b_-5_-17":23550,"b_-5_-11":16173,"b_-5_-10":2779,"b_-5_-9":684,"b_-5_-8":109,"b_-5_-7":9080,"b_-5_-4":2430,"b_-5_-3":12405,"b_-5_-2":6800,"b_-5_-1":13070,"b_-5_0":5411,"b_-5_4":828,"b_-5_5":6630,"b_-5_6":6327,"b_-5_7":38516,"b_-5_8":9126,"b_-5_14":486,"b_-5_15":5079,"b_-5_16":5830,"b_-5_17":3268,"b_-5_18":5595,"b_-5_19":5245,"b_-5_20":8231,"b_-5_21":5282,"b_-4_-26":1158,"b_-4_-25":5968,"b_-4_-24":11015,"b_-4_-23":12589,"b_-4_-22":42884,"b_-4_-21":59598,"b_-4_-20":5383,"b_-4_-19":8099,"b_-4_-18":10283,"b_-4_-17":4997,"b_-4_-11":3852,"b_-4_-10":17120,"b_-4_-9":264,"b_-4_-8":772,"b_-4_-7":13063,"b_-4_-6":24,"b_-4_-5":91,"b_-4_-4":1223,"b_-4_-3":204,"b_-4_-2":10685,"b_-4_-1":4110,"b_-4_0":1513,"b_-4_6":717,"b_-4_7":1723,"b_-4_8":3106,"b_-4_15":1178,"b_-4_16":7416,"b_-4_17":6850,"b_-4_18":3305,"b_-4_19":155,"b_-4_20":435,"b_-4_21":263,"b_-3_-27":24,"b_-3_-26":9173,"b_-3_-25":4760,"b_-3_-24":2244,"b_-3_-23":3227,"b_-3_-22":2775,"b_-3_-21":11266,"b_-3_-20":6913,"b_-3_-19":3468,"b_-3_-18":12338,"b_-3_-17":1896,"b_-3_-10":6566,"b_-3_-9":13989,"b_-3_-7":14228,"b_-3_-6":1122,"b_-3_-5":1205,"b_-3_-4":565,"b_-3_-3":688,"b_-3_-2":4717,"b_-3_-1":4624,"b_-3_0":326,"b_-3_14":8,"b_-3_15":6132,"b_-3_16":6477,"b_-3_17":1597,"b_-2_-26":10597,"b_-2_-25":8750,"b_-2_-24":3303,"b_-2_-23":4954,"b_-2_-22":6942,"b_-2_-21":1180,"b_-2_-20":79,"b_-2_-19":10510,"b_-2_-18":9302,"b_-2_-17":13357,"b_-2_-16":587,"b_-2_-10":230,"b_-2_-9":371,"b_-2_-8":12067,"b_-2_-7":1379,"b_-2_-6":9870,"b_-2_-5":782,"b_-2_-4":10,"b_-2_-3":170,"b_-2_-2":1301,"b_-2_-1":564,"b_-2_14":550,"b_-2_15":12795,"b_-2_16":3416,"b_-2_17":2128,"b_-1_-26":7802,"b_-1_-25":20707,"b_-1_-24":8942,"b_-1_-23":8001,"b_-1_-22":11290,"b_-1_-21":2440,"b_-1_-20":4802,"b_-1_-19":13312,"b_-1_-18":15045,"b_-1_-17":21214,"b_-1_-16":5514,"b_-1_-15":905,"b_-1_-10":690,"b_-1_-9":8068,"b_-1_-8":14694,"b_-1_-7":7677,"b_-1_-6":10511,"b_-1_-5":5439,"b_-1_-4":139,"b_-1_-3":79,"b_-1_15":374,"b_-1_16":177,"b_-1_17":113,"b_0_-25":3032,"b_0_-24":14089,"b_0_-23":13312,"b_0_-22":26859,"b_0_-21":11266,"b_0_-20":3528,"b_0_-19":1821,"b_0_-18":132,"b_0_-17":19378,"b_0_-16":408,"b_0_-15":778,"b_0_-9":3307,"b_0_-8":1195,"b_0_-7":7896,"b_0_-6":16098,"b_0_-5":19613,"b_0_-4":1179,"b_0_-3":408,"b_1_-24":8739,"b_1_-23":16233,"b_1_-22":24822,"b_1_-21":18562,"b_1_-20":1723,"b_1_-19":296,"b_1_-18":19301,"b_1_-17":27118,"b_1_-16":62379,"b_1_-15":6369,"b_1_-14":1067,"b_1_-9":193,"b_1_-8":1395,"b_1_-7":2704,"b_1_-5":13541,"b_1_-4":3049,"b_2_-24":4304,"b_2_-23":6843,"b_2_-22":3724,"b_2_-21":5390,"b_2_-20":21510,"b_2_-19":31258,"b_2_-18":7689,"b_2_-17":1336,"b_2_-16":64294,"b_2_-15":28012,"b_2_-14":4025,"b_2_-9":518,"b_2_-8":466,"b_2_-7":22199,"b_2_-6":14588,"b_2_-5":24947,"b_2_-4":26377,"b_2_-3":9761,"b_3_-22":1187,"b_3_-21":6136,"b_3_-20":6019,"b_3_-19":8904,"b_3_-18":1255,"b_3_-17":625,"b_3_-16":5170,"b_3_-15":20317,"b_3_-14":17037,"b_3_-13":34328,"b_3_-12":7116,"b_3_-10":6050,"b_3_-9":2233,"b_3_-8":9590,"b_3_-7":21867,"b_3_-6":20486,"b_3_-3":6295,"b_4_-21":14635,"b_4_-20":13618,"b_4_-19":37854,"b_4_-18":1445,"b_4_-17":923,"b_4_-14":677,"b_4_-13":3010,"b_4_-12":18546,"b_4_-11":17515,"b_4_-10":17756,"b_4_-9":18787,"b_4_-8":9075,"b_4_-7":10021,"b_4_-6":8600,"b_5_-21":390,"b_5_-20":2844,"b_5_-19":7586,"b_5_-18":594,"b_5_-17":1504,"b_5_-16":181,"b_5_-11":1020,"b_5_-10":2504,"b_5_-9":17078,"b_5_-8":2724,"b_5_-7":450,"b_5_13":2,"b_5_14":478,"b_6_-22":179,"b_6_-10":205,"b_6_-9":417,"b_6_-8":3736,"b_6_14":443,"b_7_-22":2271,"b_7_-21":112,"b_7_-20":3339,"b_7_-12":597,"b_7_-11":1327,"b_7_-10":5560,"b_7_-9":4077,"b_7_-8":2450,"b_7_-7":1879,"b_7_16":1185,"b_7_17":8027,"b_7_18":2052,"b_8_-12":767,"b_8_-11":8463,"b_8_-10":3110,"b_8_-9":4461,"b_8_-8":11562,"b_8_-7":28260,"b_8_-6":13857,"b_8_17":531,"b_8_18":8090,"b_8_19":12143,"b_8_20":1483,"b_9_-14":5821,"b_9_-13":2219,"b_9_-12":6962,"b_9_-11":922,"b_9_-10":873,"b_9_-9":6938,"b_9_-8":6255,"b_9_-7":32030,"b_9_-6":16762,"b_9_-5":10610,"b_9_19":10556,"b_10_-15":4498,"b_10_-14":3275,"b_10_-13":7107,"b_10_-12":13738,"b_10_-11":17269,"b_10_-10":6026,"b_10_-9":16367,"b_10_-8":703,"b_10_-7":5814,"b_10_-6":13560,"b_10_-5":26377,"b_10_19":1450,"b_10_20":15000,"b_10_23":2052,"b_11_-15":337,"b_11_-14":5462,"b_11_-13":1462,"b_11_-12":156,"b_11_-11":3410,"b_11_-10":3108,"b_11_-9":9152,"b_11_-8":4794,"b_11_-7":387,"b_11_-6":13194,"b_11_-5":15454,"b_11_4":3405,"b_11_19":2123,"b_11_20":2485,"b_11_21":16402,"b_11_22":675,"b_12_-8":3037,"b_12_-7":1091,"b_12_-6":4461,"b_12_4":11645,"b_12_5":275,"b_12_6":2248,"b_12_7":659,"b_12_8":114,"b_12_19":3858,"b_12_20":7802,"b_12_21":13563,"b_12_22":1243,"b_12_23":1868,"b_13_-7":428,"b_13_-6":12214,"b_13_-5":11030,"b_13_-4":3021,"b_13_-3":23062,"b_13_-2":4452,"b_13_-1":6390,"b_13_4":1122,"b_13_5":4532,"b_13_6":6617,"b_13_7":3961,"b_13_8":674,"b_13_19":3680,"b_13_20":2780,"b_13_21":8624,"b_13_22":1957,"b_13_23":1182,"b_14_-6":8315,"b_14_-5":4319,"b_14_-4":8464,"b_14_-3":6310,"b_14_-2":22480,"b_14_-1":17641,"b_14_0":6267,"b_14_5":1341,"b_14_6":9682,"b_14_7":5894,"b_14_8":4018,"b_14_21":2687,"b_14_22":699,"b_15_-6":11828,"b_15_-5":907,"b_15_-4":6231,"b_15_-3":4789,"b_15_-2":2063,"b_15_-1":4648,"b_15_0":18250,"b_15_1":3258,"b_15_5":16247,"b_15_6":14659,"b_15_7":15127,"b_15_8":4785,"b_15_9":447,"b_15_22":5001,"b_15_23":7034,"b_16_-6":5133,"b_16_-5":4332,"b_16_-4":1987,"b_16_-3":3277,"b_16_-2":155,"b_16_5":2511,"b_16_6":4191,"b_16_7":12646,"b_16_8":4116,"b_16_9":1130,"b_16_20":16,"b_16_21":12251,"b_16_22":8811,"b_16_23":10,"b_17_5":2222,"b_17_6":4368,"b_17_7":16861,"b_17_8":9224,"b_17_19":382,"b_17_20":14859,"b_17_21":24646,"b_17_22":239,"b_18_5":1720,"b_18_6":2123,"b_18_7":64,"b_18_19":17067,"b_18_20":23377,"b_18_21":865,"b_18_22":59,"b_19_5":1061,"b_19_6":1660,"b_20_3":9,"b_21_-6":99,"b_21_2":5280,"b_21_3":50845,"b_21_4":10403,"b_21_11":3370,"b_21_12":3017,"b_22_-8":3153,"b_22_-7":2842,"b_22_-6":5900,"b_22_-5":1281,"b_22_2":328,"b_22_3":985,"b_22_4":12004,"b_22_11":516,"b_22_12":32,"b_23_-8":640,"b_23_-7":8323,"b_23_-6":2229,"b_23_-5":18343,"b_23_-4":10398,"b_23_2":135,"b_23_3":493,"b_23_4":15940,"b_23_5":524,"b_23_11":6674,"b_23_13":3463,"b_24_-7":9955,"b_24_-5":15554,"b_24_-4":2559,"b_24_2":1451,"b_24_3":16049,"b_24_4":11690,"b_24_5":6366,"b_24_10":5,"b_24_11":5119,"b_25_-8":235,"b_25_-7":11,"b_25_-6":1493,"b_25_-5":9143,"b_25_-4":7010,"b_25_3":854,"b_25_4":19824,"b_25_5":3556,"b_26_-8":100,"b_26_-7":764,"b_26_-6":3118,"b_26_-5":551,"b_28_15":347,"b_29_15":7723,"b_29_16":4380,"b_30_14":1203,"b_30_15":12410,"b_30_16":1970,"b_30_17":515,"b_31_15":10751,"b_31_16":626,"b_32_15":841,"b_32_16":992,"b_33_14":1139,"b_33_15":702};
const inputReview={"b_-27_10":{"drain_osm_w30046961_0":[3,0,1.48,0]},"b_-25_10":{"brook_osm_w751429554_0":[36,0,1.02,0],"centreline_or_59ece88873d14b96bd22ac5b215c9aaf_0":[216,0,1.04,0],"culvert_osm_w1101829624_0":[25,21,3.38,0],"eachannel_ea_369619_0":[215,0,1.04,0]},"b_-25_11":{"eachannel_ea_369619_0":[11,0,1.02,0],"pond_osm_w335175600_0":[463,0,1.16,0]},"b_-24_9":{"brook_osm_w1204053932_2":[59,3,1.18,0],"centreline_or_01d6c0c08fbe4a18be1582f2a24f3688_0":[263,0,1.46,0],"eachannel_ea_369630_0":[267,0,1.46,0],"tidal_os_f6f3ca9d59b4433f9b7d77ea0d8d8e2d_0":[16725,621,1.46,0]},"b_-24_10":{"centreline_or_01d6c0c08fbe4a18be1582f2a24f3688_0":[319,0,1.24,0],"centreline_or_59ece88873d14b96bd22ac5b215c9aaf_0":[1388,0,1.12,0],"eachannel_ea_369619_0":[1340,0,1.12,0],"eachannel_ea_369630_0":[365,0,1.22,0]},"b_-23_9":{"centreline_or_01d6c0c08fbe4a18be1582f2a24f3688_0":[592,0,1.5,0],"eachannel_ea_369630_0":[592,0,1.5,0],"tidal_os_f6f3ca9d59b4433f9b7d77ea0d8d8e2d_0":[40689,589,1.34,0]},"b_-23_10":{"centreline_or_000a46563240487d808fdebece4734d4_0":[732,0,1.2,0],"centreline_or_01d6c0c08fbe4a18be1582f2a24f3688_0":[526,0,1.28,0],"eachannel_ea_369630_0":[857,0,1.26,0],"eachannel_ea_369631_0":[404,0,1.2,0]},"b_-22_8":{"stream_os_5a682f9cf20249b998e72a732d2ffc89_0":[164,50,1.19,1]},"b_-22_9":{"brook_osm_w30046744_0":[27,12,1.56,0],"canal_osm_w1418178390_0":[140,42,1.08,0],"centreline_or_000a46563240487d808fdebece4734d4_0":[259,0,1.26,0],"centreline_or_66c0f486cdc24ae6bb1aba3cca11cbc3_0":[890,0,1.12,0],"eachannel_ea_369631_0":[174,0,1.28,0],"eachannel_ea_369632_0":[997,0,1.12,0]},"b_-22_10":{"centreline_or_000a46563240487d808fdebece4734d4_0":[1467,0,1.16,0],"eachannel_ea_369631_0":[1467,0,1.16,0]},"b_-21_8":{"centreline_or_66c0f486cdc24ae6bb1aba3cca11cbc3_0":[1348,1348,5.06,0],"eachannel_ea_369632_0":[650,650,5.16,0],"eachannel_ea_369646_0":[691,691,5.0,0],"tidal_os_f6f3ca9d59b4433f9b7d77ea0d8d8e2d_0":[108725,52344,1.8,0]},"b_-21_9":{"centreline_or_66c0f486cdc24ae6bb1aba3cca11cbc3_0":[255,0,1.02,0]},"b_-21_10":{"brook_osm_w314331199_2":[9,6,2.12,0],"brook_osm_w314331199_3":[8,8,2.54,0]},"b_-20_6":{"brook_osm_w1256336638_0":[22,22,2.06,0],"brook_osm_w1256336638_1":[37,37,2.44,0],"brook_osm_w895985081_0":[12,6,2.02,0],"centreline_or_58464fc8b34545c88816f1c313a784e3_0":[63,17,1.66,0],"centreline_or_5cba230230af4b4b8d0534bfd5b601b9_0":[327,190,2.04,0],"centreline_or_655ad8480d4a4a07ad2200520b0e5991_0":[185,185,2.36,0],"centreline_or_66c0f486cdc24ae6bb1aba3cca11cbc3_0":[599,599,3.14,0],"centreline_or_737cce730c604855a7f8c4aa596135a7_0":[47,1,1.52,0],"centreline_or_7a595a3d2c724752a40f1a59e1dd2bbd_0":[236,86,1.8,0],"centreline_or_88ee976de8d241b887e967e5bfdfef71_0":[130,0,1.6,0],"centreline_or_bf2496fd876b4bf2a644094c1f3273cb_0":[185,185,3.02,0],"centreline_or_e1a07689f259421db61540ea72b14646_0":[37,16,1.66,0],"eachannel_ea_369530_0":[587,375,3.02,0],"eachannel_ea_369546_0":[43,0,1.2,0],"eachannel_ea_369647_0":[1035,890,3.08,0],"eachannel_ea_369648_0":[460,190,1.98,0],"eachannel_ea_370635_0":[56,28,1.95,0],"tidal_os_752a3254f5b84a198b58b1b4c93ff06c_0":[2959,2848,7.38,0],"tidal_os_febb93edee7043adb0ba2b79c4b34f84_0":[74531,25078,1.02,0],"tidal_osm_w164062056_0":[1866,534,0.72,0],"tidal_osm_w42681310_0":[1065,262,1.06,0]},"b_-20_7":{"brook_osm_w751429554_0":[21,21,3.96,0],"centreline_or_66c0f486cdc24ae6bb1aba3cca11cbc3_0":[1298,1298,4.06,0],"eachannel_ea_369646_0":[217,217,4.96,0],"eachannel_ea_369647_0":[1083,1083,4.04,0],"tidal_os_f6f3ca9d59b4433f9b7d77ea0d8d8e2d_0":[85287,42912,2.04,0],"tidal_os_febb93edee7043adb0ba2b79c4b34f84_0":[5803,2417,1.42,0],"tidal_osm_w164062056_0":[1590,812,2.08,0]},"b_-20_8":{"centreline_or_66c0f486cdc24ae6bb1aba3cca11cbc3_0":[718,718,5.04,0],"culvert_osm_w1449669090_0":[15,11,2.24,0],"eachannel_ea_369646_0":[720,720,5.06,0],"tidal_os_f6f3ca9d59b4433f9b7d77ea0d8d8e2d_0":[57145,28187,1.94,0]},"b_-19_6":{"canal_osm_w177011754_0":[2874,2108,2.54,0],"centreline_or_88ee976de8d241b887e967e5bfdfef71_0":[1103,195,1.44,0],"eachannel_ea_369648_0":[1104,199,1.44,0]},"b_-15_9":{"brook_osm_w15924216_2":[15,0,1.1,1],"drain_osm_w1449669078_0":[240,177,3.16,0],"eachannel_ea_487853_0":[325,159,1.96,0]},"b_-11_-21":{"pond_os_b7c7c8cc82174c03bb50ac2dae1266ea_0":[207,107,2.26,0]},"b_-11_-20":{"pond_os_b7c7c8cc82174c03bb50ac2dae1266ea_0":[5335,3946,4.44,0]},"b_-10_-20":{"pond_os_b7c7c8cc82174c03bb50ac2dae1266ea_0":[1890,649,0.66,0]},"b_-6_-19":{"pond_os_09a478eec8ca4a2582888aea187e95e7_0":[1839,738,1.52,0]},"b_-4_9":{"pond_os_067df5b11ae14c97bd76d86838ed4f23_0":[1045,64,1.44,0]},"b_-1_-19":{"pond_os_dadb05830d294ee597cf45c4f0ac07f8_0":[252,8,1.44,1]},"b_-1_-18":{"pond_os_a67f340b767d4214bafb38f88d14bde8_0":[29,2,1.74,1]},"b_-1_-2":{"brook_osm_w222755765_0":[27,17,2.76,0],"brook_osm_w35467275_0":[31,23,2.72,0],"brook_osm_w35467275_1":[18,18,4.82,0],"centreline_or_0fe0b445df204620b2add678b3aa9e7a_0":[58,52,4.69,0],"pond_os_08e8b3d9845d4dc385d16354348683c1_0":[256,256,4.78,0],"pond_os_68ef591189e2488d93010c881f9ed999_0":[141,141,4.1,0],"river_os_b81ea9612396444b9bae8ff458ada538_0":[185,63,1.78,0],"river_os_f17b11115908496783933c8c75f6b26c_0":[401,250,2.94,0],"river_osm_r383291_0":[962,460,1.96,0],"river_osm_w277057264_0":[560,250,1.65,0],"river_osm_w277057264_1":[505,439,4.66,0]},"b_-1_2":{"brook_osm_w222738982_0":[7,5,2.08,0]},"b_1_-17":{"brook_osm_w482036141_0":[6,1,1.83,0],"brook_osm_w482036147_0":[5,0,1.9,0],"eachannel_ea_370710_0":[90,0,1.32,0],"river_os_a661e3f3feb04ce98b7d13108a58db13_1":[233,1,1.34,0]},"b_8_8":{"brook_osm_w78433477_0":[6,0,1.64,0]},"b_15_8":{"pond_os_0b33505990ae40119af4b025d49eeb80_0":[1054,920,2.51,1],"pond_os_44edb3f3857c48a08bd4e715b3c4593f_0":[2332,267,1.44,1],"pond_os_94b4254c36184244bbb9213f5f048423_0":[593,245,1.9,1]},"b_16_8":{"pond_os_44edb3f3857c48a08bd4e715b3c4593f_0":[290,0,1.22,1],"pond_osm_w1219818411_0":[897,22,1.1,0]},"b_18_8":{"brook_osm_w125823241_3":[13,0,1.2,0]},"b_23_4":{"brook_osm_w938694357_0":[7,0,1.38,1],"eaculvert_ea_40286_0":[10,0,1.21,1]},"b_23_6":{"pond_osm_w732981663_0":[402,0,1.24,0]},"b_24_12":{"pond_os_42b627467f714005bfae70dfb3f722cc_0":[249,0,1.26,0]},"b_24_19":{"culvert_osm_w1063743185_0":[17,0,1.26,1]}};
const exceptional={"b_-22_8":[675714,675715,676714,676715,695698,695701,696697,696699,697695,697698,698693,698696,699692,699694,700690,700692,719659,719660,720657,720659,721656,721658,722654,722657,723652,723655,724651,724653,725649,725652,726647,726650,727646,727648,728644,728647,729643,729645,748630,748631,749629,749632,750628,750632,751628,751633,752628,752633,753628,753633,781622,781623,782621,782623,783621,783622,784621,784622,785621,785622,786621,786622,787621,787622,788621,788622,789621,789622,810625,810626,812626,812627,813627,813628,814627,814629,815628,815630,816629,816630,817629,817631,818630,818632,819631,819633,820632,820634,821633,821634,822633,822635,823634,823636,824635,824637,825636,825638,826637,826638,827637,827639,828638,828639,829638,829639,830638,830639,831638,831639,832638,832640],"b_-16_9":[45000,45001],"b_-15_9":[119088,119089,120088,120089,121089,121090,122089,122090,123089,123091,124090,124091,125090,125092,126091,126092,127091,127092,128091,128093,129092,129093,130092,130093,131092,131094,132093,132094,133093,133094,134093,134095,135094,135095,136094,136096,137095,137096,138095,138096,139095,139097],"b_-11_-20":[1946,1949,1968,1979,2948,2954,2964,2981,3949,3959,3960,3984,4949,4986,5955,5988,6955,6990,7958,7992,8960,8994,9962,9996,10942,10945,10968,10998,11941,11946,11973,12000,12939,12947,12974,13000,13939,13948,13975,14000,14939,14948,14975,15000,15939,15948,15976,16000,16940,16949,16976,17000,17940,17949,17977,18000,18940,18949,18978,18979,18983,19000,19940,19950,19986,19993,19996,20000,20941,20950,20997,21000,21941,21951,21997,22000,22942,22952,22998,23000,23942,23953,23999,24000,24943,24953,24999,25000,25943,25954,25999,26000,26944,26955,27942,27956,28936,28957,29933,29957,30931,30958,31930,31959,32928,32960,33927,33959,34926,34952,35926,35946,36925,36940,37925,37938,38924,38936,39924,39934,40923,40933,41923,41933,42923,42932,43923,43932,44923,44932,45922,45931,46923,46931,47923,47931,48923,48931,49923,49932,50924,50932,51924,51933,52925,52934,53925,53935,54926,54936,55927,55936,56927,56937,57928,57938,58929,58938,59929,59939,60929,60940,61930,61941,62933,62941,63935,63942,64936,64943,65936,65944,66937,66945,67939,67946,68940,68942],"b_-10_-20":[11000,11001,12000,12004,13000,13006,14000,14009,15000,15011,16000,16014,17000,17016,18000,18016,19000,19016,20000,20016,21000,21016,22000,22017,23000,23017,24000,24017,25000,25017,26000,26017,27001,27017,28002,28017,29003,29016,30005,30014],"b_-1_-19":[223012,223013,224012,224013,225011,225012,227010,227011,228009,228010,231006,231007,232005,232006],"b_-1_-2":[314155,314156,317064,317066,317151,317152,318063,318066,318149,318150,319055,319057,319063,319065,320051,320052,320063,320064,320145,320146,321047,321048,321143,321144,322042,322045,323038,323042,323140,323141,324034,324037,324138,324139,326025,326027,327021,327025,328016,328020,333002,333011,334000,334001,708069,708070,709069,709070,709071,709073,710068,710070,710074,710076,711073,711074,711076,711078,711079,711080,712078,712079,712080,712083,713084,713086,714087,714088,714089,714090,715067,715068,715088,715089,715090,715093,716092,716093,717066,717067,717091,717093,718066,718067,718090,718093,719090,719092,720090,720092,721067,721069,721070,721071,721090,721092,722051,722054,722070,722075,722090,722091,723054,723057,723073,723074,723075,723077,723090,723091,724053,724054,724057,724060,724077,724079,724081,724085,724090,724091,725058,725059,725060,725063,725080,725084,725089,725090,726061,726063,726085,726090,727061,727063,727087,727090,728061,728063,729061,729062,730060,730062,731052,731058,731060,731062,732049,732056,732057,732059,732060,732061,733053,733055,733060,733061,893205,893206,896203,896204,897202,897203,900200,900201,901199,901200,904197,904198,905196,905197,909193,909194,912191,912192,913190,913191,916188,916189,917187,917188,918186,918187,921184,921185,922183,922184,925181,925182,926180,926181,946168,946169],"b_-1_-1":[94135,94136,95135,95136,96135,96137,97135,97138,98135,98138,99135,99137,100135,100137,101135,101136,102135,102136,103135,103136],"b_15_8":[864939,864941,865939,865943,866939,866943,867923,867925,867939,867944,868923,868926,868939,868944,869923,869926,869927,869932,869936,869937,869938,869944,870923,870935,870936,870942,871923,871936,871940,871941,872924,872935,873924,873934,874923,874932,875922,875929,876922,876926,878685,878690,879684,879692,880683,880695,881683,881698,882682,882705,883682,883722,883723,883724,884683,884724,885683,885723,886683,886725,887683,887724,888684,888724,889684,889725,890684,890726,891685,891726,892685,892726,893685,893728,894685,894729,895686,895728,896686,896689,896692,896728,897686,897688,897695,897729,898698,898728,899701,899729,900703,900730,901706,901729,902709,902728,903712,903728,904714,904727,905717,905727,906720,906729,907723,907727,908725,908728,911764,911768,911769,911770,912762,912772,913762,913776,914761,914778,915760,915778,916760,916779,917760,917779,918760,918779,919761,919778,920761,920777,921761,921777,922762,922776,923763,923775,924764,924774,925765,925773,926766,926771,927766,927770]};
export function inputConflict(key,address){
  const intervals=exceptional[key];
  if(!Array.isArray(intervals)||!Number.isInteger(address)||address<0||address>=1e6)return false;
  let lo=0,hi=intervals.length/2;
  while(lo<hi){
    const i=(lo+hi)>>>1;
    if(intervals[2*i]>address)hi=i;else lo=i+1;
  }
  return lo>0&&address<intervals[2*lo-1];
}

function inputNotes(panel,cell){
  const n=thirdByTile[cell.id];
  if(n){
    line(panel,'A separate flight also covers '+format(n)+' of the paired water positions in this square. Coverage varies within the square.');
    link(panel,'sources.html#terrain-input','Comparison dates and coverage');
  }
  if(cell.id==='b_15_8'){
    line(panel,'The original surveys agree within 2 m at all 4,785 positions. The terrain used here differs from at least one survey by over 2 m at 1,432 positions. Median of the larger differences 1.56 m.','surveyGap');
  }
}
function inputSection(parent,cell,id){
  const entry=inputReview[cell?.id]?.[id];
  if(!Array.isArray(entry))return;
  const [paired,over,median,additional]=entry;
  const check=document.createElement('details'),label=document.createElement('summary');
  check.className='survey-check';check.dataset.inputSection=id;
  check.dataset.result='review';
  label.textContent='Check the terrain used for this section';
  check.append(label);
  line(check,'The composite differs from at least one of the two terrain surveys by over 2 m at '+format(over)+' of '+format(paired)+' locations in '+cell.id+'. Median of the larger absolute differences '+median.toFixed(2)+' m.');
  if(additional)line(check,'The original two surveys pass the section thresholds when compared with each other.');
  if(paired<25)line(check,'This is a short section with fewer than 25 paired samples.');
  line(check,'Survey dates can affect this result. Water level remains unknown.');
  line(check,id);link(check,'docs/terrain-input.csv','Selected section comparisons (CSV)',true);
  parent.append(check);
}

export function seasonalNotice(parent,code){
  const hit=intermittent[code];
  if(!Array.isArray(hit))return;
  const [source,version]=hit,own=source===code;
  const info=document.createElement('div');
  info.className='reported-site';info.dataset.intermittent=source;
  line(info,own?'OSM marks this water body as intermittent.':'An OSM feature marked intermittent overlaps this OS outline over at least 90% of each area. The link is inferred.');
  line(info,'Short blue marks indicate that the area can be dry. No current water level is shown.');
  line(info,'OSM '+source.slice(4)+' v'+version);
  link(info,'sources.html#terrain-input','Footprint and survey checks');
  parent.append(info);
}
