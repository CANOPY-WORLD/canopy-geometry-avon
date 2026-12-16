import {verified} from './source.js?v=60cb86825bc1';
import {bridgeEvidence} from './evidence.js?v=60cb86825bc1';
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
