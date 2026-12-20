import {verified,loadModule} from './source.js?v=avon-atlas-e51129ece9-v02';

const index={path:'buildings.json',bytes:755549};
const digest='833ac9055e37710f0e42ae4c54e9e5efad0f644b9fb9563474ab3e18d056945b';
let catalogue,last;
export async function record(original) {
  if (!catalogue) catalogue = verified(index,digest).then(JSON.parse).catch(error=>{catalogue=null;throw error});
  const row=(await catalogue)[original.id];
  if(!row||row.sha!==original.sha||row.profiles!==original.profiles||row.groups!==original.groups||
      original.file.path!=='buildings/'+original.id+'/scene.js.gz'||row.bytes!==original.file.bytes||
      !original.file.gzip)throw Error('Mismatched Avon reference for '+original.id);
  return row;
}
export async function buildingJob(original){
  const {supports,apron}=await record(original);
  return {...original,supports,apron};
}
function contains(ring,x,y){
  let inside=false,dist=Infinity;
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length],dx=c-a,dy=d-b;
    if((b>y)!==(d>y)&&x<a+(y-b)*dx/dy)inside=!inside;
    const u=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
    dist=Math.min(dist,Math.hypot(x-a-dx*u,y-b-dy*u));
  }
  return {inside,dist};
}
async function features(cell){
  const r=await record(cell);
  const [source,proof]=await Promise.all([
    verified(cell.file,cell.sha).then(loadModule),
    verified({path:'building-evidence/'+cell.id+'.json.gz',bytes:r.evidence.bytes,gzip:true},r.evidence.sha).then(JSON.parse)
  ]);
  const group=(id,children)=>({id,children,at(){return this}});
  const root=source.default({group,house:(id,rings,opt)=>({id,rings,opt})});
  if(proof.id!==cell.id||proof.samples.length!==r.profiles||root.id!==cell.id)throw Error('Evidence order');
  return {root,proof};
}
const sources={osm:'OpenStreetMap',osm_repaired:'OSM · inferred closure',os:'OS OpenMap Local',ov_ml:'Overture · ML footprint',ov_osm:'Overture · OSM'};
const words={'map-calibrated':'Estimated from mapped height and similar buildings','section-fit':'Roof section fitted to two EA surfaces','points-section':'Narrow feature estimated from EA point returns','recent-section':'Recent observations preferred after a large change',beneath:'Estimated below a bridge',nearby:'Estimated from nearby buildings','level-estimate':'Interior level with uncertain peak',
  'paired-level':'Estimated from both surface medians',adjusted:'Adjusted two-survey estimate',datum:'Two-survey interior datum',fit2:'Two-survey roof fit',mix2:'Combined surface estimate',A:'National survey estimate',B:'Historical survey estimate',prior:'Building-type estimate',levels:'Estimated from storeys',tag:'Mapped height estimate',relief:'Adjusted for terrain', 'tag-fit':'Mapped form and surface fit'};
export async function inspectHouse(cell,point,panel,title) {
  const key=cell.sha,box=document.createElement('div');
  panel.replaceChildren(box);
  title.textContent='Reading building record…';
  const line=(s,tag='small',parent=box)=>{const node=document.createElement(tag);node.textContent=s;parent.append(node);return node};
  try{
    if(last?.key!==key)last={key,read:features(cell)};
    const {root,proof}=await last.read;
    if(!box.isConnected)return;
    const x=point.x-cell.x*1000+3500,y=-point.z-cell.y*1000+3500;
    let best=Infinity,selection,i=0,ties=0;
    for(const g of root.children)for(const h of g.children){
      const row=i++;
      if(h.opt.top+4.5<point.y||h.opt.base>point.y+.2)continue;
      const [outer,...holes]=h.rings.map(ring=>contains(ring,x,y));
      const outside=!outer.inside||holes.some(q=>q.inside);
      const dist=Math.min(outer.dist,...holes.map(q=>q.dist));
      const score=(outside?dist:0)+Math.max(0,point.y-h.opt.top)*.001;
      if(score>.85)continue;
      if(Math.abs(score-best)<.0001)ties++;
      else if(score<best)ties=0;
      if(score<best){best=score;selection={g,h,row}}
    }
    if(!selection)throw Error('No close footprint');
    const {g,h,row}=selection,o=h.opt;
    const [uid,version,origin,level,observed,method,fixture,A,B,common,within,registered,zone,flags]=proof.samples[row];
    title.textContent=o.top.toFixed(2)+' m ODN · '+o.roof+' roof';
    const single=cell.estuary&&(level==='A'||level==='B');
    if(single)line('Height estimate from survey '+level,'b');
    else line(flags.includes('diagonal-remnant')?'Roof inferred from the adjacent slope':words[level]||level,'b');
    if(best>.004||ties)line('Nearest plan at a shared wall or projecting roof. Check the ID.');
    line(sources[origin]+' · '+(uid||g.id.slice(4))+(version?' · v'+version:''));
    line(cell.id+' · '+g.id+' / '+h.id);
    line('Concealed base '+o.base.toFixed(2)+' m ODN · model rise '+o.rise.toFixed(2)+' m');
    if(observed!=null)line('Two-survey interior '+observed.toFixed(2)+' m ODN. A fitted peak can differ from this level.');
    else line('No interior datum passed the two-survey test.');
    if(level!=='datum')line('Model height is inferred.');
    if(flags.includes('roof-recheck'))line(flags.includes('ridge-fit')?'Roof shape or direction estimated again using two surveys.':'Roof levels estimated again using two surveys.');
    if(flags.includes('mapped-plan'))line('Overture outline supported by OS mapping. Height is inferred from comparable buildings. Earlier flights can show open ground here.');
    if(flags.includes('inferred-lodge'))line('Little Wood Park. The outline is mapped. Lodge use, cladding and 4.2 m height are inferred. Both survey dates predate later plot releases.');
    if(flags.includes('partial-fit'))line('Estimated from raised patches on both dates. Parts of this outline have weak or low returns.');
    if(flags.includes('partial-recent'))line('Only part of the roof has recent height support. Older data are missing or show low returns.');
    if(flags.includes('mapped-levels'))line('Inferred wing. Two surveys support different flat levels. See the fixed outline and separate section checks.');
    if(flags.includes('parallel-pitches')){
      line('Inferred roof section. The complete building keeps its original outline.');
      if(flags.includes('continuous'))line('This is one strip of a continuous slope.');
      if(flags.includes('level-wing')||flags.includes('end-wing'))line('The lower wing has a separate fitted roof level.');
      if(flags.includes('diagonal-remnant'))line('This small corner follows the adjacent roof plane. It has just one interior sample per survey. The model differs by 4.54 m and 0.04 m at those points.');
      else if(flags.includes('peak-mismatch'))line('High returns cross this span. The roof is more than 2 m from at least one survey’s upper level.');
      if(!flags.includes('sparse')&&flags.includes('surface-residuals'))line('More than one quarter of the interior returns in at least one survey differ by over 2 m.');
    }
    if(!flags.includes('parallel-pitches')&&flags.includes('roof-partition'))line('One part of the mapped footprint. The internal boundary is estimated from changes in roof level.');
    if(level==='points-section')line('The two gridded surfaces cannot resolve this narrow top. See the point comparison in the source notes.');
    if(flags.includes('disagree')&&!(cell.estuary&&flags.includes('incompatible-dates')))line('The upper levels differ by more than 4 m between surveys.');
    if(flags.includes('bridge-occlusion'))line('The survey surfaces include an overhead span. Its returns cannot establish the roof height.'+(flags.includes('exposed-samples')?' Estimate uses exposed returns on either side of a survey sheet boundary.':' A single storey is assumed with clearance beneath the span.'));
    if(flags.includes('bridge-floor'))line('Shop floor follows the inferred grade on Pulteney Bridge.');
    if(flags.includes('low-return')&&!(cell.estuary&&flags.includes('low-both')))line('Many samples in at least one flight are near ground. The building may have changed.');
    if(cell.estuary){
      const mismatch=cell.slopeReview?.[g.id.slice(4)+'/'+h.id];
      if(mismatch>2)line('Slope review · the floor reference differs from the ground by up to '+mismatch.toFixed(2)+' m along the walls.');
      if(flags.includes('wall-plane'))line('The modelled floor grade was fitted to the wall perimeter at four terrain resolutions.');
      if(flags.includes('low-both'))line('Both surveyed upper levels are close to the ground. The mapped building may be more recent.');
      if(flags.includes('incompatible-dates'))line('The two upper levels differ by over 4 m. A single top cannot be within 2 m of both.');
      if(flags.includes('no-comparison'))line('Too few interior returns for a two-date comparison.');
      if(flags.includes('block-offset'))line('Estimated roof offset checked on separate 4 m blocks of both surveys.');
    }else if(flags.includes('steep'))line('Local relief differs from the fitted floor by more than 2 m.');
    if(!cell.estuary&&flags.includes('sparse'))line('Too few paired roof pixels for the district check.');
    if(flags.includes('change'))line('The two fitted surfaces differ by over 2 m.');
    if(flags.includes('relief'))line('This top was raised for the modelled ground.');
    const record=document.createElement('details');
    record.className='survey-check';line(cell.estuary?'LiDAR evidence':'EA LiDAR evidence','summary',record);
    for(const [label,measurement] of [['A',A],['B',B]]){
      if(!measurement){line('No valid roof sample in this survey.','small',record);continue}
      const [flight,n,inset,z,h,mad,q,peak,loss,calibration,share]=measurement;
      const [tile,kind,project,day,end,spacing]=proof.flights[flight];
      const supplier=kind==='WG'?'Welsh Government':kind==='NRW'?'Natural Resources Wales':'Environment Agency';
      line((cell.estuary?label+' · '+supplier+' · ':'')+day+(day===end?'':' to '+end)+' · '+tile+' · '+spacing+' m · '+project,'small',record);
      if(cell.estuary&&spacing>1)line('The 1 m sample grid reuses coarser survey pixels. Counts refer to grid positions.','small',record);
      line(n+' samples, '+inset+' in the 2 m interior · '+(z==null?'no interior elevation':z.toFixed(2)+' m ODN inside')+(peak==null?'':' · '+peak.toFixed(2)+' m fitted peak'),'small',record);
      if(share<1)line('Multiple surveys contribute. Dominant flight shown.','small',record);
    }
    line(common+' paired interior samples · '+within+' within 1 m · '+registered+' with accepted alignment and spacing','small',record);
    if(cell.roofCheck){
      const [count,mid,over,review,direct]=cell.roofCheck;
      if(count)line('Tile check · '+count+' profiles, median '+mid.toFixed(2)+' m, '+over.toFixed(1)+'% over 2 m. '+(review?'Review this tile. ':'')+'Direct tops in this set · '+direct+'.','small',record);
      else line('No profile in this tile has enough comparable returns.','small',record);
      const link=document.createElement('a');link.href=cell.estuary?'./sources.html#port-buildings':'./sources.html#city';link.textContent='Methods and tile results';link.target='_blank';link.rel='noopener';record.append(link);
    }
    box.append(record);
    line('Roof form, materials, bays and equipment are modelled.'+(fixture==='paired-return'?' Two flights suggest a raised feature. Its function is inferred.':''));
  }catch(e){
    if(last?.key===key)last=null;
    if(box.isConnected){title.textContent='Building details unavailable';line('Select the roof again to retry.')}
  }
}
