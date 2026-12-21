// Verified data for both of the standard CANOPY search boxes. Keep the street
// gazetteer and individual building shards out of the initial map load.
import {verified} from './source.js?v=avon-atlas-e51129ece9-v02';
const norm=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const label=r=>r[0]+' · '+r[2]+' · '+r[1];
const read=r=>verified(r,r.sha).then(JSON.parse);
const streetID=s=>s.toLowerCase().trim().match(/^(?:street-|way_)?(w\d+)$| · (w\d+)$/);
export const isPassage=value=>/^(?:pass|ramp[01])_w[0-9]+$/.test(value);
export function buildingID(value){
  const key=value.trim().toLowerCase().replace(/^(?:bld_|building-|building )/,'')
      .replace(/^osm /,'osm_').replace(/^os openmap local /,'os_').replaceAll('-','');
  if(/^(?:osm_[wr]\d+|(?:os|ov)_[a-f\d]{32})$/.test(key))return key;
  if(/^[wr]\d+$/.test(key))return 'osm_'+key;
  if(/^[a-f\d]{32}$/.test(key))return 'os_'+key;
  return '';
}
export function gazetteer(meta,visit,problem){
  let catalogue,passages;
  async function crossing(key,update){
    if(!meta.passages)return false;
    let table;
    try{table=await (passages??=read(meta.passages))}
    catch(e){passages=null;problem('Could not verify the crossing index. Please try again.');return true}
    const choices=isPassage(key)?[key]:['pass_'+key,'ramp0_'+key,'ramp1_'+key];
    const id=choices.find(k=>Object.hasOwn(table,k));
    if(!id)return false;
    const [tile,x,y,z,span,layer,title,version,kind,width,basis]=table[id];
    const way=id.split('_')[1];
    const structure=way==='w25683932'?'Disused link':id.startsWith('pass_')?'Crossing':'Approach';
    const name=(title?title+' · ':'')+structure+' · '+way;
    visit({id,name,tile,x,y,z,place:true,span,kind:'passage',layer,version,width,basis},update);
    return true;
  }
  const archives=new Map();
  const streets=()=>catalogue??=(async()=>{
    try{
      const rows=await read(meta.streets);
      const ids=new Map(),keys=rows.map(row=>norm(row[0]));
      rows.forEach(row=>{
        ids.set(row[1],row);
        for(const part of row[6]||[])ids.set(part[0],[row[0],...part]);
      });
      return {rows,ids,keys};
    }catch(e){catalogue=null;throw e}
  })();
  function suggest(input,list) {
    let query;
    const clear=()=>list.querySelectorAll('[data-street]').forEach(el=>el.remove());
    input.addEventListener('input',async()=>{
      const term=query=norm(input.value);clear();
      if(term.length<2||isPassage(input.value.trim().toLowerCase())||buildingID(input.value)||/^b_-?\d/.test(input.value))return;
      try {
        const {rows,keys}=await streets();
        if(query!==term||norm(input.value)!==term)return;
        let best=[],loose=[];
        for(let i=0;i<keys.length;i++){
          if(keys[i].startsWith(term))best.push(rows[i]);
          else if(loose.length<16&&keys[i].includes(term))loose.push(rows[i]);
          if(best.length>=16)break;
        }
        clear();
        for(const row of best.concat(loose).slice(0,16)){
          const option=new Option('OSM · '+row[2],label(row));option.dataset.street=row[1];list.append(option);
        }
      }catch(e){console.warn('Street suggestions unavailable',e)}
    });
  }
  async function street(value,update=true,exact=false){
    const key=value.trim().toLowerCase();
    if(isPassage(key))return crossing(key,update);
    const m=streetID(value),term=norm(value);
    if(!m&&!term)return false;
    try{
      const {rows,ids,keys}=await streets();
      const id=m&&(m[1]||m[2]);
      let row;
      if(id){row=ids.get(id);if(!row)return crossing(id,update)}
      else{
        let i=keys.indexOf(term);
        if(i<0&&!exact)i=keys.findIndex(s=>s.startsWith(term));
        if(i<0&&!exact)i=keys.findIndex(s=>s.includes(term));
        row=rows[i];
        if(row&&keys.indexOf(keys[i],i+1)>=0){
          problem('Several streets have this name. Choose a tile and way ID from the list.');return true;
        }
      }
      if(!row)return false;
      const [name,way,tile,x,y,z]=row;
      visit({name,tile,x,y,z,id:'street-'+way,place:true,span:240,kind:'street'},update);
      return true;
    }catch(e){problem('Could not verify the street index. Please try again.');return true}
  }
  async function building(value,update=true){
    const id=buildingID(value);if(!id)return false;
    const shard=id.slice(-2),r=meta.houses[shard];if(!r)return false;
    try{
      if(!archives.has(shard)){
        if(archives.size>=5)archives.delete(archives.keys().next().value);
        archives.set(shard,read(r));
      }
      const data=await archives.get(shard);
      if(!Object.hasOwn(data,id))return false;
      const [tile,x,y,z,match]=data[id];
      visit({tile,x,y,z,match,id:'building-'+id,name:'Building · '+id,place:true,span:86,kind:'building'},update);
      return true;
    }catch(e){archives.delete(shard);problem('Could not verify this building index. Please try again.');return true}
  }
  return {street,building,suggest};
}
