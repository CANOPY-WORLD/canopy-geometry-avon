import {installCamSpans} from './cam-spans.js?v=avon-soils-v21';
import {lineParts} from './bank-lines.js?v=avon-lines-v20';
import {fitRoads} from './road-fits.js?v=avon-profiles-v17';
import {joinPatches} from './bridge-water.js?v=avon-banks-v16';
import {bankPatches} from './tidal-banks.js?v=avon-tides-v03';
// A named child of the landmark's main assembly can follow an existing regional water layer.
// Both parts use the pinned public assembler. Installation happens only after the whole job succeeds.
export function landmarkSections(build,job,runtime){
  if(!job.icon)return runtime.assemble(build,job);
  const root=build(runtime.commands);
  const group=root.children[0],normal=[],overlay=[];
  for(const child of group.children||[]){
    if(child.id?.startsWith('Layer.'))overlay.push(child);
    else normal.push(child);
  }
  if(!overlay.length)return runtime.assemble(()=>root,job);
  if(root.children.length!==1||!normal.length)throw Error('Invalid landmark layer structure');
  const part=children=>runtime.assemble(()=>({...root,children:[{...group,children}]}),job);
  const result=part(normal);
  for(const child of overlay){
    const [,layer,name]=child.id.split('.');
    if(!['ponds','gates','rivers','sewage','supply','bridge'].includes(layer)||!name)throw Error('Unknown landmark layer');
    const s=part([child]);
    if(!s.instances||!s.parts.length||s.offset.some((v,i)=>v!==result.offset[i]))throw Error('Incomplete landmark layer');
    for(const mesh of s.parts)result.parts.push({...mesh,markLayer:layer,section:name});
    result.instances+=s.instances;
    for(let i=0;i<3;i++){
      result.bounds[i]=Math.min(result.bounds[i],s.bounds[i]);
      result.bounds[i+3]=Math.max(result.bounds[i+3],s.bounds[i+3]);
    }
  }
  return result;
}

import {seat} from './seating.js?v=avon-estuary21';
import {district} from './blocks.js?v=avon-tides-v03';
import {buildingJob} from './buildings.js?v=avon-tides-v03';
import {houses} from './houses.js?v=avon-estuary21';
import {fitCamHistory} from './cam-history.js?v=avon-soils-v21';
import {fitBrook} from './brook-cut.js?v=avon-soils-v21';
import {terrainSource} from './terrain.js?v=avon-estuary21';
import {verified, moduleURL, loadModule} from './source.js?v=avon-tides-v03';

async function init() {
  const [engine, assembly] = await Promise.all([verified('viewer/engine.js'), verified('assemble.js')]);
  const url = moduleURL(engine);
  try {
    // Resolve the assembler's one relative import from its verified blob.
    // Import only the verified library. A delayed module must never install
    // the standalone handler over this worker after an interrupted tile.
    const cut=assembly.indexOf("\nif(typeof self!=='undefined')self.onmessage=");
    if(cut<0)throw Error('Unrecognised assembly entry');
    const {assemble} = await loadModule(assembly.slice(0,cut).replace("'./viewer/engine.js'", JSON.stringify(url)));
    const {massing,commands}=await import(url);
    return {assemble,commands,massing};
  } finally { URL.revokeObjectURL(url); }
}

let ready;
function library(){
  if(!ready)ready=init().catch(error=>{ready=null;throw error});
  return ready;
}
async function run({data:job}) {
  try {
    if(job.surface && job.terrain){
      const [realm,field,street,api,coast]=await Promise.all([
        verified(job.file,job.sha).then(loadModule),
        verified({path:job.terrain,bytes:job.terrainBytes,binary:true,gzip:true},job.terrainSha),
        job.details?verified(job.details,job.details.sha).then(loadModule):null,
        job.details?(library()):null,
        job.coast?verified(job.coast,job.coast.sha).then(JSON.parse):null
      ]);
      const result=terrainSource(realm,field,job);
      if(coast){
        result.drape.shapes.push(...coast.shapes);
        result.drape.paths.push(...coast.paths);
        Object.assign(result.drape.sources,coast.sources);
        result.drape.banks=bankPatches(job,coast);
      }
      // The source terrain and plan stay intact if the optional patch is unavailable.
      if(job.brook){
        try{fitBrook(result,job)}
        catch(err){console.warn('Retained survey terrain for '+job.key,err)}
      }
      if(job.camYear){
        try{fitCamHistory(result,job)}
        catch(err){console.warn('Survey comparison unavailable for '+job.key,err)}
      }
      if(job.camFits){
        try{installCamSpans(result,job)}
        catch(err){console.warn('Retained mapped crossing for '+job.key,err)}
      }
      if(job.roadFit){
        try{fitRoads(result,job)}
        catch(err){console.warn('Retained original road for '+job.key,err)}
      }
      result.drape.brookBanks=joinPatches(job,result.drape);
      result.drape.bankLines=lineParts(job,result.drape);
      if(street)seat(street,result,job,api);
      const arrays=[result.drape.z,result.drape.runs,...result.parts.flatMap(part=>Object.values(part).filter(a=>ArrayBuffer.isView(a)))];
      self.postMessage(result,[...new Set(arrays.map(a=>a.buffer))]);
      return;
    }
    const runtime=await (library());
    const stock=job.kind==='buildings'&&job.status==='base';
    if(stock&&job.atlas&&!job.hide?.length){
      try{
        const far=await district(job,runtime),p=far.parts[0];
        self.postMessage(far,[p.position.buffer,p.index.buffer,p.color.buffer]);
        return;
      }catch(error){console.warn('Loading the verified full tile after a district error',job.id,String(error))}
    }
    if(stock)job=await buildingJob(job);
    const [source,apron]=await Promise.all([
      verified(job.file,job.sha).then(loadModule),
      job.apron?verified(job.apron,job.apron.sha).then(JSON.parse):null
    ]);
    const result=stock?houses(source.default,job,runtime,apron):landmarkSections(source.default,job,runtime);
    const buffers = new Set();
    for (const part of result.parts)
      for (const value of Object.values(part)) if (ArrayBuffer.isView(value)) buffers.add(value.buffer);
    self.postMessage(result, [...buffers]);
  } catch (error) { self.postMessage({error:String(error)}); }
}
// The dependency also exports a standalone worker entry; use only its assembler.
self.onmessage = run;
