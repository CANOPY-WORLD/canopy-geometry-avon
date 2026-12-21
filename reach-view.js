// Selection, dates and sources use the existing map and camera. No network or separate scene.
import {reaches,estimates} from './reach-data.js?v=avon-soils-v21';
const name=r=>r.ref+' · '+r.brook+' · '+r.label;
const code=r=>'reach_'+r.ref.toLowerCase();
const terms=new Map(reaches.flatMap(r=>[name(r).toLowerCase(),code(r),'reach '+r.ref.toLowerCase(),'reach '+r.ref.slice(1)].map(k=>[k,r])));
export function reachFor(s){return terms.get(s?.trim().toLowerCase())}
export function reachKey(s){const r=reachFor(s);return r&&code(r)}
export function reachLabels(list){for(const r of reaches)list.append(new Option(r.tile,name(r)))}
function el(p,t,word,cls){
  const q=document.createElement(t);
  if(cls)q.className=cls;
  if(word!==undefined)q.textContent=word;
  p.append(q);return q;
}
function btn(p,label,fn){
  const b=el(p,'button',label);
  b.type='button';b.onclick=fn;
  return b;
}
const fixed=n=>n.toFixed(2),signed=x=>x==null?'—':(x>0?'+':'')+fixed(x/1000);
const link=(p,r)=>{const a=el(p,'a',r.ref+' · '+r.label);a.href='#source-'+code(r)};
export function nearbyChecks(p,id,fragment){
  const list=reaches.filter(r=>fragment?r.fragment===fragment:r.way===id||r.link===id);
  if(!list.length)return;
  const line=el(p,'div',undefined,'reachRefs');
  el(line,'small','Compare the terrain surveys');
  for(const r of list)link(line,r);
}
const namespace='http://www.w3.org/2000/svg';
function plot(svg,r,idx){
  const pts=r.series,n=pts.length;
  const all=pts.flatMap(q=>q.slice(0,4)).filter(z=>z!=null);
  const high=Math.max(2,Math.ceil(Math.max(...all)/1000));
  const low=Math.min(-1,Math.floor(Math.min(...all)/1000));
  const x=i=>n===1?157:32+i*254/(n-1),y=h=>10+74*(high-h/1000)/(high-low);
  function shape(t,atts,word){
    const e=document.createElementNS(namespace,t);
    for(const [k,s]of Object.entries(atts))e.setAttribute(k,String(s));
    if(word!=null)e.textContent=word;
    svg.append(e);
  }
  svg.replaceChildren();
  for(const z of [...new Set([high,0,low,2,-2])].filter(h=>h<=high&&h>=low)){
    const py=y(z*1000);
    shape('line',{x1:29,x2:290,y1:py,y2:py,stroke:z?'#d9e1dd':'#668781','stroke-dasharray':Math.abs(z)===2?'3 2':'none'});
    shape('text',{x:24,y:py+3.5,'text-anchor':'end',fill:'#3c5654','font-size':10},(z>0?'+':'')+z);
  }
  shape('line',{x1:x(idx),y1:5,x2:x(idx),y2:89,stroke:'#1d4a3d','stroke-width':1.2});
  // Nominal sample index only. No connecting slope across different pixels.
  for(const [j,col]of [[1,'#75558a'],[0,'#006d77']])pts.forEach((q,i)=>{
    if(q[j]==null)return;
    shape('circle',{cx:x(i),cy:y(q[j]),r:i===idx?3.6:2.05,fill:col,stroke:i===idx?'#fff':'none','stroke-width':.8});
  });
}
export function reachCard(p,r,position){
  const q=el(p,'div',undefined,'reachPanel');q.dataset.reach=r.ref;
  const soil=document.createElement('a');soil.textContent='Soil at this cell';
  const pick=el(q,'select');pick.setAttribute('aria-label','Choose a flagged stream fragment');
  for(const item of reaches)pick.append(new Option(name(item),code(item),false,item===r));
  pick.onchange=()=>{location.hash='source-'+pick.value};
  el(q,'small',r.series.length+' paired cells · '+r.over+' over 2 m · median absolute difference '+fixed(r.median)+' m','surveyGap');
  el(q,'small',r.why);
  const legend=el(q,'div',undefined,'reachLegend');
  el(legend,'b','● '+r.date.slice(0,4),'recentFlight');
  if(r.third)el(legend,'b','● '+r.third,'priorFlight');
  el(legend,'span','m relative to 2016');
  const svg=document.createElementNS(namespace,'svg');
  svg.setAttribute('viewBox','0 0 300 94');svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Terrain minus 2016 in metres. Ordered grid cells, unequal distances.');
  q.append(svg);
  const slider=el(q,'input');slider.type='range';slider.min='0';slider.max=String(r.series.length-1);slider.step='1';
  slider.setAttribute('aria-label','One-metre cell in mapped order');slider.disabled=r.series.length<2;
  const controls=el(q,'div',undefined,'reachRow');
  const number=el(controls,'b');
  btn(controls,'Largest difference',()=>select(r.index));
  const z=el(q,'small',undefined,'reachZ'),view=el(q,'small'),echo=el(q,'small');
  z.setAttribute('aria-live','polite');
  function select(i){
    const [later,old,ground,cut,hits,all]=r.series[i];
    slider.value=String(i);plot(svg,r,i);
    const [dx,dy]=r.offsets[i],x=r.xy[0]+dx,y=r.xy[1]+dy;
    q.dataset.locator=x+','+y;
    const e=380000+x,n=170000+y;
    position.textContent=(i===r.index?'Peak difference':'Chosen cell')+' · E '+e+' · N '+n+' m BNG';
    soil.href='#soil-at-'+Math.floor(e)+'-'+Math.floor(n);
    window.dispatchEvent(new Event('surface-ready'));
    number.textContent='Cell '+(i+1)+' of '+r.series.length;
    z.textContent=r.date.slice(0,4)+' '+signed(later)+' m'+(old==null?'':' · '+r.third+' '+signed(old)+' m');
    view.textContent='Near mesh '+signed(ground)+' m'+(r.series.some(v=>v[2]!==v[3])?' · cutaway '+signed(cut)+' m':'')+' vs 2016.';
    echo.textContent=all?hits+' of '+all+' later returns were classified as ground.':'No later returns in the retained window for this cell.';
    slider.setAttribute('aria-valuetext',number.textContent+', '+z.textContent);
  }
  select(r.index);
  slider.oninput=()=>select(+slider.value);
  svg.onclick=e=>{
    const b=svg.getBoundingClientRect(),f=((e.clientX-b.left)*300/b.width-32)/254;
    select(Math.round(Math.min(1,Math.max(0,f))*(r.series.length-1)));
  };
  el(q,'small','Use the slider or tap the chart to locate a cell. Spacing along the line varies. No bed or water levels.','reachHelp');
  const links=el(q,'div',undefined,'reachRefs');
  links.append(soil);
  if(r.link)el(links,'a','Inspect the crossing').href='#source-'+r.link;
  const guide=el(links,'a','Survey dates and checks');guide.href='./sources.html#reach-checks';guide.target='_blank';guide.rel='noopener';
}
const rail='osm_w1082556578',wood='osm_w40391248';
const toggle=()=>document.getElementById('camFits');
const bridges=()=>document.querySelector('#layers [value="bridge"]');
export function spanInfo(p,id){
  const m=estimates[id];if(!m)return;
  const q=el(p,'div',undefined,'camGuess');q.dataset.candidate=id;
  const group=el(q,'div',undefined,'reachRow');
  const button=btn(group,'3D estimate',()=>{
    const box=toggle();box.checked=!box.checked;
    if(box.checked)bridges().checked=true;
    if(location.hash.startsWith('#estimate-')&&!box.checked)history.replaceState(history.state,'','#source-'+id);
    box.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{camFit:true}}));
  });
  const state=el(group,'small');state.setAttribute('role','status');
  el(q,'small','Trial strip crosses the EA line at about '+m.height.toFixed(1)+' m ODN, '+m.offset.toFixed(1)+' m to the side of the mapped way. Width and approaches are inferred.');
  const [n,bad,,conflict]=m.width;
  el(q,'small','Full width · '+bad+' of '+n+' centres differ by over 2 m from at least one surface. The two surfaces differ by over 4 m at '+conflict+'.','surveyGap');
  if(id===rail)el(q,'small','Choose 2016 or 2005 below to see the lower ground along the EA line. The later terrain runs into the span. The mapped stream to the east can still touch it.');
  if(id===wood)el(q,'small','Includes a local 2016 ground fit. The two water outlines remain separate. The deck edge may touch the bank.');
  if(id!==wood&&id!==rail)el(q,'small','The sloping end represents the steps. The landing position is approximate.');
  const show=el(q,'div',undefined,'reachRefs');
  el(show,'a','Open estimated span').href='#estimate-'+id;
  if(id===rail){
    for(const year of [2016,2005])el(show,'a',year+' ground fit').href='#estimate-'+id+'-'+year;
  }
  const detail=el(q,'details');el(detail,'summary','Last returns inside the trial strip');
  m.checks.forEach(([nn,count,median],i)=>el(detail,'small',(i?'2019':'2016')+' · '+count+' of '+nn+' over 2 m · median '+fixed(median)+' m.'));
  el(detail,'small','The 2019 returns informed the fit. We inspected both flights. The comparison cannot establish clearance.');
  button.setAttribute('aria-pressed',String(toggle().checked));
  state.textContent='Checking this tile…';
}
export function syncSpans(canvas,loaded,ready){
  const box=toggle();if(!box)return;
  const ids=[];
  for(const tile of ['b_-8_-9','b_-3_-7']){
    const d=loaded.get('land:'+tile)?.children[0]?.material?.userData?.drape;
    if(d?.camSpans)ids.push(...d.camSpans);
  }
  const key=ids.sort().join(',');
  if(canvas.dataset.camSpans!==key)canvas.dataset.camSpans=key;
  const q=document.querySelector('#probe:not([hidden]) [data-candidate]');
  if(!q)return;
  const b=q.querySelector('button'),v=q.querySelector('[role="status"]');
  const shown=ids.includes(q.dataset.candidate),wanted=box.checked;
  const msg=shown&&!bridges().checked?'Bridges hidden':wanted!==shown?(ready?'Close view needed or fit unavailable':'Updating…'):shown?'Estimated span':'Mapped plan';
  if(v.textContent!==msg)v.textContent=msg;
  if(b.getAttribute('aria-pressed')!==String(wanted))b.setAttribute('aria-pressed',String(wanted));
}
