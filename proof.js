import {reviewLink} from './height-view.js?v=avon-heights-d1';
import {showSaltford} from './saltford.js?v=avon-saltford-v08';
import {verified} from './source.js?v=avon-tides-v03';
import {bridgeEvidence} from './evidence.js?v=avon-estuary21';
const $=id=>document.getElementById(id);
const fixed=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
const add=(host,tag,text)=>{const n=document.createElement(tag);n.textContent=text;host.append(n);return n};
const summary=m=>!m?.n?'Insufficient paired data':m.n.toLocaleString('en-GB')+' points · '+fixed(m.medianAbs)+' m median · '+fixed(m.pct,1)+'% over 2 m';
// Roof edges project beyond a plan. Only identify a building for a unique close match.
function hallAt(features,e,n){
  const nearby=[];
  for(const [id,item] of Object.entries(features)){
    const p=item.planEN;
    if(!p)continue;
    let inside=false,d=Infinity;
    for(let j=p.length-1,i=0;i<p.length;j=i++){
      const [x,y]=p[j],[u,v]=p[i],dx=u-x,dy=v-y;
      if((y>n)!==(v>n)&&e<x+(n-y)*dx/dy)inside=!inside;
      const t=Math.min(1,Math.max(0,((e-x)*dx+(n-y)*dy)/(dx*dx+dy*dy||1)));
      d=Math.min(d,Math.hypot(x+t*dx-e,y+t*dy-n));
    }
    if(inside)return id;
    if(d<=1)nearby.push(id);
  }
  return nearby.length===1?nearby[0]:null;
}
export async function markEvidence(mark,hit){
  if(!$('layers').hidden)$('showLayers').click();
  $('probe').hidden=false;$('elevation').textContent=mark.name;
  const panel=document.createElement('section');
  panel.className='markEvidence';panel.dataset.mark=mark.id;
  $('observed').replaceChildren(panel);
  add(panel,'small',mark.tile+' · '+fixed(hit.point.y)+' m ODN here · Modelled');
  const section=hit.object.userData.section;
  if(mark.id==='netham_lock'){
    const names={LockGates:'Lock gates',LockWalls:'Chamber walls and approaches',NethamBridges:'Netham road crossings',FeederWater:'Feeder Canal · inferred surface',WeirWater:'Weir surface · inferred',NethamWeir:'Weir and side sluices',PumpHouse:'Pump house exterior'};
    const ids={LockGates:'1538991938, 1538991939',LockWalls:'1538991940',NethamBridges:'661118258, 661118257',FeederWater:'42682103',WeirWater:'1527526517',NethamWeir:'42682110, 1527526518, 1527526519',PumpHouse:'515367660'};
    add(panel,'b',names[section]||'Lock keeper’s cottage');
    add(panel,'small','OpenStreetMap ways · '+(ids[section]||'125759269'));
  }else if(mark.id==='bristol_works'){
    add(panel,'b','Avonmouth · site context');
    add(panel,'small','Outside the catchment. The published points are separate from the mapped structures.');
    for(const [id,label] of [['defra_UKENSW_WXW_TP000004','Works point'],['defra_UKENSW_DP000088','Discharge point'],['osm_w333141828','OSM site']]){
      const link=add(panel,'a',label);link.href='#source-'+id;link.dataset.worksSource=id;
    }
  }else if(mark.id==='saltford_works'){
    if(section==='SaltfordBridge'){
      add(panel,'b','Saltford bridge and footwalk');
      add(panel,'small','Built after both flights · height inferred. The single span follows the mapped road and footway. Use Bridges to hide it.');
    }else add(panel,'b',section==='Saltford2014'?'Earlier basin surface · 2014':section?'Treatment structures':'Building exterior');
    add(panel,'small','Defra 2022 and 2024 · BATH STW · UKENSW_WXW_TP000005');
    add(panel,'small','Layers → Saltford 2014 compares two basin surfaces. Clear it to see the January 2019 terrain. Other structures keep their modelled positions.');
  }else if(section&&mark.id!=='midford_viaduct')add(panel,'b',section.replace(/([a-z])([A-Z])/g,'$1 $2')+' · modelled water');
  const status=add(panel,'div','Opening survey evidence…');
  let d;
  try{
    d=JSON.parse(await verified(mark.proof,mark.proof.sha));
    if(d.key!==mark.id||d.sha!==mark.sha)throw Error('Wrong landmark revision');
  }catch(e){status.textContent='Evidence unavailable. Select this landmark to retry.';return}
  if(!panel.isConnected)return;
  status.textContent=mark.condition;
  reviewLink(panel,mark,d,hit);
  if(mark.id==='midford_viaduct'){
    const q=d.checks;
    const overall=k=>q.sections.find(row=>row.tile==='all'&&row.measure===k);
    const road=overall('carriageway'),top=overall('upper'),edges=q.bounds.span.outer;
    const exceptions=q.controls.filter(r=>!r.paired||r.error>2);
    add(panel,'b','A36 · eleven stone arches');
    add(panel,'small','Midford Brook passes through opening 6. The water under the bridge is inferred. No water level or flow was measured.');
    add(panel,'b','Carriageway');
    add(panel,'small',road.samples+' of '+road.total+' sections checked twice · '+fixed(road.medianAbs,3)+' m median · '+fixed(road.maxAbs,3)+' m maximum.');
    add(panel,'b','Upper surface and edges');
    add(panel,'small',top.samples.toLocaleString('en-GB')+' cells including approaches · '+fixed(top.medianAbs,3)+' m median · '+fixed(top.pct,1)+'% over 2 m.');
    add(panel,'small',edges.over2+' of '+edges.n+' outer cells on the span exceed 2 m. '+exceptions.length+' east parapet controls need review.');
    add(panel,'small','EA LiDAR · 2016 and winter 2018–19. Each comparison uses the larger absolute difference. Fit and check share data. Fine stonework is inferred.');
    for(const [title,path] of [['Openings and sources','sources.html#midford'],['Section checks (CSV)',d.documents.profile.path],['Evidence (JSON)',mark.proof.path]]){
      const a=add(panel,'a',title);a.href=path;a.target='_blank';a.rel='noopener';
    }
    return;
  }
  if(mark.plan){
    const q=d.checks,road=q.road,r=road.paired,f=q.surface.paired;
    const exception=q.controls.filter(c=>!c.paired||c.error>2);
    add(panel,'b','Road surface');
    add(panel,'small',r.n.toLocaleString('en-GB')+' of '+road.total.toLocaleString('en-GB')+' sections checked twice · '+fixed(r.median)+' m median · '+fixed(r.max)+' m maximum.');
    add(panel,'small',((road.total-r.n)?(road.total-r.n)+' sections rely on interpolation. ':'')+'The comparison uses the larger of the two errors at each section.');
    add(panel,'b','Upper surface including cables');
    add(panel,'small',f.n.toLocaleString('en-GB')+' paired cells · '+fixed(f.median)+' m median · '+fixed(f.percent,1)+'% over 2 m.');
    if(q.multilevel){
      const v=q.multilevel;
      add(panel,'small',v.tile+' · '+fixed(v.raster.percent,2)+'% over 2 m in the raster, '+fixed(v.paired['2019-2020'].worstReturn.percent,2)+'% for paired upper returns. Some cells include the water below.');
    }
    if(exception.length)add(panel,'small',exception.length+' gantry peaks differ by over 2 m in the earlier flight. Their current form is inferred.');
    add(panel,'small','Environment Agency and Welsh Government LiDAR. The detail and the continuation of water beneath the deck are inferred. No tide or navigation clearance is measured.');
    const link=add(panel,'a','Survey checks and sources');
    link.href=mark.proof.path;link.target='_blank';link.rel='noopener';
    return;
  }
  if(mark.category==='bridge'&&mark.spans.length){
    add(panel,'b','Inferred deck and structural details');
    const b=mark.spans[0],check=mark.spanCheck;
    if(check){
      add(panel,'small','Earlier crossing profile for comparison');
      panel.append(bridgeEvidence(check,b));
    }
  }
  if(mark.id==='saltford_works'){
    await showSaltford(panel,d,hit);
    if(!panel.isConnected)return;
  }
  const all=d.checks.allTerrainCells.worse;
  add(panel,'b','EA LiDAR · '+(all.status==='review'?'surface needs review':all.status==='within'?'paired comparison':'limited coverage'));
  add(panel,'div',summary(all));
  add(panel,'small','Top visible geometry at 1 m centres, taking the larger error across two dates. Estimates use some of the same data.');
  if(d.additional?.type==='architecture'){
    const a=d.additional, b=document.createElement('details');
    if(a.works){
      const features=a.works.features;
      const id=section||hallAt(features,hit.point.x,-hit.point.z);
      const q=id&&Object.hasOwn(features,id)?features[id]:null;
      if(q){
        panel.dataset.part=id;
        panel.dataset.result=q.status;
        const labels={hall:'Industrial building',cell:'Rectangular basin',basin:'Circular basin',tank:'Storage tank',apron:'Remaining slab'};
        const tag=q.status==='review'?'Review':q.status==='within'?'Within thresholds':'Limited coverage';
        const card=document.createElement('div');
        card.className='worksPart';
        panel.insertBefore(card,panel.querySelector('b'));
        add(card,'b',labels[q.kind]+' · '+tag);
        add(card,'small','Local surface · '+summary({n:q.samples,medianAbs:q.median,pct:q.percent}));
        if(q.flags?.length)add(card,'small','Caution · '+q.flags.join(' · '));
        add(card,'small',id);
        const control=d.checks.controls.find(c=>c.id===id);
        add(card,'small',fixed(q.top)+' m ODN · '+q.level+' · '+(control?.method||'Estimated adjoining slab'));
        if(q.kind==='basin'||q.kind==='cell'){
          add(card,'small','Interior returns · 2015 '+fixed(q.older)+' m · 2018 '+fixed(q.later)+' m ODN. No water level is implied.');
          if(q.interpretedWalkway)add(card,'small','Walkway inferred from '+q.interpretedWalkway.returns+' elevated returns.');
        }
        if(control)for(const year of ['2015','2018']){
          const h=control.peak[year];add(card,'small',year+' · '+fixed(h.p95)+' m P95 · '+h.n+' returns');
        }
      }else add(panel,'small','Industrial building · see individual checks below.');
      add(panel,'small','Use Wastewater treatment for basins and tanks. The Landmarks switch also controls the buildings.');
    }
    add(b,'summary',a.title);
    if(mark.id==='ss_great_britain' && a.datedPlatform){
      const levels=a.bridgeEvidence.byDate.filter(r=>r.area==='control-04');
      add(b,'b','Starboard platform · April 2024');
      add(b,'small','Turn off Ship platform in Layers to see the earlier quay. The water film over the dry dock follows Rivers. Neither setting dates the rest of the ship.');
      for(const r of levels){
        add(b,'small',r.date+' · '+r.first+' first returns · median '+fixed(r.p50,3)+' m ODN');
      }
      const fit=a.datedPlatform.comparison['2024-04-22'].allOn;
      add(b,'small','April fit · median difference '+fixed(fit.median,3)+' m. The three earlier flights show a much lower surface. The support frame and extent are inferred.');
      const q=a.precedingGrid;
      add(b,'b','Deck and rig');
      add(b,'small','At the original '+q.before.n.toLocaleString('en-GB')+' positions, the count above 2 m fell from '+q.before.over2+' to '+q.fixed.over2+'. All sections are on and the '+q.lost+' lost positions count as failures. Six of 14 paired peak checks still exceed 2 m. Seven lack paired samples.');
      add(b,'small','Fitted parts include the sloping port walkway and two transverse yards. The mast tips and funnel cover are estimates. The 2019 flight missed the upper funnel in the comparison area.');
    }
    if(mark.id==='bristol_cathedral' && a.heightControls){
      const ctrl=a.heightControls.controls.find(q=>q.key==='C08');
      const dated=a.heightControls.surveys.filter(r=>r.key==='C08');
      const plan=a.planChange, grid=a.precedingGrid;
      add(b,'b','South transept and crossing');
      for(const r of dated){
        add(b,'small',r.date+' · 1 m surface P95 '+fixed(r.grid95,2)+' m · first returns P95 '+fixed(r.p95,2)+' m');
      }
      add(b,'small',ctrl.gridOver2+' of '+ctrl.gridN+' paired centres differ by more than 2 m. At '+ctrl.directHits+' first-return positions the largest vertical error is '+fixed(ctrl.directMax,2)+' m. The two samples differ near the crossing tower.');
      add(b,'b','Footprint and height');
      add(b,'small','The model now covers all '+plan.tall.toLocaleString('en-GB')+' elevated centres in the mapped plan. At the previous '+grid.before.n.toLocaleString('en-GB')+' paired positions, errors above 2 m rose from '+grid.before.over2+' to '+grid.fixed.over2+', counting missing hits. Nine peak checks still need review.');
    }
    if(mark.id==='cabot_tower' && a.lighting){
      const lamps=a.lighting, y=lamps.sides.sideY;
      add(b,'b','Four iron arches');
      add(b,'small','Five first returns from two flights suggest '+fixed(y.cap_m,2)+' m ODN for the taller pair. The other pair, lamp shapes and stone rail openings are inferred.');
      add(b,'small','Of '+lamps.total+' selected returns, '+lamps.closer+' are closer to a model surface and '+lamps.further+' is further away. The median distance fell from '+fixed(lamps.medianBefore,2)+' to '+fixed(lamps.medianAfter,2)+' m. These are local 3D distances.');
      add(b,'b','Height still needs review');
      add(b,'small','The two surveys differ by over 4 m at '+a.interSurveyOverFour+' of 39 centres. Two more high cells in the earlier footprint have no model at the centre.');
    }
    if(mark.id==='bath_abbey' && a.eastAisles){
      const {south,north}=a.eastAisles, p=a.planChange;
      add(b,'b','East chapels');
      add(b,'small','The south roof extends '+fixed(south.outward,2)+' m beyond the choir front and the north roof '+fixed(north.outward,2)+' m. The two offsets use sparse 2018–19 parapet returns.');
      add(b,'small',p.restored+' of '+p.was+' missing high cells in the mapped plan now have cover. '+p.now+' still lack a centre hit. '+p.mixed+' of these intersect the model elsewhere in the cell.');
      add(b,'b','Eight open pinnacles');
      add(b,'small','The three families have different ledge heights. The stone ribs, window recesses and doorways are interpretations. A single flight helps locate the tips. The two survey grids still disagree.');
    }
    add(b,'b','Interior cells');
    add(b,'small',summary(a.comparison.interior.worse));
    add(b,'b','Mixed cells and edges');
    add(b,'small',summary(a.comparison.edge.worse));
    if(a.returns?.full?.n){
      add(b,'b','Top surface at national return positions');
      add(b,'small',summary(a.returns.full));
    }
    if(a.proximity && a.proximityMethod){
      add(b,'b','Supplementary 3D distance');
      for(const [year,record] of Object.entries(a.proximity)){
        const t=record.allReturnsOverModel;
        if(t?.n)add(b,'small',year+' · '+t.n.toLocaleString('en-GB')+' returns · median '+fixed(t.median)+' m · 95th percentile '+fixed(t.p95)+' m');
      }
      add(b,'small',a.proximityMethod);
    }
    if(a.netham){
      const r=a.netham,f=a.fit.cottage;
      add(b,'b','Inferred water opening');
      add(b,'small',r.wetRays.toLocaleString('en-GB')+' samples per terrain level · '+r.waterMisses+' missed by the surface · '+r.bridgeTouchesWater+' bridge intersections in the central strip.');
      add(b,'small','Original terrain rises up to '+fixed(r.steps[0].originalExcessMax)+' m above the interpreted surface under the road. Turn off Landmarks to restore the original grid.');
      const samples=r.waterReference;
      add(b,'small','West and east terrain medians of '+fixed(samples[0].dtmMedian)+' m and '+fixed(samples[2].dtmMedian)+' m guide the drawing. The central strips there have no national DSM values.');
      add(b,'small',r.yardNote);
      add(b,'b','Cottage ridge fit · January 2019');
      add(b,'small',fixed(f.fittedCentralRidge)+' m ODN · '+f.inSample.n+' returns used. The brick stack has only '+f.chimneyReturns.length+' high returns.');
      add(b,'b','Separate surfaces · two dates');
      for(const [key,label] of [['Cottage','Cottage'],['PumpHouse','Pump house'],['NethamBridges','Road bridges'],['LockWalls','Lock walls'],['LockGates','Gate leaves'],['NethamWeir','Weir and sluices'],['FeederWater','Water below road surfaces'],['WeirWater','Weir water']]){
        const q=a.sectorChecks[key].worse;
        add(b,'small',label+' · '+summary(q)+(q.status==='review'?' · review':''));
      }
      add(b,'small','First returns at a crossing may be from the bridge. A comparison to the water surface beneath it cannot confirm the water level.');
    }
    if(a.datedSurfaces){
      add(b,'b','Basin interiors · first returns');
      for(const v of a.datedSurfaces){
        add(b,'small',v.name+' · '+fixed(v.earlier.median)+' m in Dec 2014 · '+fixed(v.later.median)+' m in Jan 2019 · '+v.source);
      }
      add(b,'small','The dates show different reflective surfaces. The change alone cannot establish a water level or a process state.');
      add(b,'b','Paired checks by component');
      for(const [key,label] of [['Buildings','All building exteriors'],['WesternFootprint','Later addition'],['OtherBuildings','Other buildings'],['TreatmentBasins','Fixed basin structures'],['SaltfordBridge','Later crossing and approaches']]){
        const q=a.bySector[key].worse;
        add(b,'small',label+' · '+summary(q)+(q.status==='review'?' · review':''));
      }
      add(b,'small','The two higher 2014 surfaces remain in the full result. The alternative below uses the 2019 terrain over the same sample positions.');
      add(b,'small','With earlier fill off · '+summary(a.terrainSubstitution.worse));
      add(b,'small','2019 point returns with earlier fill off · '+summary(a.terrainReturn2019));
    }
    if(a.greatBath&&a.spring){
      for(const [key,name,layer]of [['greatBath','Great Bath','Lakes, ponds & baths'],['spring','King’s Spring','Waterworks, wells & springs']]){
        const q=a[key];
        add(b,'b',name+' · inferred '+fixed(q.level)+' m ODN');
        add(b,'small',layer+' · '+q.samples.toLocaleString('en-GB')+' samples · '+q.groundVisible+' above the waterline');
      }
    }
    const f=a.foundation;
    if(f)add(b,'small',f.supported+' of '+f.points+' perimeter samples meet terrain across four resolutions.');
    add(b,'small',a.selection);
    panel.append(b);
  }
  if(d.additional?.type==='bridge'&&d.additional.surveys){
    if(mark.id==='clifton_suspension_bridge' && d.additional.levels)cliftonSection(panel,d);
    const b=document.createElement('details');
    add(b,'summary','Deck, chains and mixed returns');
    for(const s of Object.values(d.additional.surveys)){
      add(b,'b',s.date+(s.fitting?' · fit':''));
      add(b,'small','Centre, all returns · '+summary(s.centre.stations));
      add(b,'small','Road band · '+summary(s.deckBand.stations));
      add(b,'small','Upper chain strip · '+summary(s.highStrip.stations));
    }
    add(b,'small',d.additional.selection);panel.append(b);
  }
  if(d.additional?.sectors){
    const group=document.createElement('details');
    add(group,'summary','Deck, roof and terrace comparisons');
    const titles={carriageway:'Carriageway',northRoof:'Upstream shops',southRoof:'Downstream shops',jets:'Overhanging extensions',terrace:'Eastern terrace'};
    for(const [key,test] of Object.entries(d.additional.sectors)){
      add(group,'b',(titles[key]||key)+(test.worse.status==='review'?' · review':''));
      add(group,'small',summary(test.worse));
    }
    add(group,'small','National returns at road centre · '+summary(d.additional.rawRoad));
    add(group,'small',d.additional.selection);
    panel.append(group);
  }
  const checks=document.createElement('details');
  add(checks,'summary',d.checks.controls.length+' height checks');
  const sampled=q=>Number.isFinite(q.model?.p95)&&Number.isFinite(q.model.maximum)&&q.model.samples>0;
  if(d.checks.controls.some(sampled)){
    add(checks,'small','Heights in metres ODN. P95 is the height at the 95th percentile in each area. The reference is the feature height used for the original check. Narrow tips can be missed by the grid.');
  }
  for(const q of d.checks.controls){
    if(sampled(q)){
      add(checks,'b',q.label).dataset.control=q.label;
      add(checks,'small','Reference '+fixed(q.top)+' m · '+q.method+' · '+q.kind);
      add(checks,'small','Model grid · P95 '+fixed(q.model.p95)+' m · max '+fixed(q.model.maximum)+' m · n='+q.model.samples);
    }else{
      add(checks,'b',q.label+' · '+fixed(q.top)+' m ODN');
      add(checks,'small',q.method+' · '+q.kind);
    }
    const screen=q.surface.worse;
    add(checks,'small','Surface · '+summary(screen)+(screen.status==='review'?' · review':screen.status==='limited'?' · sparse':''));
    for(const [key,b] of Object.entries(q.peak)){
      const ids=Object.keys(b.surveys).map(id=>d.surveys[id].start+' '+d.surveys[id].project);
      const note=b.n?fixed(b.p95)+' m P95 · '+(sampled(q)?'reference minus survey ':'Δ ')+fixed(b.peakMinusP95)+' m · n='+b.n+(b.n<5?' · sparse':''):'no samples';
      add(checks,'small',(ids.join(', ')||key)+' · '+note);
    }
  }
  panel.append(checks);
  const about=document.createElement('details');add(about,'summary','Model and sources');
  for(const label of d.construction)add(about,'small',label);
  for(const [id,name,url]of d.references){
    const a=add(about,'a',name);a.href=url;a.target='_blank';a.rel='noreferrer';a.title=id;
  }
  const data=add(about,'a','Download checks (JSON)');data.href=mark.proof.path+'?v='+mark.proof.sha.slice(0,12);data.download=mark.id+'.json';
  panel.append(about);
}

// The section follows the model axis. Counts and cell overlays have different denominators.
function cliftonSection(panel,d){
  const a=d.additional,{profiles,dates,first,grid}=a.levels;
  const caps=d.checks.peakComparison,whole=d.checks.allTerrainCells.worse,pre=a.precedingGrid;
  const roads=Object.values(a.surveys).sort((u,v)=>u.date.localeCompare(v.date));
  const central=a.crossing.river.probes.offsets.find(q=>q.offset===0);
  const num=n=>n.toLocaleString('en-GB');
  const card=add(panel,'div','');card.className='clifton';
  add(card,'b','Clifton · two flights at the towers');
  add(card,'small','Both caps within 2 m · median error '+fixed(caps.medianAbs,3)+' m. Across the whole bridge, '+num(whole.over2)+' of '+num(whole.n)+' positions exceed 2 m.');
  const unavailable=d.checks.allTerrainCells.archive.n-whole.n;
  add(card,'small',num(a.interSurveyOverFour)+' pairs differ by over 4 m between dates. No single height can fit both within 2 m. Another '+unavailable+' positions lack a 2019 reading.');
  add(card,'small','Road only · '+roads[0].deckBand.stations.n+' sections per flight after selecting 79–82 m. These heights helped fit the model.');
  const box=add(card,'details','');box.dataset.clifton='section';
  add(box,'summary','Across the gorge · four flights');
  const tools=add(box,'label','Flight '),choice=add(tools,'select','');
  for(const s of dates)add(choice,'option',s.date).value=s.date;
  choice.value='2019-01-17';
  const svg=(tag,attributes,parent,content)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attributes))node.setAttribute(k,v);
    if(content!==undefined)node.textContent=content;
    parent.append(node);
    return node;
  };
  const chart=svg('svg',{viewBox:'0 0 300 202',role:'img','aria-label':'Modelled deck, upper chain and terrain from Leigh Woods to Clifton. Bar heights give shares of first returns.'},box);
  const ink='#153f34',road='#12694c',low='#28719b',chain='#89411d',other='#c8871d';
  const x=s=>25+(s-9)*7/5,y=z=>115-z*0.96;
  const line=(x1,y1,x2,y2,stroke,w=1)=>svg('line',{x1,y1,x2,y2,stroke,'stroke-width':w},chart);
  const rect=(x,y,width,height,fill)=>svg('rect',{x,y,width,height,fill},chart);
  const text=(x,y,content,anchor='start',fill=ink)=>svg('text',{x,y,fill,'text-anchor':anchor},chart,content);
  text(0,11,'Leigh Woods');text(298,11,'Clifton','end');text(156,11,'m ODN','middle');
  for(const z of [0,40,80]){
    line(25,y(z),298,y(z),'#cbd9d1');text(20,y(z)+4,z,'end');
  }
  const curve=i=>profiles.map(p=>x(p[0]+2.5)+','+y(p[i])).join(' ');
  svg('polygon',{points:'28.5,120 '+curve(3)+' 294.5,120',fill:'#ccd9b3'},chart);
  for(const [i,c] of [[3,'#5b7145'],[1,road],[2,chain]]){
    svg('polyline',{points:curve(i),stroke:c,'stroke-width':i===1?2.4:1.6,fill:'none'},chart);
  }
  text(155,26,'Upper chain','middle',chain);
  text(155,54,'Road','middle',road);
  text(49,105,'Terrain','middle');
  rect(x(central.waterStart),122,x(central.waterEnd)-x(central.waterStart),4,low);
  for(const side of ['west','east'])rect(x(central[side+'Start']),127,x(central[side+'End'])-x(central[side+'Start']),3,other);
  text(25,144,'First returns per 5 m · share of total');
  const bars=profiles.map(p=>[low,road,other].map(c=>rect(x(p[0])+0.5,182,6,0,c)));
  const cursor=rect(25,147,7,36,'none');
  const guide=line(28.5,15,28.5,130,'#213829',0.9);
  const dots=[road,chain,'#5b7145'].map(fill=>svg('circle',{r:2.6,fill,stroke:'#fff','stroke-width':1.2},chart));
  for(const node of Array.from(chart.querySelectorAll('text'))){
    node.setAttribute('paint-order','stroke');node.setAttribute('stroke','#f1f6ef');node.setAttribute('stroke-width',2);
    chart.append(node);
  }
  cursor.setAttribute('stroke','#252c24');cursor.setAttribute('stroke-width','1.6');
  for(const n of [9,59,109,159,204]){
    const align=n===9?'start':n===204?'end':'middle';
    text(x(n),197,n+' m',align);
  }
  const pick=add(box,'input','');
  Object.assign(pick,{type:'range',min:'0',max:String(profiles.length-1),step:'1',value:'19'});
  pick.setAttribute('aria-label','Five-metre interval east of Leigh Woods tower');
  const live=add(box,'output','');live.setAttribute('aria-live','polite');
  const span=add(live,'b',''),levels=add(live,'small',''),samples=add(live,'small','');
  const strip=add(box,'small',''),cells=add(box,'small','');
  const legend=add(box,'small','');
  for(const [txt,c] of [['Below 76 m',low],['79–82 m',road],['Other',other]]){
    const chip=add(legend,'span',txt);chip.style.borderColor=c;
  }
  add(box,'small','Blue and amber lines under terrain mark mapped water and inferred banks in plan. The central terrain uses the 2 m mesh. Heights do not establish river depth, tide or clearance.');
  add(box,'small','Counts span 9–204 m within 2.38 m of the axis. The separate 197-section test spans 8–205 m within 2.4 m. The 1 m grid counts whole cells with centres in the smaller strip.');
  add(box,'small','At '+num(pre.before.n)+' fixed positions, exceptions fell from '+num(pre.before.over2)+' to '+num(pre.fixed.over2)+'. This includes '+pre.lost+' missing intersections.');
  function read(){
    const i=+pick.value,[s,deck,cable,land]=profiles[i],date=choice.value;
    const parts=dates.find(q=>q.date===date).segments;
    const [n,below,band,above]=parts[i];
    for(const [j,[count,u,v]] of parts.entries()){
      let top=182;
      for(const [k,t] of [u,v,count-u-v].entries()){
        const height=count?34*t/count:0;
        top-=height;
        bars[j][k].setAttribute('y',top);
        bars[j][k].setAttribute('height',height);
      }
    }
    const row=first.find(q=>q.date===date),g=grid.find(q=>q.date===date);
    cursor.setAttribute('x',x(s));
    const x0=x(s+2.5);
    guide.setAttribute('x1',x0);guide.setAttribute('x2',x0);
    dots.forEach((dot,j)=>{dot.setAttribute('cx',x0);dot.setAttribute('cy',y([deck,cable,land][j]))});
    pick.setAttribute('aria-valuetext',s+' to '+(s+5)+' metres');
    span.textContent=s+'–'+(s+5)+' m from Leigh Woods';
    levels.textContent='At '+(s+2.5)+' m · road '+fixed(deck)+' · upper chain '+fixed(cable)+' · terrain '+fixed(land)+' m ODN';
    samples.textContent=n+' first returns · '+below+' below 76 m · '+band+' at 79–82 m · '+(n-below-band)+' other ('+above+' above 83 m).';
    strip.textContent='Whole strip · '+num(row.n)+' first returns. '+num(row.under76)+' below 76 m and '+num(row.road_band)+' at 79–82 m.';
    cells.textContent=g?g.cells_with_both+' of '+g.n+' cells include first returns at both levels.':'The paired grid comparison uses 2019 and 2021 only.';
    live.dataset.date=date;live.dataset.start=s;
  }
  choice.addEventListener('change',read);pick.addEventListener('input',read);
  box.addEventListener('keydown',e=>e.stopPropagation());
  chart.addEventListener('click',e=>{
    const m=chart.getScreenCTM();
    if(!m)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
    pick.value=String(Math.floor((p.x-25)/7));read();
  });
  read();
}
