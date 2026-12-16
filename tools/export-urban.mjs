// Emit Avon geometry as newline-delimited JSON in BNG metres. Check SOURCES.md
// for data credits, evidence columns and the meaning of each estimated property.
import {readFileSync as read} from 'node:fs';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const meta=JSON.parse(read('status.json')),index=JSON.parse(read('buildings.json'));
const kind=process.argv[2]||'buildings';
if(!['buildings','parcels','streets','crossings'].includes(kind))throw Error('Choose buildings, parcels, streets or crossings');
const digest=buf=>createHash('sha256').update(buf).digest('hex');
function verify(path,sha,bytes){
  const p=read(path),data=path.endsWith('.gz')?gunzipSync(p):p;
  assert.equal(data.length,bytes,path);assert.equal(digest(data),sha,path);return data;
}
const json=JSON.parse;
for(const cell of meta.cells){
  if(!cell.terrain)continue;
  const x=376500+1000*cell.x,y=166500+1000*cell.y;
  const place=([u,v,...tail])=>[x+u,y+v,...tail];
  const polygon=(rings,f)=>({type:'Polygon',coordinates:rings.map(r=>[...r,r[0]].map(f))});
  const items=[];
  if(kind==='buildings'){
    const row=index[cell.id];if(!row)continue;
    const proof=row.evidence;
    const {samples,flights}=json(verify('building-evidence/'+cell.id+'.json.gz',proof.sha,proof.bytes));
    const js=verify(cell.file.path,row.sha,row.bytes);
    const fn=(await import('data:text/javascript;base64,'+js.toString('base64'))).default;
    const group=(id,children)=>({id,children,at(){return this}});
    const house=(id,rings,options)=>({id,rings,options});
    let n=0;
    for(const groupRow of fn({group,house}).children)for(const p of groupRow.children){
      const [label,version,origin,heightMethod,observation,form,attachments,A,B,,,,,flags]=samples[n++];
      const survey=q=>q?[flights[q[0]],...q.slice(1)]:null;
      items.push({group:groupRow.id,profile:p.id,source:label||groupRow.id.slice(4),version,origin,geometry:polygon(p.rings,place),
        tileCentre:[x,y],options:p.options,heightMethod,observation,form,attachments,national:survey(A),archive:survey(B),flags});
    }
    assert.equal(n,row.profiles);
  }else if(kind==='streets'){
    verify(cell.details,cell.detailsSha,cell.detailsSize);
    const mod=await import('../'+cell.details);
    const {inventory}=mod;
    const batch=(type,rows,items)=>({type,rows:rows.map(place),items});
    mod.default({
      trees:(u,v,rows)=>items.push({...batch('trees',rows,inventory.trees),counts:inventory.counts}),
      fixtures:(u,v,type,rows)=>items.push({type,segments:rows.map(([a,b,c,d,...rest])=>[x+a,y+b,x+c,y+d,...rest]),items:inventory.runs[type]}),
      props:(u,v,type,rows)=>items.push(batch(type,rows,inventory.props[type]))
    });
  }else{
    verify(cell.realm,cell.realmSha,cell.realmBytes);
    const mod=await import('../'+cell.realm);
    if(kind==='parcels')mod.default({group:()=>null,box:()=>({at:()=>null}),
      extrude:(id,ring,h,holes,color)=>{
        const key=id.slice(id.indexOf('_')+1,id.lastIndexOf('_'));
        if(!Object.hasOwn(mod.parcels,key))return;
        const [name,description,width,version,sidewalk,bridge]=mod.parcels[key];
        items.push({id,source:key,name,description,width,version,sidewalk,bridge,color,
          geometry:polygon([ring,...holes],([e,n])=>[+(380000+e).toFixed(2),+(170000+n).toFixed(2)])});
      }});
    else for(const [id,points,indices,,,edge,detail]of mod.passages||[]){
      const vertices=[];for(let i=0;i<points.length;i+=3)vertices.push(place(points.slice(i,i+3)));
      items.push({id,vertices,indices,edge,detail});
    }
  }
  for(const item of items){
    const row=JSON.stringify({tile:cell.id,crs:'EPSG:27700',...item});
    if(!process.stdout.write(row+'\n'))await once(process.stdout,'drain');
  }
}
