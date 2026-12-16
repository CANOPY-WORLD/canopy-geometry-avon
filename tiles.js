import {terrainSource} from './terrain.js?v=be45d66a5cae';
import {verified, moduleURL, loadModule} from './source.js?v=be45d66a5cae';

async function init() {
  const [engine, assembly] = await Promise.all([verified('viewer/engine.js'), verified('assemble.js')]);
  const url = moduleURL(engine);
  try {
    // Resolve the assembler's one relative import from its verified blob.
    const {assemble} = await loadModule(assembly.replace("'./viewer/engine.js'", JSON.stringify(url)));
    return {assemble};
  } finally { URL.revokeObjectURL(url); }
}

let ready;
async function run({data:job}) {
  try {
    if(job.surface && job.terrain){
      const [realm,field]=await Promise.all([
        verified(job.file,job.sha).then(loadModule),
        verified({path:job.terrain,bytes:job.terrainBytes,binary:true,gzip:true},job.terrainSha)
      ]);
      const result=terrainSource(realm,field,job);
      const arrays=[result.drape.z,result.drape.runs,...Object.values(result.parts[0]).filter(a=>ArrayBuffer.isView(a))];
      self.postMessage(result,arrays.map(a=>a.buffer));
      return;
    }
    const {assemble} = await (ready??=init());
    self.onmessage=run;
    const source = await verified(job.file, job.sha);
    const result = assemble((await loadModule(source)).default, job);
    const buffers = new Set();
    for (const part of result.parts)
      for (const value of Object.values(part)) if (ArrayBuffer.isView(value)) buffers.add(value.buffer);
    self.postMessage(result, [...buffers]);
  } catch (error) { self.postMessage({error:String(error)}); }
}
// The dependency also exports a standalone worker entry; use only its assembler.
self.onmessage = run;
