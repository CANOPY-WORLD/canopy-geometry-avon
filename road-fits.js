// Two estimates of road height over Cam Brook. Keep the ground mesh and the mapped span in plan.
export const roadFits={"b_-5_-7":{"id":"osm_w40367760","tile":"b_-5_-7","length":10.07531637,"axis":[[-420.93,-148.05],[-419.41,-158.01]],"knots":[-2.0045475,0.458,1.3739,2.2898,3.2058,4.1217,5.0377,5.9536,6.8695,7.7855,8.7014,9.6173,12.079862],"z":[52.85618,52.93658,52.96648,52.97063,52.94054,52.97,53.04,53.12,53.17,53.19722,53.22443,53.19212,53.10522],"sha":"5e931d1596193e8bb2099d75c83df8e368dbd2823be72042a8dd0669eb2d0e0d","dtm":"b1ae39770eec4b101806204572d7829334d3119ba39d2bbcb3caa5c1fc263558","xy":[-8919.88915,-10654.87032],"label":"Road profile · Cam Brook road 40367760","depth":0.034,"area":98.5736368,"pixels":[99,40,1.33861,1.28847],"stations":[11,1,0.17,0.07212],"gap":[[-422.69,-157.68],[-417.39,-157.78],[-417.79,-152.18],[-422.99,-152.18]]},"b_-8_-8":{"id":"osm_w76504747","tile":"b_-8_-8","length":10.61606801,"axis":[[134.13,-470.53],[125.66,-464.13]],"sha":"95396d74866cbd04931d35f8e112fd86c3c60fa74b94b3cab2d2c5fd73ae518c","dtm":"14d3cd06b2bd9bfb40d35a32bb5458717109229f574988c04fca25141bdd6dbb","xy":[-11369.18747,-11968.02329],"label":"Road profile · Bridge Place Road","depth":0.14,"area":102.3129274,"pixels":[102,30,0.41936,0.40711],"stations":[11,0,0.08091,0.02823],"bands":[[4,5],[3,7],[2,0],[1,6]],"levels":[[66.68,66.68,66.68],[66.7,66.74767,66.70467],[66.70364,66.76397,66.72173],[66.71091,66.78114,66.75584],[66.71818,66.73557,66.78996],[66.72545,66.69,66.76134],[66.73272,66.705,66.73273],[66.74,66.71,66.74],[66.74727,66.71,66.74727],[66.75455,66.71,66.75454],[66.76182,66.69958,66.76182],[66.76909,66.70823,66.76909],[66.77636,66.71687,66.77636],[66.78,66.73301,66.78],[66.8,66.8,66.8]],"gap":[[130.24,-471.42],[137.83,-467.08],[132.32,-464.22],[125.24,-468.32]]}};
const choices=Object.values(roadFits),byId=new Map(choices.map(r=>[r.id,r]));
export const roadFit=id=>byId.get(id);
export const roadKey=text=>choices.find(r=>r.label.toLowerCase()===text.trim().toLowerCase())?.id;
export function roadLabels(list){
  for(const item of choices)list.append(new Option(item.tile,item.label));
}
function distanceAlong(f,x,y){
  const [[e,n],[a,b]]=f.axis;
  return ((x-e)*(a-e)+(y-n)*(b-n))/f.length;
}
function level(f,s){
  const {z,knots:k}=f;
  let j=1;
  while(j<k.length-1&&s>k[j])j++;
  const t=Math.min(1,Math.max(0,(s-k[j-1])/(k[j]-k[j-1])));
  return z[j-1]+t*(z[j]-z[j-1]);
}
function side(loop,k,sign){
  const result=[];
  let a=loop.at(-1);
  for(const b of loop){
    if((a[2]-k)*(b[2]-k)<0){
      const [l,h]=a[2]<b[2]?[a,b]:[b,a];
      const t=(k-l[2])/(h[2]-l[2]);
      result.push([l[0]+t*(h[0]-l[0]),l[1]+t*(h[1]-l[1]),k]);
    }
    if(sign*(b[2]-k)>=0)result.push(b);
    a=b;
  }
  return result;
}
function bend(f,row){
  const [,v,faces,others,,depth]=row;
  if(v.length!==24||faces.length!==18||depth!==f.depth||others.length||
     !v.every(Number.isFinite)||!faces.every(i=>Number.isInteger(i)&&i>=0&&i<8))return;
  const xyz=[],tri=[],points=new Map();
  const origin=i=>{
    const x=Math.fround(v[3*i]),y=Math.fround(v[3*i+1]);
    return [x,y,distanceAlong(f,x,y)];
  };
  function put(p){
    const x=Math.fround(p[0]),y=Math.fround(p[1]),key=x+' '+y;
    if(!points.has(key)){
      const z=Math.fround(level(f,distanceAlong(f,x,y)));
      if(!Number.isFinite(z))throw Error('Invalid road height');
      points.set(key,xyz.length/3);
      xyz.push(x,y,z);
    }
    return points.get(key);
  }
  function area(p,q,r){
    return ((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))*.5;
  }
  let before=0,after=0;
  function emit(loop){
    if(loop.length<3)return;
    const ids=loop.map(put);
    const pt=i=>xyz.slice(i*3,i*3+3);
    for(let j=1;j+1<ids.length;j++){
      const a=ids[0],b=ids[j],c=ids[j+1];
      const ar=area(pt(a),pt(b),pt(c));
      if(!ar)continue;
      after+=Math.abs(ar);
      if(ar>0)tri.push(a,b,c);
      else tri.push(a,c,b);
    }
  }
  // Slice each original face at the profile stations. Opposite sides of a shared
  // edge use the same ordered endpoints and the same float position.
  for(let j=0;j<faces.length;j+=3){
    let loop=faces.slice(j,j+3).map(origin);
    before+=Math.abs(area(...loop));
    for(const k of f.knots.slice(1,-1)){
      if(loop.every(v=>v[2]>=k))continue;
      if(loop.every(v=>v[2]<=k))break;
      emit(side(loop,k,-1));
      loop=side(loop,k,1);
    }
    emit(loop);
  }
  if(!tri.length||Math.abs(before-after)>.001||Math.abs(before-f.area)>.001)return;
  return [f.id,xyz,tri,others,null,depth];
}
function transverse(f,row){
  const [,xyz,index,others,,depth]=row;
  if(index.length!==18||xyz.length!==24||others.length||depth!==f.depth||
     !xyz.every(Number.isFinite)||f.bands.length!==4||new Set(f.bands.flat()).size!==8||
     f.levels.length!==15||!f.levels.every(r=>r.length===3&&r.every(Number.isFinite)))return;
  const edges=f.bands.map(pair=>pair.map(i=>[Math.fround(xyz[3*i]),Math.fround(xyz[3*i+1])]));
  const out=[],tri=[];
  const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  const n=f.levels.length-4;
  for(let j=0;j<n+4;j++){
    const [a,b]=j<2?edges[j]:j>=n+2?edges[j-n]:
      edges[1].map((p,k)=>mix(p,edges[2][k],(j-1.5)/n));
    [a,mix(a,b,.5),b].forEach((p,k)=>out.push(Math.fround(p[0]),Math.fround(p[1]),Math.fround(f.levels[j][k])));
    if(j===n+3)break;
    for(let k=0;k<2;k++){
      const v=3*j+k;
      if((j+k)%2)tri.push(v,v+3,v+4,v,v+4,v+1);
      else tri.push(v,v+3,v+1,v+1,v+3,v+4);
    }
  }
  let area=0;
  for(let j=0;j<tri.length;j+=3){
    const p=3*tri[j],q=3*tri[j+1],r=3*tri[j+2];
    const size=.5*((out[q]-out[p])*(out[r+1]-out[p+1])-(out[r]-out[p])*(out[q+1]-out[p+1]));
    if(!(size>0))return;
    area+=size;
  }
  if(Math.abs(area-f.area)>.001)return;
  return [f.id,out,tri,others,null,depth];
}
export function fitRoads(result,job){
  const f=roadFits[job.key?.slice(5)],d=result.drape;
  if(!job.roadFit||!f||f.id!==job.roadFit||job.key!=='land:'+f.tile||
     job.sha!==f.sha||job.terrainSha!==f.dtm||
     !d||d.roadFit||job.spacing!==d.spacing||![2,4,10,20].includes(d.spacing)||
     !Object.hasOwn(d.sources,f.id)||!d.paths.some(p=>p[0]==='bridge_'+f.id+'_0'))return false;
  const rows=d.decks.filter(r=>r[0]===f.id);
  if(rows.length!==1)return false;
  const revised=f.levels?transverse(f,rows[0]):bend(f,rows[0]);
  if(!revised)return false;
  d.decks=d.decks.map(r=>r===rows[0]?revised:r);
  d.roadFit=f.id;
  return true;
}
// Interpolate the actual triangle under a search pin or pick. Coordinates in this card
// are in the same catchment frame as the other viewer tools.
export function roadLevel(row,x,y){
  if(!row)return null;
  const [,v,t]=row;
  const point=i=>v.slice(3*i,3*i+3).map(Math.fround);
  for(let j=0;j<t.length;j+=3){
    const a=point(t[j]),b=point(t[j+1]),c=point(t[j+2]);
    const u=b[0]-a[0],v1=b[1]-a[1],s=c[0]-a[0],w=c[1]-a[1],det=u*w-v1*s;
    if(Math.abs(det)<1e-12)continue;
    const k=((x-a[0])*w-(y-a[1])*s)/det,l=(u*(y-a[1])-v1*(x-a[0]))/det;
    if(Math.min(k,l,1-k-l)>=-1e-7)return a[2]+(b[2]-a[2])*k+(c[2]-a[2])*l;
  }
  return null;
}
function element(parent,type,text){
  const el=document.createElement(type);
  if(text)el.textContent=text;
  parent.append(el);
  return el;
}
export function roadCard(target,id,point){
  const f=byId.get(id);
  if(!f)return false;
  const box=element(target,'div');
  box.dataset.roadProfile=id;
  const [x,y]=point||f.xy;
  box.dataset.e=x;box.dataset.n=y;
  element(box,'b','Cam Brook · inferred road height');
  element(box,'small','Compare both fitted crossings. Ground and mapped banks stay fixed.');
  const nav=element(box,'div');nav.className='joinButtons';
  for(const name of ['Original','Fitted']){
    const b=element(nav,'button',name);
    b.type='button';b.dataset.grade=name;
    b.onclick=()=>{
      const sw=document.getElementById('roadProfiles');
      sw.checked=name==='Fitted';
      sw.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{showRoadFit:true}}));
    };
  }
  element(box,'small','Checking the displayed surface…').setAttribute('role','status');
  const [n,,a,b]=f.stations;
  element(box,'small',n+' road sections · median difference '+a.toFixed(2)+' m originally and '+b.toFixed(2)+' m fitted.');
  const [total,bad]=f.pixels;
  element(box,'small','Full width needs review · '+bad+' of '+total+' centres differ by over 2 m against at least one survey, with either model. No clearance measured.');
  const link=element(box,'a','See both terrain and road checks');
  link.href='./sources.html#cam-roads';link.target='_blank';link.rel='noopener';
  return true;
}
export function syncRoads(canvas,loaded,ready){
  const get=f=>loaded.get('land:'+f.tile)?.children[0]?.material?.userData?.drape;
  const ids=choices.filter(f=>get(f)?.roadFit===f.id).map(f=>f.id).sort().join(',');
  if(canvas.dataset.roadFits!==ids)canvas.dataset.roadFits=ids;
  const box=document.querySelector('#probe:not([hidden]) [data-road-profile]');
  if(!box)return;
  const f=byId.get(box.dataset.roadProfile),d=get(f);
  const visible=document.querySelector('#layers [value="bridge"]').checked;
  const request=document.getElementById('roadProfiles').checked;
  const active=d?.roadFit===f.id;
  const row=d?.decks.find(r=>r[0]===f.id);
  const height=row?roadLevel(row,Number(box.dataset.e)-d.e-500,Number(box.dataset.n)-d.n-500):null;
  const label=box.querySelector('[role=status]');
  const hint=!visible?'Bridges are hidden.':!ready?'Checking the displayed surface…':
    !row?'Zoom in at this crossing.':!active&&request?'Fit unavailable. Original deck retained.':
    (active?'Fitted':'Original')+' surface'+(height===null?' · select a point inside the road.':' · '+height.toFixed(3)+' m ODN here.');
  if(label.textContent!==hint)label.textContent=hint;
  const actual=ready&&row?(active?'Fitted':'Original'):'';
  if(box.dataset.actual!==actual)box.dataset.actual=actual;
  const number=ready&&visible&&height!==null?height.toFixed(6):'';
  if(box.dataset.height!==number)box.dataset.height=number;
  for(const b of box.querySelectorAll('[data-grade]')){
    const state=String(b.dataset.grade===actual);
    if(b.getAttribute('aria-pressed')!==state)b.setAttribute('aria-pressed',state);
  }
}
