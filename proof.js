import {verified} from './source.js?v=0d98f2c44637';
import {bridgeEvidence} from './evidence.js?v=0d98f2c44637';
const $=id=>document.getElementById(id);
const fixed=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
const add=(host,tag,text)=>{const n=document.createElement(tag);n.textContent=text;host.append(n);return n};
const summary=m=>!m?.n?'Insufficient paired data':m.n.toLocaleString('en-GB')+' points · '+fixed(m.medianAbs)+' m median · '+fixed(m.pct,1)+'% over 2 m';
export async function markEvidence(mark,hit){
  if(!$('layers').hidden)$('showLayers').click();
  $('probe').hidden=false;$('elevation').textContent=mark.name;
  const panel=document.createElement('section');
  panel.className='markEvidence';panel.dataset.mark=mark.id;
  $('observed').replaceChildren(panel);
  add(panel,'small',mark.tile+' · '+fixed(hit.point.y)+' m ODN here · Modelled');
  const section=hit.object.userData.section;
  if(section)add(panel,'b',section.replace(/([a-z])([A-Z])/g,'$1 $2')+' · modelled water');
  const status=add(panel,'div','Opening survey evidence…');
  let d;
  try{
    d=JSON.parse(await verified(mark.proof,mark.proof.sha));
    if(d.key!==mark.id||d.sha!==mark.sha)throw Error('Wrong landmark revision');
  }catch(e){status.textContent='Evidence unavailable. Select this landmark to retry.';return}
  if(!panel.isConnected)return;
  status.textContent=mark.condition;
  if(mark.category==='bridge'&&mark.spans.length){
    add(panel,'b','Inferred deck and structural details');
    const b=mark.spans[0],check=mark.spanCheck;
    if(check){
      add(panel,'small','Earlier crossing profile for comparison');
      panel.append(bridgeEvidence(check,b));
    }
  }
  const all=d.checks.allTerrainCells.worse;
  add(panel,'b','EA LiDAR · '+(all.status==='review'?'surface needs review':all.status==='within'?'paired comparison':'limited coverage'));
  add(panel,'div',summary(all));
  add(panel,'small','Top visible geometry at 1 m centres, taking the larger error across two dates. Estimates use some of the same data.');
  if(d.additional?.type==='architecture'){
    const a=d.additional, b=document.createElement('details');
    add(b,'summary',a.title);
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
  for(const q of d.checks.controls){
    add(checks,'b',q.label+' · '+fixed(q.top)+' m ODN');
    add(checks,'small',q.method+' · '+q.kind);
    const screen=q.surface.worse;
    add(checks,'small','Surface · '+summary(screen)+(screen.status==='review'?' · review':screen.status==='limited'?' · sparse':''));
    for(const [key,b] of Object.entries(q.peak)){
      const ids=Object.keys(b.surveys).map(id=>d.surveys[id].start+' '+d.surveys[id].project);
      const note=b.n?fixed(b.p95)+' m P95 · Δ '+fixed(b.peakMinusP95)+' m · n='+b.n+(b.n<5?' · sparse':''):'no samples';
      add(checks,'small',(ids.join(', ')||key)+' · '+note);
    }
  }
  panel.append(checks);
  const about=document.createElement('details');add(about,'summary','Model and sources');
  for(const label of d.construction)add(about,'small',label);
  for(const [id,name,url]of d.references){
    const a=add(about,'a',name);a.href=url;a.target='_blank';a.rel='noreferrer';a.title=id;
  }
  const data=add(about,'a','Download checks (JSON)');data.href=mark.proof.path;data.download=mark.id+'.json';
  panel.append(about);
}
