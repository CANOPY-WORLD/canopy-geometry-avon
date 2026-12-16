// Avon elevation input to the public CANOPY district worker. One common ODN field
// supports the terrain and all its draped polygons and paths. No separate water plane.
const edge = 1000, side = 501, count = side*side;
const start = 4+2*count;

export function readField(bytes) {
  const b = new Uint8Array(bytes);
  if (b.length<start || (b.length-start)%6 || String.fromCharCode(...b.slice(0,4))!=='AV04')
    throw Error('Unknown Avon field');
  const z = new Int16Array(count);
  const dv = new DataView(bytes);
  for (let j=0,i=0;j<side;j++) {
    let d=0;
    for (let k=0;k<side;k++,i++) {
      const u=b[4+i]|(b[4+count+i]<<8);
      d+=(u>>>1)^-(u&1);
      const value=d+(j?z[i-side]:0);
      if (value< -1000 || value>12000) throw Error('Invalid elevation');
      z[i]=value;
    }
  }
  const n=(b.length-start)/6, fine=new Map(), centres=new Map();
  let key=0;
  for (let k=0;k<n;k++) {
    const jump=dv.getUint32(start+4*k,true);
    key+=jump;
    const value=dv.getInt16(start+4*n+2*k,true);
    if(!jump || key>=2002001)throw Error('Invalid refinement address');
    if(key>=1002001){
      if(value< -2500 || value>30000)throw Error('Invalid centre height');
      centres.set(key-1002001,value);
    }else{
      if((!(key%1001%2) && !(Math.floor(key/1001)%2)) || value< -1000 || value>12000)
        throw Error('Invalid refinement');
      fine.set(key,value);
    }
  }
  return {z,fine,centres};
}

// Test the coarse diagonals against the 2 m surface. Local subdivisions operate
// on a shared 2 m index. Along steep banks, refine just the affected 2 m cells.
function reliefMask({z,fine,centres},s,lands,waterRelief){
  if(s===2)return {room:0};
  const steps=new Uint8Array(250000),signal=new Uint8Array(250000);
  let leaves=0;
  function mark(x,y){
    for(let j=Math.max(0,Math.floor((y-.25)/2));j<=Math.min(499,y>>1);j++){
      for(let i=Math.max(0,Math.floor((x-.25)/2));i<=Math.min(499,x>>1);i++)
        signal[j*500+i]=1;
    }
  }
  for(const cell of lands) signal[cell]=1;
  // An offset of 0.60 m from the 2 m field also warrants checking pixel centres.
  for(const [id,h]of fine){
    const x=id%1001,y=Math.floor(id/1001),p=(y>>1)*side+(x>>1);
    if(Math.abs(2*h-z[p]-z[p+(x&1)+(y&1)*side])>24)mark(x,y);
  }
  for(const [id,h]of centres){
    const x=id%1000,y=Math.floor(id/1000),p=(y>>1)*side+(x>>1),u=(x&1)*2+1,v=(y&1)*2+1;
    const base=u>=v?(4-u)*z[p]+(u-v)*z[p+1]+v*z[p+1+side]:(4-v)*z[p]+(v-u)*z[p+side]+u*z[p+1+side];
    if(Math.abs(.02*h-.0125*base)>.60)signal[(y>>1)*500+(x>>1)]=1;
  }
  // The optional Avon water layer requests the near triangulation
  // at the affected display levels. Each record advances in the 500 x 500
  // row-major 2 m lattice. The low bits select 4 m, 10 m or 20 m views.
  if(waterRelief){
    let cell=-1;
    const level=s===4?1:s===10?2:4;
    for(const step of waterRelief){
      if(!Number.isSafeInteger(step)||step<9||step>2000007||!(step&7))
        throw Error('Invalid Avon water refinement');
      cell+=step>>>3;
      if(cell>=250000)throw Error('Water refinement outside the tile');
      if(step&level)signal[cell]=2;
    }
  }
  function refine(i,j,k){
    const p=j*side+i,a=z[p],b=z[p+k],c=z[p+k*side+k],d=z[p+k*side];
    const tolerance=(k===2?7:k===5?16:20)*k; // height in units of 0.05 m
    for(let v=0;v<=k;v++){
      const row=(j+v)*500+i;
      for(let u=0;u<=k;u++){
        if(v<k&&u<k&&signal[row+u])return true;
        if((v===0||v===k)&&(u===0||u===k))continue;
        const ideal=u>=v?(k-u)*a+(u-v)*b+v*c:(k-v)*a+u*c+(v-u)*d;
        if(Math.abs(z[p+v*side+u]*k-ideal)>tolerance)return true;
      }
    }
    return false;
  }
  // Break a 20 m cell into 4 m blocks. The 10 and 4 m levels split into 2 m.
  function plan(i,j,k){
    const row=j*500+i;
    if(k===1){
      steps[row]=signal[row]?1:2;leaves+=signal[row]?4:1;return;
    }
    if(!refine(i,j,k)){
      for(let v=row;v<row+k*500;v+=500)steps.fill(2*k,v,v+k);
      leaves++;return;
    }
    const child=k===10?2:1;
    for(let y=j;y<j+k;y+=child)for(let x=i;x<i+k;x+=child)plan(x,y,child);
  }
  const r=s/2;
  for(let j=0;j<500;j+=r)for(let i=0;i<500;i+=r)plan(i,j,r);
  // A corner belongs to at least three interior cells, with at most one fan
  // centre per leaf and 4,000 distinct positions on the perimeter.
  return {steps,signal,room:Math.ceil(7*leaves/3)+centres.size};
}

// A coarse diagonal across a steep bank can lift the ground through a path.
// Keep the same 1 m tessellation at a mapped landing at every viewing distance.
// The heights still come from the unmodified elevation file.
function bankCells(landings){
  const result=new Set();
  for(const [east,north] of landings){
    const x=Math.floor((east+500)/2),y=Math.floor((north+500)/2);
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>499||y<0||y>499)throw Error('Invalid landing');
    for(let j=Math.max(0,y-2);j<=Math.min(499,y+2);j++)
      for(let i=Math.max(0,x-2);i<=Math.min(499,x+2);i++)result.add(j*500+i);
  }
  return result;
}

export function terrainMesh(field,spacing,landings=[],waterRelief=null) {
  const lands=bankCells(landings);
  const {z,fine,centres}=field;
  if (![2,4,10,20].includes(spacing)) throw Error('Unexpected ground LOD');
  const m=1000/spacing;
  // Mark both sides of every subdivided edge. A centre pin stays fully inside
  // its tile. All spacings use the same integer positions along the perimeter.
  const forced=(spacing===2||waterRelief?.length) && (centres.size||lands.size) ? new Uint8Array(1002001) : null;
  let extra=0;
  if(forced){
    function force(i,j){
      const centre=(j+1)*1001+i+1;
      if(forced[centre])return;
      forced[centre]=forced[centre-1]=forced[centre+1]=1;
      forced[centre-1001]=forced[centre+1001]=1;
      extra+=5;
    }
    for(const a of centres.keys())force((a%1000)&~1,Math.floor(a/1000)&~1);
    for(const a of lands)force(2*(a%500),2*Math.floor(a/500));
    extra+=centres.size;
  }
  const relief=reliefMask(field,spacing,lands,waterRelief);
  const capacity=(m+1)**2 + relief.room + (spacing===2?fine.size+extra:0) + 4050 + 4*m;
  const vertices=new Float32Array(3*capacity);
  const uv=new Float32Array(2*capacity);
  const ids=new Int32Array(1002001);
  const tris=new Uint32Array(6*capacity+12000);
  let nv=0, ni=0;
  function point(x,y) {
    const k=y*1001+x;
    if (ids[k]) return ids[k]-1;
    const id=nv++;
    ids[k]=id+1;
    const p=(y>>1)*side+(x>>1);
    const h=fine.get(k)??((z[p]+z[p+(x&1)+(y&1)*side])*.5);
    vertices[id*3]=x-500;
    vertices[id*3+1]=y-500;
    vertices[id*3+2]=h*.05;
    uv[id*2]=x*.001;uv[id*2+1]=y*.001;
    return id;
  }
  function face(a,b,c) {
    tris[ni++]=a;tris[ni++]=b;tris[ni++]=c;
  }
  function split(a,b,c,u,v,w) {
    if (u<0 && v<0 && w<0) {face(a,b,c);return}
    if (u>=0 && v>=0 && w>=0) {
      face(a,u,w);face(u,b,v);face(w,v,c);face(u,v,w);return;
    }
    if (u>=0 && v>=0) { face(u,b,v);face(a,u,v);face(a,v,c);return }
    if (v>=0 && w>=0) { split(b,c,a,v,w,u);return }
    if (w>=0 && u>=0) { split(c,a,b,w,u,v);return }
    if (u>=0) {face(a,u,c);face(u,b,c);return}
    if (v>=0) {face(b,v,a);face(v,c,a);return}
    face(c,w,b);face(w,a,b);
  }
  function mid(x,y) {
    return (!x || !y || x===edge || y===edge || forced?.[y*1001+x] || fine.has(y*1001+x)) ? point(x,y) : -1;
  }
  function metre(x,y){
    const a=point(x,y),b=point(x+1,y),c=point(x+1,y+1),d=point(x,y+1);
    const h=centres.get(y*1000+x);
    if(h===undefined){face(a,b,c);face(a,c,d);return}
    const v=nv++;
    vertices[v*3]=x-499.5;
    vertices[v*3+1]=y-499.5;
    vertices[v*3+2]=h*.02;
    uv[v*2]=(x+.5)*.001;uv[v*2+1]=(y+.5)*.001;
    face(a,b,v);face(b,c,v);face(c,d,v);face(d,a,v);
  }
  function spacingAt(x,y){
    return x<0||y<0||x>=1000||y>=1000?1:relief.steps[(y>>1)*500+(x>>1)];
  }
  function closeCell(x,y) {
    return x>=0&&y>=0&&x<edge&&y<edge&&relief.signal[(y>>1)*500+(x>>1)]===2;
  }
  // Match the near triangles at protected shore contacts. On the outside
  // of a patch expose metre edges for the neighbouring coarser triangle fan.
  function closePanel(x,y) {
    if(forced?.[(y+1)*1001+x+1]){
      metre(x,y);metre(x+1,y);metre(x,y+1);metre(x+1,y+1);
      return;
    }
    const a=point(x,y),b=point(x+2,y),c=point(x+2,y+2),d=point(x,y+2);
    const ac=mid(x+1,y+1);
    const south=closeCell(x,y-2)?mid(x+1,y):point(x+1,y);
    const east=closeCell(x+2,y)?mid(x+2,y+1):point(x+2,y+1);
    const north=closeCell(x,y+2)?mid(x+1,y+2):point(x+1,y+2);
    const west=closeCell(x-2,y)?mid(x,y+1):point(x,y+1);
    split(a,b,c,south,east,ac);
    split(a,c,d,ac,north,west);
  }
  function distant(x,y,size){
    if(size===2&&closeCell(x,y)){closePanel(x,y);return}
    if(spacingAt(x,y)<size){
      const r=size===20?4:size>2?2:1;
      for(let j=y;j<y+size;j+=r)for(let i=x;i<x+size;i+=r){
        if(r===1)metre(i,j);
        else distant(i,j,r);
      }
      return;
    }
    const a=point(x,y),b=point(x+size,y),c=point(x+size,y+size),d=point(x,y+size);
    if(spacingAt(x,y-1)>=size&&spacingAt(x+size,y)>=size&&
       spacingAt(x,y+size)>=size&&spacingAt(x-1,y)>=size){
      face(a,b,c);face(a,c,d);return;
    }
    // Both cells traverse exactly the same ordered subedges, in reverse.
    const mid=point(x+size/2,y+size/2);
    for(let i=x,next;i<x+size;i=next){
      next=i+Math.min(size,spacingAt(i,y-1));face(mid,point(i,y),point(next,y));
    }
    for(let i=y,next;i<y+size;i=next){
      next=i+Math.min(size,spacingAt(x+size,i));face(mid,point(x+size,i),point(x+size,next));
    }
    for(let i=x,next;i<x+size;i=next){
      next=i+Math.min(size,spacingAt(i,y+size));face(mid,point(next,y+size),point(i,y+size));
    }
    for(let i=y,next;i<y+size;i=next){
      next=i+Math.min(size,spacingAt(x-1,i));face(mid,point(x,next),point(x,i));
    }
  }
  const s=spacing,width=Math.ceil(m/8),runs=new Uint32Array(width*m+1);
  for (let y=0;y<edge;y+=s) for (let x=0;x<edge;x+=s) {
    if((x/s)%8===0)runs[(y/s)*width+x/(8*s)]=ni;
    if (s===2) {
      const a=point(x,y),b=point(x+s,y),c=point(x+s,y+s),d=point(x,y+s);
      if(forced?.[(y+1)*1001+x+1]){
        metre(x,y);metre(x+1,y);metre(x,y+1);metre(x+1,y+1);
        continue;
      }
      const ac=mid(x+1,y+1);
      split(a,b,c,mid(x+1,y),mid(x+2,y+1),ac);
      split(a,c,d,ac,mid(x+1,y+2),mid(x,y+1));
    } else distant(x,y,s);
  }
  if (nv>capacity||ni>tris.length) throw Error('Terrain mesh limit');
  runs[runs.length-1]=ni;
  return {type:'surface',runs,position:vertices.slice(0,nv*3),uv:uv.slice(0,nv*2),index:tris.slice(0,ni)};
}

export function terrainSource(mod,bytes,job) {
  const {x,y,spacing}=job;
  const field=readField(bytes);
  const shapes=[];
  const geo=mod.default({
    group:(id,children)=>({id,children}),
    box:(id,w,h)=>({at:(e,n)=>({id,w,h,e,n})}),
    extrude:(id,ring,depth,holes,color)=>{shapes.push([id,ring,holes,color]);return id}
  });
  const site=geo.children[0];
  if(geo.id!=='realm_'+x+'_'+y || site.id!=='site' || site.w!==1000 || site.h!==1000 ||
    site.e!==1000*x-3500 || site.n!==1000*y-3500) throw Error('Incorrect Avon tile');
  const ground=terrainMesh(field,spacing,mod.landings,mod.waterRelief);
  const runs=ground.runs;
  delete ground.runs;
  let minimum=Infinity,maximum=-Infinity;
  for(let j=2;j<ground.position.length;j+=3){
    minimum=Math.min(minimum,ground.position[j]);maximum=Math.max(maximum,ground.position[j]);
  }
  return {offset:[site.e,site.n,0],parts:[ground],
    drape:{z:field.z,runs,minimum,maximum,edgeLight:mod.edgeLight,borders:mod.borders||[],decks:mod.decks||[],passages:mod.passages||[],lifted:mod.lifted||[],shapes,paths:mod.paths.concat(mod.routes||[]),sites:mod.sites,sources:{...mod.sources,...mod.parcels},spacing,
      e:site.e-500,n:site.n-500}};
}
