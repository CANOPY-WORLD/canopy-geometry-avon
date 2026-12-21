// Use the existing landmark, camera and locator. A score always refers to the centre ray.
import {verified} from './source.js?v=avon-tides-v03';
const $=id=>document.getElementById(id);
const names=['cabot_tower','bath_abbey','bristol_cathedral','ss_great_britain','clifton_suspension_bridge'];
const colours=['#a0acb5','#337265','#734a89','#df9941','#bc5635','#8e2930'];
const titles=['Missing','Within 2 m','Dates >4 m apart','Nearby fit','Mixed or edge','Unresolved'];
const reason=[
  'One survey is missing. This position stays out of the paired total.',
  'The centre is within 2 m of both survey surfaces.',
  'The two survey heights differ by more than 4 m. No single height can fit both within 2 m.',
  'A different sample inside this square fits both dates. The centre still fails.',
  'The model has a gap or a height range over 2 m inside this square. None of 25 rays fits both dates.',
  'All 25 rays hit a small range of heights. None fits both dates within 2 m.'
];
const count=n=>n.toLocaleString('en-GB');
function add(parent,tag,label,cls){
  const el=document.createElement(tag);
  if(label!==undefined)el.textContent=label;
  if(cls)el.className=cls;
  parent.append(el);
  return el;
}
const metres=(mm,digits=2)=>(Math.round(mm/(digits===3?1:10))/(digits===3?1000:100)).toFixed(digits);
export function delta(mm){
  if(mm==null)return '—';
  const a=Math.abs(mm),digits=a>0&&(a<5||Math.abs(a-2000)<=5)?3:2;
  return (mm>0?'+':mm<0?'−':'')+metres(a,digits);
}
export function boundary(row){
  const error=Math.max(Math.abs(row[3]),Math.abs(row[4]));
  if(!row[5]||Math.abs(error-2000)>5)return '';
  return row[5]===1?'At or just inside 2 m':'Just over 2 m';
}
export function heightRoute(id){
  const m=/^height-([a-z_]+)(?:-([0-9]{6})-([0-9]{6}))?$/.exec(id);
  if(m&&names.includes(m[1]))return {key:m[1],point:m[2]?[+m[2],+m[3]]:null};
}
export function reviewLink(panel,mark,d,hit){
  if(!d.heightReview||!names.includes(mark.id))return;
  const p=hit?.point;
  const cell=p?'-'+Math.floor(380000+p.x)+'-'+Math.floor(170000-p.z):'';
  const a=add(panel,'a','Compare both survey dates ↗','heightJump');
  a.href='#height-'+mark.id+cell;
  a.addEventListener('click',e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&location.hash===a.hash){
      e.preventDefault();showHeights(mark,heightRoute(a.hash.slice(1)).point);
    }
  });
}
export function checkRows(doc,grid){
  const q=doc.heightReview?.summary;
  if(!q||!grid||doc.key!==grid.key||grid.sha!==doc.sha||grid.schema!==1||
     grid.previous!==doc.heightReview.previous||grid.rows.length!==q.centres||
     grid.summary.over2!==doc.checks.allTerrainCells.worse.over2)throw Error('Different editions');
  const counts=[0,0,0,0,0,0],keys=new Set();
  let moved=0,better=0,worse=0;
  for(const row of grid.rows){
    const [e,n,z,a,b,group,fit,pair,first,hits,miss,near,old,out]=row;
    const key=e+','+n;
    if(row.length!==14||keys.has(key)||!Number.isInteger(z)||!Number.isInteger(e)||!Number.isInteger(n)||
       !Number.isInteger(group)||group<0||group>5||!Number.isInteger(fit)||fit<0||fit>25||
       (fit>0)!==(group===1||group===3)||!Number.isInteger(pair)||!grid.datePairs[pair]||
       grid.datePairs[pair].length!==2||grid.datePairs[pair].some((ref,i)=>ref?(!doc.surveys[ref]||row[i+3]===null):row[i+3]!==null)||
       [first,hits,miss,near].some(n=>!Number.isInteger(n)||n<0)||
       (out!==null&&out!==0&&out!==1)||
       (group===0)!==(a==null||b==null)||hits>first||miss>hits||near>first||
       (old==null)!==(out==null)||row.some(x=>x!==null&&!Number.isInteger(x)))throw Error('Invalid centre');
    if(group){
      // Rounding to millimetres can hide a fraction of a millimetre at the limit.
      const error=Math.max(Math.abs(a),Math.abs(b)),gap=Math.abs(a-b);
      if((group===1?error>2000:error<2000)||(group===2?gap<4000:gap>4000))throw Error('Inconsistent height');
    }
    keys.add(key);counts[group]++;
    if(old!=null){
      moved++;
      if(group>0){better+=Number(out===1&&group===1);worse+=Number(out===0&&group>1)}
    }
  }
  if([q.missing,q.within,q.dates,q.nearby,q.edge,q.persistent].some((n,i)=>counts[i]!==n)||
     q.centres-q.missing!==q.paired||q.within+q.over2!==q.paired||
     q.changed!==moved||q.improved!==better||q.worsened!==worse)throw Error('Counts differ');
  return counts;
}
export function layout(rows,width,height){
  let e=Infinity,n=Infinity,x=-Infinity,y=-Infinity;
  for(const [a,b]of rows){e=Math.min(e,a);x=Math.max(x,a);n=Math.min(n,b);y=Math.max(y,b)}
  const s=Math.min((width-8)/(x-e+1),(height-8)/(y-n+1));
  const ox=(width-s*(x-e+1))/2,oy=(height-s*(y-n+1))/2;
  return {s,p:r=>[ox+(r[0]-e+.5)*s,oy+(y-r[1]+.5)*s],
    index:(u,v)=>[Math.floor((u-ox)/s)+e,y-Math.floor((v-oy)/s)]};
}
export function nearest(rows,[x,y]){
  let index=-1,d=Infinity;
  rows.forEach(([e,n],i)=>{const r=(x-e)**2+(y-n)**2;if(r<d){index=i;d=r}});
  return index;
}
export function experience(r){
  return r[12]===null?'':r[13]===1&&r[5]===1?'Now within 2 m':r[13]===0&&r[5]>1?'Now outside 2 m':'Height changed';
}
function render(root,d,data,coord){
  const counts=checkRows(d,data),rows=data.rows,q=d.heightReview.summary;
  root.replaceChildren();
  root.dataset.heightKey=data.key;
  root.dataset.edition=data.sha;
  const summary=add(root,'div',undefined,'heightTotals');
  add(summary,'strong',count(q.over2)+' / '+count(q.paired)+' over 2 m');
  add(summary,'span','Median '+q.median_abs.toFixed(2)+' m');
  const input=add(root,'div',undefined,'heightPick');
  const prev=add(input,'button','‹'),select=add(input,'select'),next=add(input,'button','›');
  prev.type=next.type='button';
  prev.setAttribute('aria-label','Previous centre');
  next.setAttribute('aria-label','Next centre');
  select.setAttribute('aria-label','Compare a set of centres');
  const contrast=r=>r[12]!=null;
  const groups=[['All centres',()=>true],['Changed height',contrast],['Now within',r=>r[13]===1&&r[5]===1],
    ['Now outside',r=>r[13]===0&&r[5]>1],...titles.map((title,j)=>[title,r=>r[5]===j])];
  const sets=[];
  for(const [name,ok]of groups){
    const list=[];
    rows.forEach((row,i)=>{if(ok(row))list.push(i)});
    if(!list.length)continue;
    const op=add(select,'option',name+' · '+count(list.length));
    op.value=String(sets.length);sets.push(list);
  }
  let active=0;
  const edits=rows.map((r,i)=>r[12]!==null&&Math.abs(r[12]-r[2])>=50?i:-1).filter(i=>i>=0);
  const shortlist=edits.length?edits:sets[q.changed?1:0];
  let chosen=coord?nearest(rows,coord):shortlist[Math.floor(shortlist.length/2)];
  select.value=String(active);
  const result=add(root,'div',undefined,'heightRead'),place=add(result,'strong'),values=add(result,'div'),status=add(result,'div');
  const canvas=add(root,'canvas',undefined,'heightPlan');
  canvas.setAttribute('aria-label','Plan of model heights facing north. Click a square or use the arrow keys.');
  canvas.tabIndex=0;
  const info=add(root,'small',undefined,'heightPosition');
  const legend=add(root,'div',undefined,'heightLegend');
  counts.forEach((n,i)=>{
    if(!n)return;
    const pair=add(legend,'span',titles[i]+' · '+count(n));
    pair.style.setProperty('--key',colours[i]);
  });
  const note=add(root,'small'),direct=add(root,'small');
  add(root,'p',d.heightReview.description);
  const details=add(root,'details');
  add(details,'summary','What the colours mean');
  add(details,'small','Each square represents one metre. The pin marks the model top at its centre. The plan faces north. A click outside the outline picks its nearest available centre. Rows compare model minus survey in metres ODN. A positive number means the model is higher.');
  add(details,'small','The score uses the larger absolute difference at the centre. The other 24 rays span ±0.40 m. They can explain a difficult return but never change the score. Displayed numbers are rounded.');
  add(details,'small','Only first returns from the indicated survey periods are counted here. A nearby face may be a wall, an underside or an internal surface. Direct and gridded tests share observations.');
  for(const [key,row]of Object.entries(d.surveys))add(details,'small',key+' · '+row.start+(row.start===row.end?'':' to '+row.end));
  for(const [label,url]of [['Height checks and limitations','./sources.html#height-review'],['Summary for all five sites','./docs/height-review.csv'],['First returns by flight','./docs/height-first.csv'],['Changed surfaces','./docs/height-changes.csv']]){
    const l=add(details,'a',label);l.href=url;l.target='_blank';l.rel='noopener';
  }
  const reset=add(root,'a','Return to '+d.name,'heightBack');reset.href='#place-'+d.key;
  const view=layout(rows,296,149);
  canvas.width=888;canvas.height=447;
  const ctx=canvas.getContext('2d');
  ctx.scale(3,3);
  function paint(){
    ctx.fillStyle='#edf1eb';ctx.fillRect(0,0,296,149);
    const side=Math.max(.85,view.s*1.03);
    const marked=active?new Set(sets[active]):null;
    rows.forEach((row,i)=>{
      const [x,y]=view.p(row);
      ctx.fillStyle=marked&&!marked.has(i)?'#c4cec8':colours[row[5]];
      ctx.fillRect(x-side/2,y-side/2,side,side);
    });
    const [x,y]=view.p(rows[chosen]);
    for(const [c,w]of [['white',4],['#142d28',1.7]]){
      ctx.lineWidth=w;ctx.strokeStyle=c;
      ctx.beginPath();ctx.arc(x,y,Math.max(4,view.s*.55),0,Math.PI*2);ctx.stroke();
    }
  }
  function update(){
    const row=rows[chosen];
    const [e,n,z,a,b,c,f,p,hits,matched,miss,close,old]=row;
    const label=id=>{
      if(!id)return 'Missing';
      const {start,end}=d.surveys[id];
      return start.slice(0,4)+(end.slice(0,4)===start.slice(0,4)?'':'–'+end.slice(2,4));
    };
    const [t,u]=data.datePairs[p].map(label);
    const digits=old!==null&&Math.abs(old-z)<10?3:2;
    const before=old==null?'':old===z?' · change <1 mm':' · was '+metres(old,digits)+' m';
    place.textContent='Model '+metres(z,digits)+' m ODN'+before;
    values.textContent='Model − survey in m · '+t+'   '+delta(a)+'  /  '+u+'   '+delta(b);
    const transition=experience(row);
    const limit=boundary(row);
    status.textContent=limit?[limit,transition.startsWith('Now ')?'Status changed':''].filter(Boolean).join(' · '):
      transition.startsWith('Now ')?transition:[transition,titles[c]].filter(Boolean).join(' · ');
    status.style.color=c===1?'#235b49':'#783b2c';
    info.textContent='E '+(e+.5)+' · N '+(n+.5)+'  /  '+count(sets[active].indexOf(chosen)+1)+' of '+count(sets[active].length);
    const rounded=limit?'The score uses unrounded differences. A tiny change can cross the limit. It does not imply millimetre survey accuracy. ':'';
    note.textContent=rounded+reason[c]+(c===3?' '+f+' of 25 rays fit both.':'');
    direct.textContent=hits?'First returns in this square · '+hits+'. Vertical hits · '+matched+'. Over 2 m · '+miss+'. Within 0.5 m of any face · '+close+'.':'No direct first returns in this square for the available dates.';
    root.dataset.locator=[e+.5-380000,n+.5-170000].join(',');
    root.dataset.modelZ=String(z/1000);
    root.dataset.cell=e+'-'+n;
    root.dataset.heightState='ready';
    paint();
    window.dispatchEvent(new Event('height-centre'));
    window.dispatchEvent(new Event('surface-ready'));
  }
  function step(n){
    const list=sets[active];chosen=list[(list.indexOf(chosen)+n+list.length)%list.length];update();
  }
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  select.onchange=()=>{active=+select.value;chosen=sets[active][0];update()};
  select.onkeydown=e=>e.stopPropagation();
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
      e.preventDefault();e.stopPropagation();step(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);
    }
  };
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect();
    const uv=view.index((e.clientX-rect.left)*296/rect.width,(e.clientY-rect.top)*149/rect.height);
    active=0;select.value='0';chosen=nearest(rows,uv);update();
  };
  update();
}
export async function showHeights(mark,coord){
  if(!$('layers').hidden)$('showLayers').click();
  const panel=$('probe');panel.hidden=false;
  $('elevation').textContent=mark.name;
  const card=document.createElement('section');
  card.className='heightReview';card.dataset.heightState='loading';card.textContent='Loading height checks…';
  $('observed').replaceChildren(card);
  panel.scrollTop=0;
  try{
    const proof=JSON.parse(await verified(mark.proof,mark.proof.sha));
    if(proof.key!==mark.id||proof.sha!==mark.sha||!proof.heightReview)throw Error('Landmark check unavailable');
    const job=proof.heightReview.data;
    const data=JSON.parse(await verified(job,job.sha));
    if(card.isConnected)render(card,proof,data,coord);
  }catch{
    if(!card.isConnected)return;
    card.dataset.heightState='error';delete card.dataset.locator;
    card.replaceChildren();add(card,'p','Unable to verify this height check.');
    add(card,'button','Try again').onclick=()=>showHeights(mark,coord);
  }
}
