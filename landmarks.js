// The overview needs neither the catalogue nor any of the local scene files.
const catalogueSha = '847feaf4100e648d73f8f43aad818f0027351f41dc3db26b0321bf0e0ce562c2';

export async function readLocal(file, sha, size) {
  const url = new URL(file, import.meta.url);
  const response = await fetch(url,{mode:'same-origin',signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw Error(file+' HTTP '+response.status);
  const bytes = await response.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256',bytes);
  const hex = Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  if (hex!==sha || (size!=null && bytes.byteLength!==size)) throw Error('Checksum mismatch for '+file);
  return new TextDecoder().decode(bytes);
}

// Each tile hash covers every group expression. Check the entire footprint
// before adding any claims, including the far side of a boundary crossing.
export function registerCatalogue(meta, claims, catalogue) {
  const cells = new Map(meta.cells.map(c=>[c.id,c.sha||c.terrainSha]));
  const marks = new Map(meta.landmarks.map(m=>[m.id,m]));
  const local = new Set();
  for (const m of catalogue.landmarks) {
    const {key:id, name, tile, geometryTiles, worldPose:[x,y], sha, bytes, hide} = m;
    if (!geometryTiles.every(t=>cells.has(t) && cells.get(t)===catalogue.tiles[t])) continue;
    const previous = marks.get(id);
    if (m.upgradeOf) {
      // Reuse the Atlas job and its existing visibility claims. A failed
      // upgrade compiles the previous scene under the same ID.
      if (previous?.sha!==m.upgradeOf) continue;
    } else {
      if (previous || hide.some(h=>claims.get(h.tile)?.some(([g])=>g===h.group))) continue;
      for (const h of hide) {
        if (!claims.has(h.tile)) claims.set(h.tile,[]);
        claims.get(h.tile).push([h.group,id]);
      }
      local.add(id);
    }
    const mark = {id,name,tile,geometryTiles,x,y,sha,bytes,local:true,file:{path:'landmarks/'+id+'/scene.js',bytes},
      z:m.focus[0],span:m.focus[1],inclination:m.focus[2],bearing:m.focus[3],category:m.category,alias:m.alias,proof:m.proof,condition:m.condition,
      spans:m.spans,spanCheck:m.spanCheck,bounds:m.bounds};
    if (previous) {
      mark.fallback = {file:previous.file,sha:previous.sha};
      Object.assign(previous,mark,{name:previous.name});
    } else {
      marks.set(id,mark);
      meta.landmarks.push(mark);
    }
  }
  return local;
}

let firstCatalogue;
export function prepareCatalogue() {
  const task=readLocal('landmarks.json',catalogueSha);
  firstCatalogue=task;
  task.catch(()=>{if(firstCatalogue===task)firstCatalogue=null});
}

export async function loadCatalogue(meta,claims) {
  const request=firstCatalogue??readLocal('landmarks.json',catalogueSha);
  firstCatalogue=null;
  const text=await request;
  return registerCatalogue(meta,claims,JSON.parse(text));
}
