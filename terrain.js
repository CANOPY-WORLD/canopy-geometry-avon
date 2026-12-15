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

// Compare each prospective coarse face with the decoded 2 m field. Keep smaller
// squares where the straight triangles would flatten an abrupt change in relief.
// The same side mask is used in both neighbours. No extra download is needed.
function reliefMask(z,s){
  if(s===2)return {mask:null,room:0,step:2};
  const m=1000/s,k=s/2,step=s===20?4:2;
  const mask=new Uint8Array(m*m);
  const tolerance=(s===4?7:s===10?16:32)*k; // 5 cm units multiplied by k
  let count=0;
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){
    const p=k*(j*side+i);
    const a=z[p],b=z[p+k],c=z[p+k*side+k],d=z[p+k*side];
    check:for(let v=0;v<=k;v++)for(let u=0;u<=k;u++){
      if((v===0||v===k)&&(u===0||u===k))continue;
      const expected=u>=v ? (k-u)*a+(u-v)*b+v*c : (k-v)*a+u*c+(v-u)*d;
      if(Math.abs(z[p+v*side+u]*k-expected)>tolerance){
        mask[j*m+i]=1;count++;break check;
      }
    }
  }
  const room=count*((s/step+1)**2-4)+Math.min(m*m,4*count)+4000/step;
  return {mask,room,step};
}

export function terrainMesh(field,spacing) {
  const {z,fine,centres}=field;
  if (![2,4,10,20].includes(spacing)) throw Error('Unexpected ground LOD');
  const m=1000/spacing;
  // Mark both sides of every subdivided edge. A centre pin stays fully inside
  // its tile. All spacings use the same integer positions along the perimeter.
  const forced=spacing===2 && centres.size ? new Uint8Array(1002001) : null;
  let extra=0;
  if(forced){
    for(const address of centres.keys()){
      const i=(address%1000)&~1, j=Math.floor(address/1000)&~1;
      const centre=(j+1)*1001+i+1;
      if(forced[centre])continue;
      forced[centre]=forced[centre-1]=forced[centre+1]=1;
      forced[centre-1001]=forced[centre+1001]=1;
      extra+=5;
    }
    extra+=centres.size;
  }
  const relief=reliefMask(z,spacing);
  const capacity=(m+1)**2 + relief.room + (spacing===2?fine.size:0) + extra + 4050 + 4*m;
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
  function patch(x,y,size,bottom,right,top,left){
    const a=point(x,y),b=point(x+size,y),c=point(x+size,y+size),d=point(x,y+size);
    if(bottom===size&&right===size&&top===size&&left===size){
      face(a,b,c);face(a,c,d);return;
    }
    const mid=point(x+size/2,y+size/2);
    for(let i=x;i<x+size;i+=bottom)face(mid,point(i,y),point(i+bottom,y));
    for(let i=y;i<y+size;i+=right)face(mid,point(x+size,i),point(x+size,i+right));
    for(let i=x;i<x+size;i+=top)face(mid,point(i+top,y+size),point(i,y+size));
    for(let i=y;i<y+size;i+=left)face(mid,point(x,i+left),point(x,i));
  }
  function distant(x,y,s){
    const n=y/s*m+x/s,r=relief.step,mask=relief.mask;
    if(mask[n]){
      for(let j=y;j<y+s;j+=r)for(let i=x;i<x+s;i+=r)
        patch(i,j,r,j===0?1:r,i+r===edge?1:r,j+r===edge?1:r,i===0?1:r);
    }else{
      patch(x,y,s,
        y===0?1:mask[n-m]?r:s,x+s===edge?1:mask[n+1]?r:s,
        y+s===edge?1:mask[n+m]?r:s,x===0?1:mask[n-1]?r:s);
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
  const ground=terrainMesh(field,spacing);
  const runs=ground.runs;
  delete ground.runs;
  let minimum=Infinity,maximum=-Infinity;
  for(let j=2;j<ground.position.length;j+=3){
    minimum=Math.min(minimum,ground.position[j]);maximum=Math.max(maximum,ground.position[j]);
  }
  return {offset:[site.e,site.n,0],parts:[ground],
    drape:{z:field.z,runs,minimum,maximum,edgeLight:mod.edgeLight,borders:mod.borders||[],decks:mod.decks||[],shapes,paths:mod.paths.concat(mod.routes||[]),sites:mod.sites,sources:mod.sources,spacing,
      e:site.e-500,n:site.n-500}};
}
