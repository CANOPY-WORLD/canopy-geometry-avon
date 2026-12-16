import {seat} from './seating.js?v=11fde4b4f262';
import {district} from './blocks.js?v=11fde4b4f262';
import {buildingJob} from './buildings.js?v=11fde4b4f262';
import {houses} from './houses.js?v=11fde4b4f262';
import {terrainSource} from './terrain.js?v=11fde4b4f262';
import {verified, moduleURL, loadModule} from './source.js?v=11fde4b4f262';

async function init() {
  const [engine, assembly] = await Promise.all([verified('viewer/engine.js'), verified('assemble.js')]);
  const url = moduleURL(engine);
  try {
    // Resolve the assembler's one relative import from its verified blob.
    const {assemble} = await loadModule(assembly.replace("'./viewer/engine.js'", JSON.stringify(url)));
    const {massing,commands}=await import(url);
    return {assemble,commands,massing};
  } finally { URL.revokeObjectURL(url); }
}

let ready;
async function run({data:job}) {
  try {
    if(job.surface && job.terrain){
      const [realm,field,street,api]=await Promise.all([
        verified(job.file,job.sha).then(loadModule),
        verified({path:job.terrain,bytes:job.terrainBytes,binary:true,gzip:true},job.terrainSha),
        job.details?verified(job.details,job.details.sha).then(loadModule):null,
        job.details?(ready??=init()):null
      ]);
      const result=terrainSource(realm,field,job);
      if(street){self.onmessage=run;seat(street,result,job,api)}
      const arrays=[result.drape.z,result.drape.runs,...result.parts.flatMap(part=>Object.values(part).filter(a=>ArrayBuffer.isView(a)))];
      self.postMessage(result,[...new Set(arrays.map(a=>a.buffer))]);
      return;
    }
    const runtime=await (ready??=init());
    self.onmessage=run;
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
    const result=stock?houses(source.default,job,runtime,apron):runtime.assemble(source.default,job);
    const buffers = new Set();
    for (const part of result.parts)
      for (const value of Object.values(part)) if (ArrayBuffer.isView(value)) buffers.add(value.buffer);
    self.postMessage(result, [...buffers]);
  } catch (error) { self.postMessage({error:String(error)}); }
}
// The dependency also exports a standalone worker entry; use only its assembler.
self.onmessage = run;
