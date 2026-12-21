// Five inferred cuts and three upper-only road strips. Keep the published survey,
// original vertex plan, surveyed banks outside the strip and all tile edges.
// Heights here describe a display, not flow, clearance, foundations or depth.
const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function section(line,x,y){
  let r=Infinity,z=0,u=0;
  for(let i=1;i<line.length;i++){
    const [a,b,h]=line[i-1],[c,d,k]=line[i],dx=c-a,dy=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
    const dist=(x-a-t*dx)**2+(y-b-t*dy)**2;
    if(dist<r){r=dist;z=h+t*(k-h);u=i-1+t}
  }
  const bank=smooth((2.12-Math.sqrt(r))/1.03);
  return {r:Math.sqrt(r),z,weight:bank*smooth(Math.min(u,line.length-1-u)/7)};
}
function clip(shape,side){
  if(!shape.length)return [];
  const out=[];
  let a=shape.at(-1),d=side(a);
  for(const b of shape){
    const e=side(b);
    if((d<0&&e>0)||(d>0&&e<0)){
      const f=d/(d-e);
      out.push(a.map((v,i)=>v+f*(b[i]-v)));
    }
    if(e>=0)out.push(b);
    a=b;d=e;
  }
  return out;
}
function split(shape,fn){
  if(!shape.some(p=>fn(p)>0)||!shape.some(p=>fn(p)<0))return [shape];
  return [clip(shape,fn),clip(shape,p=>-fn(p))].filter(q=>q.length>=3);
}
// Follow the higher of the fitted centre strip and the original road surface.
// The grade fades into each approach. The small offset prevents coplanar faces.
function deck(spec,patch){
  const [[x,y],[u,v]]=spec.banks,w=spec.width/2,L=Math.hypot(u-x,v-y);
  const dx=(u-x)/L,dy=(v-y)/L;
  const road=p=>(p[0]-x)*dx+(p[1]-y)*dy,side=p=>(p[1]-y)*dx-(p[0]-x)*dy;
  const [level,slope]=spec.road;
  const lift=p=>level+road(p)*slope-.018-p[2];
  const taper=Math.min(3,L*.33);
  const join=p=>smooth(Math.min(road(p),L-road(p))/taper);
  const ns=new Map(),pos=[],tri=[];
  function node(v){
    const x=Math.fround(v[0]),y=Math.fround(v[1]),key=x+' '+y;
    if(ns.has(key))return ns.get(key);
    const i=pos.length/3;ns.set(key,i);
    pos.push(x,y,Math.fround(v[2]+.018+join(v)*Math.max(0,lift(v))));
    return i;
  }
  for(const row of patch){
    let q=row;
    for(const test of [road,p=>L-road(p),p=>w-side(p),p=>w+side(p)])q=clip(q,test);
    if(q.length<3)continue;
    let pieces=[q];
    for(let n=1;n<=4;n++)for(const d of [taper*n/4,L-taper*n/4]){
      pieces=pieces.flatMap(a=>split(a,p=>road(p)-d));
    }
    for(const part of pieces.flatMap(a=>split(a,lift))){
      const ids=part.map(node);
      for(let i=2;i<ids.length;i++){
        const idx=[ids[0],ids[i-1],ids[i]];
        if(orient(...idx.map(j=>pos.slice(j*3,j*3+2)))>1e-9)tri.push(...idx);
      }
    }
  }
  if(!tri.length)throw Error('No road under the selected bridge');
  return [spec.id,pos,tri,[],null,.24];
}
const edge=(i,j)=>Math.min(i,j)*1048576+Math.max(i,j);
function candidates(source,run,spec){
  const ix=source.index,p=source.position,out=[];
  const centre=spec.p,limit=33;
  const col=x=>Math.floor((x+500)/16),row=y=>Math.floor((y+500)/2);
  for(let y=row(centre[1]-limit);y<=row(centre[1]+limit);y++){
    const l=run[y*63+col(centre[0]-limit)],r=run[y*63+col(centre[0]+limit)+1];
    for(let i=l;i<r;i+=3){
      const a=ix[i],b=ix[i+1],c=ix[i+2];
      if(Math.abs(p[3*a]-centre[0])>limit||Math.abs(p[3*a+1]-centre[1])>limit)continue;
      out.push([i,a,b,c]);
    }
  }
  return out;
}
// Split both sides of every edge, including the outer transition ring.
// Only the vertical component of a point can change. All new interior points
// start from their barycentric position on the actual near-mesh triangles.
// Dated strips use the same subdivision and conforming rim. They may move
// vertices in either direction and leave the number of decks unchanged.
export function cutaway(source,run,spec,history=null){
  const atPoint=history||((x,y)=>section(spec.axis,x,y));
  const ix=source.index,p=source.position,uv=source.uv;
  const near=candidates(source,run,spec),tests=new Map(),selected=new Set(),edges=new Map();
  if(p.length/3>=1048576||run.length!==31501)throw Error('Unexpected near mesh');
  const xyz=i=>[p[3*i],p[3*i+1],p[3*i+2]];
  function test(i){
    if(!tests.has(i))tests.set(i,atPoint(p[3*i],p[3*i+1]));
    return tests.get(i);
  }
  const parts=[],n=history?16:8,extra=[],st=[],patch=new Map();
  const raw=p.slice();
  const add=(x,y,h,adjust)=>{
    const s=adjust&&atPoint(x,y);
    const z=s?h-s.weight*(history?h-s.z:Math.max(0,h-s.z)):h;
    const i=raw.length/3+extra.length/3;
    extra.push(x,y,z);st.push((x+500)/1000,(y+500)/1000);
    return i;
  };
  function divide(a,b){
    const key=edge(a,b);
    if(edges.has(key))return;
    const row=[];
    for(let k=1;k<n;k++){
      const m=k/n;
      row.push(add(p[3*a]*(1-m)+p[3*b]*m,p[3*a+1]*(1-m)+p[3*b+1]*m,p[3*a+2]*(1-m)+p[3*b+2]*m,true));
    }
    edges.set(key,a<b?row:row.reverse());
  }
  function rim(a,b,k){
    const nodes=edges.get(edge(a,b));
    return k===0?a:k===n?b:nodes[a<b?k-1:n-k-1];
  }
  for(const [i,a,b,c]of near){
    parts.push([xyz(a),xyz(b),xyz(c)]);
    if(![a,b,c].map(test).some(s=>s.r<(history?2.8:4.6)))continue;
    selected.add(i);divide(a,b);divide(b,c);divide(c,a);
  }
  for(const [i,s]of tests){
    if(s.weight<=0||(!history&&p[3*i+2]<=s.z))continue;
    raw[3*i+2]=p[3*i+2]-s.weight*(p[3*i+2]-s.z);
  }
  for(const [i,a,b,c]of near){
    const faces=[];
    if(selected.has(i)){
      let prior;
      for(let j=0;j<=n;j++){
        const row=[];
        for(let k=0;k<=n-j;k++){
          const at=l=>(p[3*a+l]*(n-j-k)+p[3*b+l]*k+p[3*c+l]*j)/n;
          const id=j===0?rim(a,b,k):k===0?rim(a,c,j):k===n-j?rim(b,c,j):add(at(0),at(1),at(2),true);
          row.push(id);
          if(!j)continue;
          faces.push(prior[k],prior[k+1],id);
          if(k)faces.push(prior[k],id,row[k-1]);
        }
        prior=row;
      }
    }else{
      const sides=[[a,b],[b,c],[c,a]];
      if(!sides.some(([u,v])=>edges.has(edge(u,v))))continue;
      // Use a dyadic interior point for the fine section so rim vertices
      // retain exact horizontal positions in the Float32 coordinate array.
      const mid=l=>history?(2*p[3*a+l]+p[3*b+l]+p[3*c+l])*.25:(p[3*a+l]+p[3*b+l]+p[3*c+l])/3;
      const h=add(mid(0),mid(1),mid(2),false);
      for(const [u,v]of sides){
        if(!edges.has(edge(u,v)))faces.push(u,v,h);
        else for(let k=0;k<n;k++)faces.push(rim(u,v,k),rim(u,v,k+1),h);
      }
    }
    patch.set(i,faces);
  }
  if(!selected.size)throw Error('Channel outside terrain');
  const sorted=[...patch].sort((a,b)=>a[0]-b[0]);
  const count=sorted.reduce((x,[,t])=>x+t.length-3,0),index=new Uint32Array(ix.length+count);
  const runs=run.slice();let pos=0,start=0,k=0;
  for(const [i,t]of sorted){
    while(k<runs.length&&run[k]<=i){runs[k]=run[k]+pos-start;k++}
    index.set(ix.subarray(start,i),pos);pos+=i-start;
    index.set(t,pos);pos+=t.length;start=i+3;
  }
  index.set(ix.subarray(start),pos);
  for(;k<runs.length;k++)runs[k]=run[k]+count;
  function join(x,y){
    const z=new Float32Array(x.length+y.length);z.set(x);z.set(y,x.length);return z;
  }
  return {mesh:{...source,position:join(raw,extra),uv:join(uv,st),index},runs,
    bridge:history?null:deck(spec,parts),selected:selected.size,extra:count/3};
}
// Where upper returns agree but the buried stream bed is ambiguous, keep the
// complete terrain mesh. Raise only a road strip with two tapered approaches.
// Each station gives distance, lateral offset, 2016 upper fit and join weight.
export function lane(q,source,d){
  const [[x,y],[a,b]]=q.banks,L=Math.hypot(a-x,b-y),dx=(a-x)/L,dy=(b-y)/L,w=q.width*.5;
  const around=(s,t)=>[x+dx*s-dy*t+500+d.e,y+dy*s+dx*t+500+d.n];
  const shape=[...q.steps.map(([s,t])=>around(s,t-w)),...q.steps.map(([s,t])=>around(s,t+w)).reverse()];
  const ns=new Map(),pos=[],tri=[],p=source.position;
  const xyz=i=>{
    const e=p[i*3],n=p[i*3+1];
    return [e,n,p[i*3+2],dx*(e-x)+dy*(n-y),dx*(n-y)-dy*(e-x)];
  };
  for(const [,i,j,k] of candidates(source,d.runs,q)){
    const patch=[xyz(i),xyz(j),xyz(k)];
    if(patch.every(v=>v[4]>w+4)||patch.every(v=>v[4]<-w-4))continue;
    const low=Math.min(...patch.map(v=>v[3])),high=Math.max(...patch.map(v=>v[3]));
    for(let m=1;m<q.steps.length;m++){
      const [s,t,z,h]=q.steps[m-1],[r,u,f,g]=q.steps[m];
      if(high<=s||low>=r)continue;
      const mix=(v,i,j)=>i+(j-i)*(v[3]-s)/(r-s);
      const side=v=>v[4]-mix(v,t,u);
      let poly=patch;
      for(const test of [v=>v[3]-s,v=>r-v[3],v=>w-side(v),v=>w+side(v)])poly=clip(poly,test);
      if(poly.length<3)continue;
      const lift=v=>mix(v,z,f)-.018-v[2];
      function vertex(v){
        const X=Math.fround(v[0]),Y=Math.fround(v[1]),key=X+' '+Y;
        if(ns.has(key))return ns.get(key);
        const index=pos.length/3;
        ns.set(key,index);
        pos.push(X,Y,Math.fround(v[2]+.018+mix(v,h,g)*Math.max(0,lift(v))));
        return index;
      }
      for(const part of split(poly,lift)){
        const ids=part.map(vertex);
        for(let l=2;l<ids.length;l++){
          const face=[ids[0],ids[l-1],ids[l]];
          if(orient(...face.map(v=>pos.slice(v*3,v*3+2)))>1e-9)tri.push(...face);
        }
      }
    }
  }
  if(!tri.length)throw Error('Missing road surface');
  const deck=[q.id,pos,tri,[],null,q.foot ? .15 : .22];
  return {shape,deck};
}
function installLane(q,source,d){
  if(!d.paths.some(([id])=>id===q.ignore)||!q.ea.every(key=>d.paths.some(([id])=>id===key)))return false;
  if(!d.paths.some(([id])=>id.startsWith('bridge_'+q.id+'_')))return false;
  if(!q.approach.every(key=>d.sources[key]))return false;
  const {shape,deck}=lane(q,source,d);
  const companion=q.companion;
  let carriageway,roadKeys;
  if(companion){
    // Keep the existing road and both approach IDs. Shared end sections
    // close the two mitres. Suppress the duplicate flat bridge only on success.
    const {id,parts,steps,ends}=companion;
    if(!d.sources[id]||!d.sources[companion.source]||ends.length!==4||
       !parts.every(key=>d.passages?.filter(r=>r[0]===key).length===1))return false;
    const replacement=d.passages.map(row=>{
      const i=parts.indexOf(row[0]);
      if(i===-1)return row;
      const sub={...companion,steps:steps.slice(ends[i],ends[i+1]+1)};
      const {deck:[,position,tri]}=lane(sub,source,d);
      const next=row.slice();
      next[1]=position;next[2]=tri;
      next[6]=row[6].slice();next[6][0]='surface tie';
      return next;
    });
    carriageway=lane(companion,source,d).shape;
    roadKeys=[companion.source,...parts.map(k=>'way_'+k.split('_')[1])];
    deck[3]=[id];
    d.passages=replacement;
  }
  d.decks=[...d.decks,deck];
  d.brook={id:q.id,shape,approach:q.approach,carriageway,roadKeys,ignore:q.ignore,
    line:q.axis.map(([x,y])=>[x+500+d.e,y+500+d.n])};
  return true;
}

export function fitBrook(result,job){
  const q=job.brook;
  if(!q||job.spacing!==2||q.realmSha!==job.sha||q.terrainSha!==job.terrainSha||
     'land:'+q.tile!==job.key||!result.drape.sources[q.id]||!result.drape.sources[q.brook])return false;
  const d=result.drape;
  if(d.decks.some(row=>row[0]===q.id))return false;
  if(q.steps)return installLane(q,result.parts[0],d);
  const data=cutaway(result.parts[0],d.runs,q);
  result.parts[0]=data.mesh;
  d.runs=data.runs;
  d.minimum=Math.min(d.minimum,...q.axis.map(v=>v[2]));
  d.decks=[...d.decks,data.bridge];
  d.brook={id:q.id,line:q.axis.map(([x,y])=>[x+500+d.e,y+500+d.n])};
  return true;
}
