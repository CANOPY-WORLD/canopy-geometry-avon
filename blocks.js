// A 2 x 2 district is a fast, height-coloured substitute for far buildings.
// Keep ordinates tile-relative, just as with individually assembled houses.
import {verified,loadModule} from './source.js?v=avon-atlas-e51129ece9-v02';
const sheets=new Map();
export async function district(job,runtime){
  const meta=job.atlas;
  let bundle=sheets.get(meta.sha);
  if(!bundle){
    bundle=(await loadModule(await verified(meta,meta.sha))).default;
    if(sheets.size>=8)sheets.delete(sheets.keys().next().value);
    sheets.set(meta.sha,bundle);
  }
  const pair=bundle[job.id.slice(2)];
  if(!pair)throw Error('District lacks '+job.id);
  let offset=null,profiles=0;
  const mesh=runtime.massing(({mass})=>pair[1]({
    origin(x,y){
      if(offset||x!==job.x*1000-3500||y!==job.y*1000-3500)throw Error('Wrong district origin');
      offset=[x,y,0];
    },
    mass(index,row){
      if(index!==++profiles||row[0]>=row[1])throw Error('Invalid mass');
      mass(null,row);
    }
  })).ordinary;
  if(!offset||profiles!==job.profiles||!mesh)throw Error('District count');
  const {attributes:a,index}=mesh.geometry;
  const part={type:'mass',position:a.position.array,color:a.color.array,index:index.array};
  mesh.geometry.dispose();mesh.material.dispose();
  return {parts:[part],offset,profiles,precise:0,windows:0,atlas:true};
}
