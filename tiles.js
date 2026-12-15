import {verified, moduleURL, loadModule} from './source.js?v=tiles1';

async function init() {
  const [engine, assembly] = await Promise.all([verified('viewer/engine.js'), verified('assemble.js')]);
  const url = moduleURL(engine);
  try {
    // Resolve the assembler's one relative import from its verified blob.
    const {assemble} = await loadModule(assembly.replace("'./viewer/engine.js'", JSON.stringify(url)));
    return {assemble};
  } finally { URL.revokeObjectURL(url); }
}

const ready = init();
async function run({data:job}) {
  try {
    const {assemble} = await ready;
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
ready.then(() => { self.onmessage = run; }, () => {});
