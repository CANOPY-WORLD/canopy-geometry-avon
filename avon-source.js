// The original viewer indices authenticate decoded geometry. These length
// records also cover gzip bodies as stored, map sheets and the context index.
const manifest={path:'avon-sizes.json.gz',gzip:true,bytes:539487};
const digest='676f80c92fbc98e17215f6c72b0d33131e4a65a4039bf6dd16a1ce34e278d04e';
let ready;
async function catalogue(readLocal){
  if(!ready)ready=readLocal(manifest,digest).then(JSON.parse).then(index=>{
    atlasNotice({name:manifest.path,level:0});
    return index;
  }).catch(error=>{
    ready=null;
    return reject(manifest.path,'Release index could not be verified. '+error.message);
  });
  return ready;
}

export const avonRevision='e51129ece99bc1df49d00e913afe09b1c4a6b19a';
const origins=[
  'https://srst-by722.github.io/avon-catchment-geometry-atlas/',
  'https://raw.githubusercontent.com/SRST-by722/avon-catchment-geometry-atlas/'+avonRevision+'/'
];
const sections=new Set(["terrain","realm","atlas","buildings","details","districts","building-evidence","find","context","checks","aprons","coast"]);
export function inAvonAtlas(name) {
  const end=name.indexOf('/');
  return end>0 && sections.has(name.slice(0,end));
}

// Workers may be recycled or run different jobs on retry. The page tracks
// individual files so one good tile cannot clear a different tile's warning.
const issues=new Map();
export function atlasNotice({name,level,text}) {
  if(typeof document==='undefined'){
    if(typeof self!=='undefined' && typeof self.postMessage==='function')
      self.postMessage({atlasNotice:{name,level,text}});
    return;
  }
  if(level){
    if(issues.get(name)?.text===text)return;
    issues.set(name,{level,text});
  }else if(!issues.delete(name))return;
  const label=document.getElementById('atlasNotice');
  const state=document.documentElement.dataset;
  if(!issues.size){
    delete state.avonMirror;
    if(label){label.hidden=true;label.textContent=''}
    return;
  }
  let first;
  for(const issue of issues.values()){
    if(!first||issue.level>first.level)first=issue;
    if(first.level===3)break;
  }
  state.avonMirror=first.level===3?'failed':first.level===2?'rejected':'backup';
  if(label){
    label.dataset.level=String(first.level);
    label.setAttribute('role',first.level>1?'alert':'status');
    if(label.textContent!==first.text)label.textContent=first.text;
    label.hidden=false;
  }
  if(level>1 && first.text===text)console.error(text);
}

function reject(name,text) {
  const message='Avon atlas · '+text;
  atlasNotice({name,level:3,text:message});
  throw Error(message);
}

function bad(reason) {
  const error=Error(reason);
  error.integrity=true;
  return error;
}

async function checked(url,timeout,wire,length,expected,packed,unpack) {
  const response=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
    redirect:'error',signal:AbortSignal.timeout(timeout)});
  if(!response.ok)throw Error('HTTP '+response.status);
  let bytes=await response.arrayBuffer();
  if(packed && bytes.byteLength>=2 && new DataView(bytes).getUint16(0)===0x1f8b){
    if(bytes.byteLength!==wire)throw bad('Gzip length mismatch');
    try { bytes=await unpack(bytes,length); }
    catch { throw bad('Invalid gzip data or decoded length'); }
  }
  // Some CDNs remove the gzip wrapper in transit.
  if(bytes.byteLength!==length)throw bad('Decoded length mismatch');
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if(hex!==expected)throw bad('SHA-256 mismatch');
  return bytes;
}

export async function avonFile(ref,expected,unpack,readLocal) {
  const {sizes,extra}=await catalogue(readLocal);
  const name=ref.path;
  if(!Object.hasOwn(sizes,name))return reject(name,'Unknown file in this release.');
  const entry=sizes[name], packed=Array.isArray(entry);
  const wire=packed?entry[0]:entry, length=packed?entry[1]:entry;
  const pinned=extra[name];
  if(pinned && expected!=null && expected!==pinned)return reject(name,'SHA-256 index mismatch for '+name);
  expected=expected??pinned;
  if(!/^[a-f0-9]{64}$/.test(expected)||Boolean(ref.gzip)!==packed||
     (ref.bytes!=null && ref.bytes!==length))return reject(name,'Invalid descriptor for '+name);
  let primary;
  for(let i=0;i<origins.length;i++){
    const url=origins[i]+name+(i?'':'?v='+avonRevision.slice(0,12)+'-'+expected.slice(0,12));
    try {
      const bytes=await checked(url,i?20000:10000,wire,length,expected,packed,unpack);
      if(primary){
        const note=primary.integrity
          ? primary.message+' on Pages for '+name+'. Using the verified backup.'
          : 'Using the verified backup for Avon map data.';
        atlasNotice({name,level:primary.integrity?2:1,text:note});
      }else atlasNotice({name,level:0});
      return ref.binary?bytes:new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    } catch(error) {
      if(!i){primary=error;continue}
      const detail=e=>e.integrity||/^HTTP [0-9]+$/.test(e.message)?e.message:'Connection failed';
      return reject(name,'Could not verify '+name+'. Pages — '+detail(primary)+'. Backup — '+detail(error)+'.');
    }
  }
}
