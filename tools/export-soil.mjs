// Run at the viewer root with Node. Writes one ESRI ASCII grid to standard output.
// Read sources.html#soils for grid registration, provenance and LandIS Open Licence credit.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {soilIndex,catalogue,readRuns,ascii} from '../soil-data.js';
const [id,res,field,extra]=process.argv.slice(2);
const step=Number(res);
function unpack(file){
  const data=gunzipSync(readFileSync(file.path),{maxOutputLength:file.bytes});
  if(data.length!==file.bytes||createHash('sha256').update(data).digest('hex')!==file.sha)
    throw Error('Unexpected soil release. Check your checkout.');
  return data;
}
const meta=catalogue(JSON.parse(unpack(soilIndex)));
if(!Object.hasOwn(meta.tiles,id)||![1,10,50].includes(step)||!['cover','symbol','musid'].includes(field)||extra)
  throw Error('Use node tools/export-soil.mjs b_-8_-9 10 symbol with a catchment tile, 1/10/50 and musid/symbol/cover.');
const b=unpack(meta.files[meta.tiles[id][step][0]]);
const section=readRuns(meta,id,step,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
process.stdout.write(ascii(meta,id,section,step,field));
