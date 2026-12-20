// Resolve a short road continuing north from the A36 viaduct.
// The original grade crosses a cutting, then meets the terrain on both banks.
// Intersect the road and terrain triangles in XY. Follow the higher surface
// inside each intersection, with a small display offset on the ground.
// Taper only within 5 m and 8 m of the surveyed ends. Leave the cutting open.
const north='pass_w4066014';
const groundHash='cf681eb429fe6a8f321c821af621d6fb19af2e5efd65d1c7bd32b451991b9985';
const mapHash='12f2fecf1ab4fd3eafd4738e2bdfa896dd9e3e7773f2f1eb3d1cc83f1cb6b427';
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
const distance=(a,b)=>{
  const length=Math.hypot(b[1]-a[1],b[0]-a[0]);
  return p=>Math.abs(cross(a,b,p))/length;
};
function clip(loop,test){
  if(!loop.length)return loop;
  const next=[];
  let a=loop.at(-1),va=test(a);
  for(const b of loop){
    const vb=test(b);
    if((va<0)!==(vb<0)){
      const t=va/(va-vb);
      next.push(a.map((x,i)=>x+(b[i]-x)*t));
    }
    if(vb>=0)next.push(b);
    a=b;va=vb;
  }
  return next;
}
function split(loop,test){
  if(!loop.some(p=>test(p)>0)||!loop.some(p=>test(p)<0))return [loop];
  return [clip(loop,test),clip(loop,p=>-test(p))].filter(p=>p.length>=3);
}
function fit(row,mesh){
  const [,v,faces]=row,out=[],ids=[],nodes=new Map();
  const {position:x,index:t}=mesh;
  const xyz=i=>[v[3*i],v[3*i+1],v[3*i+2]];
  const near=distance(xyz(0),xyz(1)),far=distance(xyz(13),xyz(15));
  const road=[];
  for(let k=0;k<faces.length;k+=3){
    const p=[xyz(faces[k]),xyz(faces[k+1]),xyz(faces[k+2])];
    if(cross(...p)<0)p.reverse();
    const [a,b,c]=p,area=cross(a,b,c);
    const grade=q=>(cross(b,c,q)*a[2]+cross(c,a,q)*b[2]+cross(a,b,q)*c[2])/area;
    road.push({a,b,c,grade,lo:Math.min(a[0],b[0],c[0]),hi:Math.max(a[0],b[0],c[0]),
      bottom:Math.min(a[1],b[1],c[1]),top:Math.max(a[1],b[1],c[1])});
  }
  const low=Math.min(...road.map(r=>r.lo)),high=Math.max(...road.map(r=>r.hi));
  const bottom=Math.min(...road.map(r=>r.bottom)),top=Math.max(...road.map(r=>r.top));
  const point=p=>{
    const east=Math.fround(p[0]),northing=Math.fround(p[1]),id=east+','+northing;
    if(nodes.has(id))return nodes.get(id);
    const z=Math.max(p[2]+.018,p[3]);
    nodes.set(id,out.length/3);out.push(east,northing,z);return out.length/3-1;
  };
  const publish=loop=>{
    const ring=loop.map(point);
    for(let j=1;j<ring.length-1;j++){
      const a=ring[0],b=ring[j],c=ring[j+1];
      if(a===b||b===c||c===a)continue;
      const area=(out[3*b]-out[3*a])*(out[3*c+1]-out[3*a+1])-(out[3*b+1]-out[3*a+1])*(out[3*c]-out[3*a]);
      if(area>0)ids.push(a,b,c);
    }
  };
  for(let k=0;k<t.length;k+=3){
    const a=3*t[k],b=3*t[k+1],c=3*t[k+2];
    const x0=Math.min(x[a],x[b],x[c]),x1=Math.max(x[a],x[b],x[c]);
    if(x1<low||x0>high)continue;
    const y0=Math.min(x[a+1],x[b+1],x[c+1]),y1=Math.max(x[a+1],x[b+1],x[c+1]);
    if(y1<bottom||y0>top)continue;
    const triangle=[a,b,c].map(i=>[x[i],x[i+1],x[i+2]]);
    for(const r of road){
      if(x1<r.lo||x0>r.hi||y1<r.bottom||y0>r.top)continue;
      const footprint=clip(clip(clip(triangle,p=>cross(r.a,r.b,p)),p=>cross(r.b,r.c,p)),p=>cross(r.c,r.a,p));
      if(footprint.length<3)continue;
      const parts=split(footprint,p=>near(p)-5).flatMap(h=>split(h,p=>far(p)-8));
      for(const h of parts){
        const graded=h.map(p=>[...p,r.grade(p)-.20*Math.max(0,1-near(p)/5)-.42*Math.max(0,1-far(p)/8)]);
        for(const side of split(graded,p=>p[3]-p[2]-.018))publish(side);
      }
    }
  }
  if(!ids.length)throw Error('Missing A36 road contact');
  const updated=[...row];
  updated[1]=out;updated[2]=ids;
  updated[6]=[...row[6]];updated[6][0]='road contact';
  return updated;
}
export function roadContacts(job,mesh,rows){
  if(job.key!=='land:b_2_-4'||job.sha!==mapHash||job.terrainSha!==groundHash)return rows;
  return rows.map(row=>row[0]===north?fit(row,mesh):row);
}
