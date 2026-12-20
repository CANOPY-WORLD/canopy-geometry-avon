// Both overview scales reuse the same display lattice. Tidal voids are identified in status.json.
// Heights are sampled from the AV04 vertex grid every 50 m. East, north, up.
export function readRelief(raw,meta){
  if(raw.byteLength!==4+886*meta.active||new DataView(raw).getUint32(0)!==0x41523031)
    throw Error('Unexpected overview field');
  const active=new Set(meta.cells.filter(c=>c.terrain).map(c=>c.id));
  const cells=new Map(),sheets=new Map(),heights=new Int16Array(raw,4);
  for(let i=0;i<heights.length;i+=443){
    const ix=heights[i],iy=heights[i+1];
    if(!active.delete('b_'+ix+'_'+iy))throw Error('Unknown overview cell');
    const entry={e:(ix-4)*1000,n:(iy-4)*1000,z:heights.subarray(i+2,i+443)};
    cells.set(iy*1024+ix,entry);
    const key=Math.floor(ix/4)+'_'+Math.floor(iy/4);
    if(!sheets.has(key))sheets.set(key,[]);
    sheets.get(key).push(entry);
  }
  if(active.size)throw Error('Missing overview cell');
  function altitude(x,y,fallback=-16){
    const p=x*.001,q=y*.001;
    let i=Math.floor(p)+4,j=Math.floor(q)+4;
    let c=cells.get(j*1024+i);
    if(!c&&Number.isInteger(p))c=cells.get(j*1024+i-1);
    if(!c&&Number.isInteger(q))c=cells.get((j-1)*1024+i);
    if(!c&&Number.isInteger(p)&&Number.isInteger(q))c=cells.get((j-1)*1024+i-1);
    if(!c)return fallback;
    const u=(x-c.e)/50,v=(y-c.n)/50;
    const a=Math.min(19,Math.floor(u)),b=Math.min(19,Math.floor(v)),r=u-a,s=v-b,k=b*21+a,z=c.z;
    return .05*(r>s?(1-r)*z[k]+(r-s)*z[k+1]+s*z[k+22]:(1-s)*z[k]+(s-r)*z[k+21]+r*z[k+22]);
  }
  function geometry(T,key,regional=true){
    const parts=sheets.get(key);
    if(!parts?.length)throw Error('Empty terrain sheet '+key);
    const [i,j]=key.split('_').map(Number);
    const [x0,y0,x1,y1]=regional?meta.extent:[(i-1)*4000,(j-1)*4000,i*4000,j*4000];
    const xyz=new Float32Array(parts.length*441*3),uv=new Float32Array(parts.length*441*2);
    const index=new Uint16Array(parts.length*2400);
    let k=0,m=0;
    for(const {e,n,z} of parts){
      for(let b=0;b<=20;b++)for(let a=0;a<=20;a++,k++){
        const x=e+50*a,y=n+50*b;
        xyz[k*3]=x;xyz[k*3+1]=y;xyz[k*3+2]=z[b*21+a]*.05;
        uv[k*2]=(x-x0)/(x1-x0);uv[k*2+1]=(y-y0)/(y1-y0);
        if(a<20&&b<20){
          index[m++]=k;index[m++]=k+1;index[m++]=k+22;
          index[m++]=k;index[m++]=k+22;index[m++]=k+21;
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere();
    return g;
  }
  function trace(array,x0,y0,x1,y1,offset=2){
    const count=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/50));
    let x=x0,y=y0,z=altitude(x,y)+offset;
    for(let i=1;i<=count;i++){
      const u=x0+(x1-x0)*i/count,v=y0+(y1-y0)*i/count,h=altitude(u,v)+offset;
      array.push(x,y,z,u,v,h);x=u;y=v;z=h;
    }
  }
  return {sheets,altitude,geometry,trace};
}
