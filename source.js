import {inAvonAtlas,avonFile} from './avon-source.js?v=avon-atlas-e51129ece9-v02';
// Use the reviewed release of BoHan Ye's London Geometry Atlas, including
// the Three.js engine derived from the original CANOPY district viewer.
const revision = '02f66f964a0a897f13719cf4c1454fad32a659db';
const hosts = [
  'https://srst-by722.github.io/london-geometry-atlas/',
  'https://raw.githubusercontent.com/SRST-by722/london-geometry-atlas/' + revision + '/'
];
const hashes = {
  'viewer/engine.js':'7357d8617c693b08a56b5ab67d03ae5f90b2d4254b907039c764c5d34ea818e0',
  'viewer/finishes.js':'d423a2c5ca02a13a54600e9446db93a8bb05948c71d64454fd254378e2de535b',
  'assemble.js':'355015bb3aa473a5ce6dd04cb1461979e8202b112ca6b4f722c667f46b91da75',
  'status.json':'3436722d5b284bafe8ee6a80599e9f7c0b64732fc78c339ede9e1335e635ae1b',
  'coverage.json':'4b5f341022b7be9b82b7ab242d5f02ca0388b253159a295df84a877cc4b18df0'
};

// Pages serves static gzip files. Some proxies already decode Content-Encoding.
// In either case verify the original length and SHA before importing the module.
async function unpack(bytes, size) {
  const header = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
  if (header[0] !== 0x1f || header[1] !== 0x8b) return bytes;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const output = new Uint8Array(size);
  let used = 0;
  const reader = stream.getReader();
  while (true) {
    const {done, value:chunk} = await reader.read();
    if (done) break;
    if (used + chunk.length > size) {
      await reader.cancel();
      throw Error('Inflated tile exceeds declared length');
    }
    output.set(chunk, used);
    used += chunk.length;
  }
  if (used !== size) throw Error('Incomplete tile');
  return output.buffer;
}

// The Avon startup requests overlap the status and engine downloads. Consume
// each result once. A failure leaves the normal checked request available.
// The overview DTM is requested on every route. Its descriptor is checked
// against status.json in tools/check-terrain.mjs before release.
export const initialRelief={"path":"overview.dtm.gz","bytes":2324868,"sha":"801628260002860795906ecd9e4ebb8ed12c4d7e58d4105691e80ddcafc0002e","binary":true,"gzip":true,"tiles":2624,"step_m":50};
const pending=new Map();
export function prepare(path, expected=hashes[path]) {
  const id=JSON.stringify([path,expected]);
  if(pending.has(id))return;
  const job=verified(path,expected);
  pending.set(id,job);
  job.catch(()=>{if(pending.get(id)===job)pending.delete(id)});
}

export async function verified(path, expected = hashes[path]) {
  if(pending.size){
    const id=JSON.stringify([path,expected]);
    const job=pending.get(id);
    if(job){pending.delete(id);return job}
  }
  // The three London engine files keep their original pinned hosts.
  if (typeof path === 'string' && !['viewer/engine.js','viewer/finishes.js','assemble.js'].includes(path))
    path = {path};
  const local = typeof path !== 'string';
  const name = local ? path.path : path;
  if(local && inAvonAtlas(name))return avonFile(path,expected,unpack,verified);
  let reason;
  for (const host of local ? [new URL('./',import.meta.url).href] : hosts) {
    try {
      const url=host+name+(local&&expected&&!name.includes('?')?'?v='+expected.slice(0,12):'');
      const request=()=>fetch(url, {mode:local?'same-origin':'cors', credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(20000)});
      let response;
      try { response=await request(); }
      catch(err) {
        // Retry one interrupted static request. Never bypass a checksum or HTTP error.
        if(!local || err.name!=='TypeError')throw err;
        await new Promise(resolve=>setTimeout(resolve,180));
        response=await request();
      }
      if (!response.ok) throw Error(name + ' HTTP ' + response.status);
      let bytes = await response.arrayBuffer();
      if (local && path.gzip) bytes = await unpack(bytes, path.bytes);
      if (local && path.bytes != null && bytes.byteLength !== path.bytes) throw Error('Length mismatch for ' + name);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      if (hex !== expected) throw Error('Checksum mismatch for ' + name);
      return path.binary ? bytes : new TextDecoder().decode(bytes);
    } catch (error) { reason = error; }
  }
  throw reason;
}

export function moduleURL(code) {
  return URL.createObjectURL(new Blob([code], {type:'text/javascript'}));
}

export async function loadModule(code) {
  const url = moduleURL(code);
  try { return await import(url); }
  finally { URL.revokeObjectURL(url); }
}
