// Relief for the Avon data keys that predate physical detailing in the pinned
// shared worker. Apertures follow the public finish atlas, in 128 px modules.
const openings={london_stock:[20.25,60.4,81.5],red_brick:[23.4,68,81.2],stucco:[21,63,83.5],
  portland_stone:[23,66,82],modern_clad:[28.2,120,64],concrete:[33.2,97.2,71.8],timber:[29.5,64,70.3]};
const cream=[202,190,162],sill=[155,146,123],stone=[143,127,103],steel=[34,36,37],slate=[20,25,28];
export const detailing=()=>({position:[],index:[],color:[],windows:0});
export function quad(out,a,b,c,d,col){
  const j=out.position.length/3;
  out.position.push(...a,...b,...c,...d);
  out.index.push(j,j+1,j+2,j,j+2,j+3);
  out.color.push(...col,...col,...col,...col);
}
function post(buf,x,y,z,h){
  const r=.126;
  const p=[[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]];
  for(let i=0;i<4;i++){
    const a=p[i],b=p[(i+1)%4];
    quad(buf,[...a,z],[...b,z],[...b,h],[...a,h],steel);
  }
}
function roof(p,ring){
  const c=Math.cos(p.angle),s=Math.sin(p.angle);
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
  for(const [x,y]of ring){
    const u=x*c+y*s,v=y*c-x*s;
    l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v);
  }
  const a=p.roof==='saltbox'?.33:.5;
  const w=Math.max(t-b,.0001),d=Math.max(r-l,.0001);
  const f=p.roof==='pyramidal'?.5:Math.max(.001,Math.min(.5,w/(2*d)));
  return (x,y)=>{
    const mid=p.top+slope(p.roofGrade,x,y);
    if(!p.rise||p.roof==='flat')return mid;
    const u=(x*c+y*s-l)/d,v=(y*c-x*s-b)/w;
    if(p.roof==='skillion')return mid+p.rise*(v-1);
    let h=Math.min(v/a,(1-v)/(1-a));
    if(['hipped','half_hipped','mansard','pyramidal'].includes(p.roof))h=Math.min(h,u/f,(1-u)/f);
    if(p.roof==='gambrel'||p.roof==='mansard')h=Math.min(h*1.75,1+.55*(h-1));
    return mid+p.rise*(h-1);
  };
}
const slope=(a,x,y)=>a?(x-a[0])*a[2]+(y-a[1])*a[3]:0;
function extended(ring,over){
  if(!over)return ring;
  const dirs=ring.map(([x,y],i)=>{
    const [a,b]=ring[(i+1)%ring.length],n=Math.hypot(a-x,b-y);
    return [(b-y)/n,(x-a)/n];
  });
  const moved=[];
  for(let i=0;i<ring.length;i++){
    const [a,b]=dirs.at(i-1),[c,d]=dirs[i],dot=a*c+b*d;
    if(a*d-b*c<-.007||dot<-.92)return ring;
    const [x,y]=ring[i],scale=over/(1+dot);
    moved.push([x+(a+c)*scale,y+(b+d)*scale]);
  }
  return moved;
}
export function joinery(rings,p,out,near,ground){
  const slab=rings[0],cap=roof(p,slab);
  if(Number.isFinite(ground)){
    // Open roofs and explicitly raised floors have infill columns, not opaque boxes.
    let last;
    for(let j=0;j<slab.length;j++){
      const a=slab[j],b=slab[(j+1)%slab.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/7.8));
      for(let u=0;u<n;u++){
        const x=a[0]+(b[0]-a[0])*u/n,y=a[1]+(b[1]-a[1])*u/n;
        if(last&&Math.hypot(x-last[0],y-last[1])<1.6)continue;
        post(out,x,y,ground,p.base+.03);
        last=[x,y];
      }
    }
  }
  if(!near)return;
  const [,style]=p.finish.split(':'),trim=style==='portland_stone'||style==='concrete'?stone:cream;
  const design=openings[style],depth=p.frameDepth||0;
  let edge=0;
  const eaves=extended(slab,rings.length===1?p.overhang:0);
  for(const ring of rings){
    const rim=ring===slab?eaves:ring;
    for(let i=0;i<ring.length;i++,edge++){
      const a=ring[i],b=ring[(i+1)%ring.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(l<.27)continue;
      const x=(b[0]-a[0])/l,y=(b[1]-a[1])/l;
      const at=(u,d=0)=>[a[0]+x*u+y*d,a[1]+y*u-x*d];
      const L=rim[i],R=rim[(i+1)%ring.length];
      const lip=u=>[L[0]+u*(R[0]-L[0]),L[1]+u*(R[1]-L[1])];
      function edgeBand(t,w,z0,z1,n){
        const mid=(t+w)*.5,q=lip(mid),h=cap(...q);
        if(n<7&&Math.abs(h-(z0+z1)*.5)>.007){
          edgeBand(t,mid,z0,h,n+1);edgeBand(mid,w,h,z1,n+1);return;
        }
        const p0=lip(t),p1=lip(w),d=.015;
        const v=(xy,z,b)=>[xy[0]+y*b,xy[1]-x*b,z];
        const u0=v(p0,z0,d),u1=v(p1,z1,d),b0=v(p0,z0-p.fascia,d),b1=v(p1,z1-p.fascia,d);
        quad(out,b0,b1,u1,u0,trim);
        if(rim!==ring)quad(out,[...at(w*l),z1-p.fascia],[...at(t*l),z0-p.fascia],b0,b1,slate);
        if(p.gutter&&Math.abs(z1-z0)<.08*(w-t)*l){
          const j=d+p.gutter;
          const v0=v(p0,z0-.055,j),v1=v(p1,z1-.055,j);
          quad(out,u0,u1,v1,v0,steel);quad(out,b0,b1,v1,v0,slate);
        }
      }
      if(p.fascia)edgeBand(0,1,cap(...L),cap(...R),0);
      const count=p.bays[edge];
      if(!design||!depth||!count||l/count<1.16||l/count>8||out.windows>=16000)continue;
      const [bottom,width,height]=design;
      const step=l/count,half=step*width/256,h=p.storey*height/128;
      const shop=(p.shopBays?.[edge]??-1)>=0?p.shopHeight:0;
      const groundAt=u=>p.base+slope(p.floorGrade,...at(u));
      for(let j=0;j<count;j++){
        const centre=(j+.5)*step,lo=centre-half,hi=centre+half;
        if(Math.abs(groundAt(lo)-groundAt(hi))>.58)continue;
        const top=Math.min(cap(...at(lo))-groundAt(lo),cap(...at(hi))-groundAt(hi))-.175;
        // Thin relief over the matching painted opening. Complete openings only.
        const pt=(u,v,d)=>[...at(u,d),groundAt(u)+v];
        const bar=(left,right,floor,ceil,gauge,tone)=>{
          const A=pt(left,floor,gauge),B=pt(right,floor,gauge),
             C=pt(right,ceil,gauge),D=pt(left,ceil,gauge);
          quad(out,A,B,C,D,tone);
          if(gauge>.025){
            quad(out,pt(left,ceil,.001),D,C,pt(right,ceil,.001),tone);
            quad(out,A,D,pt(left,ceil,.001),pt(left,floor,.001),stone);
            quad(out,B,pt(right,floor,.001),pt(right,ceil,.001),C,stone);
            quad(out,A,pt(left,floor,.001),pt(right,floor,.001),B,stone);
          }
        };
        for(let z=p.sill+bottom*p.storey/128;z+h<top;z+=p.storey){
          if(z<shop+.056)continue;
          if(out.windows++>=16000)return;
          const b=z+h;
          bar(lo-.077,hi+.077,z-.081,z+.012,depth,sill);
          bar(lo-.048,hi+.048,b-.012,b+.07,depth*.7,trim);
          bar(lo-.041,lo+.023,z+.012,b-.012,depth*.45,trim);
          bar(hi-.023,hi+.041,z+.012,b-.012,depth*.45,trim);
          bar(centre-.017,centre+.017,z,b,.014,trim);
          if(style!=='portland_stone')bar(lo,hi,z+h*.5-.015,z+h*.5+.015,.012,trim);
        }
      }
    }
  }
}
