// Emit one record per feature fragment in British National Grid metres.
// Run from the repository root. Pass --osm to limit output to the ODbL data.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
const osm=process.argv.includes('--osm');
const woodland=process.argv.includes('--include-woodland');
const flow=JSON.parse(readFileSync('flow.json'));
const {cells,hydro}=JSON.parse(readFileSync('status.json'));
const xy=([x,y])=>[+(380000+x).toFixed(2),+(170000+y).toFixed(2)];
const close=ring=>[...ring,ring[0]].map(xy);
for(const cell of cells){
  if(!cell.realm)continue;
  const hash=createHash('sha256').update(readFileSync(cell.realm)).digest('hex');
  if(hash!==cell.realmSha)throw Error('Bad checksum for '+cell.id);
  const mod=await import('../'+cell.realm);
  const values=[];
  function item(id,type,coordinates){
    const layer=id.slice(0,id.indexOf('_'));
    const source=id.slice(id.indexOf('_')+1,id.lastIndexOf('_'));
    if(mod.parcels&&Object.hasOwn(mod.parcels,source))return;
    if((layer==='wood'&&!woodland)||(osm&&!source.startsWith('osm_')&&!source.startsWith('fit_')))return;
    const [name,style,width,version]=mod.sources[source];
    const provider=source.startsWith('fit_')?'Inferred brook centre':source.startsWith('ea_')?'EA AIMS':source.startsWith('defra_')?'Defra':source.startsWith('osm_')?'OpenStreetMap':source.startsWith('or_')?'OS Open Rivers':'OS OpenMap Local';
    const credit=provider==='Inferred brook centre'?'Contains OS data © Crown copyright and database right 2026 and © Environment Agency copyright and/or database right 2026, OGL v3.0. © OpenStreetMap contributors, ODbL 1.0':provider==='EA AIMS'?'© Environment Agency copyright and/or database right 2026, OGL v3.0':provider==='Defra'?'Defra, Wastewater Treatment in England, 31 December 2022 and 31 December 2024, CC BY':provider==='OpenStreetMap'?'© OpenStreetMap contributors, ODbL 1.0':'Contains OS data © Crown copyright and database right 2026, OGL v3.0';
    values.push({tile:cell.id,id,source,provider,credit,layer,name,style,version:version||undefined,
      reporting:provider==='Defra'?hydro.reported.records[source]:undefined,
      displayWidthMetres:width||undefined,network:flow[source],inference:hydro.traces[source],crs:'EPSG:27700',geometry:{type,coordinates}});
  }
  mod.default({group:()=>null,box:()=>({at:()=>null}),
    extrude:(id,ring,depth,holes)=>item(id,'Polygon',[ring,...holes].map(close))});
  for(const [id,path] of mod.paths)item(id,'LineString',path.map(xy));
  for(const [id,x,y] of mod.sites)item(id,'Point',xy([x,y]));
  for(const row of values)if(!process.stdout.write(JSON.stringify(row)+'\n'))await once(process.stdout,'drain');
}
