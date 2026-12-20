// The public Atlas cell assembler subtracts the lowest base of each group.
// Avon house heights are absolute ODN. Assemble by datum, add it back once,
// then coalesce batches by finish. Distant massing accepts ODN directly.
import {joinery, detailing} from './joinery.js?v=avon-estuary21';
const colours={london_stock:0,red_brick:5,stucco:2,portland_stone:4,modern_clad:11,metal_clad:7,glazing:7,glass:7,ragstone:8,timber:9,concrete:6};
// A roof-plane intersection can produce coincident vertices at a shared ridge.
// Discard only triangles without projected area after the final Float32 cast.
function nonemptyRoof(part){
  if(!part.style.startsWith('roof:'))return part;
  const p=part.position,entries=['position','normal','color','uv'].filter(k=>part[k]);
  let count=0;
  for(let i=0;i<p.length;i+=9){
    if((p[i+3]-p[i])*(p[i+7]-p[i+1])===(p[i+4]-p[i+1])*(p[i+6]-p[i]))continue;
    if(count!==i)for(const key of entries){
      const stride=key==='uv'?6:9;
      part[key].copyWithin(count/9*stride,i/9*stride,i/9*stride+stride);
    }
    count+=9;
  }
  if(count===p.length)return part;
  if(!count)return null;
  for(const key of entries)part[key]=part[key].slice(0,count/9*(key==='uv'?6:9));
  return part;
}
function combine(list){
  if(list.length===1)return list[0];
  const {style,type,replacement}=list[0],out={style,type,replacement};
  for(const attr of ['position','normal','uv','color']){
    if(!list[0][attr])continue;
    const n=list.reduce((q,item)=>q+item[attr].length,0);
    const target=out[attr]=new (list[0][attr].constructor)(n);
    let k=0;
    for(const item of list){ target.set(item[attr],k);k+=item[attr].length; }
  }
  if(list[0].index)throw Error('Unexpected indexed finish');
  return out;
}
export function apronMesh(quads) {
  const position=new Float32Array(12*quads.length),color=new Uint8Array(12*quads.length),index=new Uint32Array(6*quads.length);
  let k=0;
  for(const [x,y,a,b,c,d]of quads){
    const n=4*k;
    position.set([x,y,a/1000,x+1,y,b/1000,x+1,y+1,c/1000,x,y+1,d/1000],k*12);
    index.set([n,n+1,n+2,n,n+2,n+3],k*6);
    for(let j=0;j<4;j++)color.set([116,139,78],k*12+j*3);
    k++;
  }
  return {type:'mass',position,color,index,apron:true};
}
function inReach(ring,local,range){
  if(!local)return true;
  let l=Infinity,r=-Infinity,s=Infinity,n=-Infinity;
  for(const [x,y]of ring){l=Math.min(l,x);r=Math.max(r,x);s=Math.min(s,y);n=Math.max(n,y)}
  return l<=local[0]+range && r>=local[0]-range && s<=local[1]+range && n>=local[1]-range;
}
export function houses(scene,job,{assemble,commands,massing},apron=null) {
  const root=scene(commands);
  if(root.id!==job.id||root.children.length!==job.groups||root.pose[0]!==1000*job.x-3500||
     root.pose[1]!==1000*job.y-3500||root.pose[2]!==0)throw Error('Cell pose mismatch');
  const claims=new Map(job.hide),counter={},supports=new Map((job.supports||[]).map(([n,z])=>[n,z]));
  let profiles=0,precise=0;
  const parts=[],pool=new Map(),groups=new Set();
  for(const group of root.children){
    if(groups.has(group.id))throw Error('Duplicate group');
    groups.add(group.id);
    const replacement=claims.get(group.id);
    if(replacement)counter[replacement]=(counter[replacement]||0)+1;
    if(!pool.has(replacement))pool.set(replacement,{levels:new Map(),blocks:[],ornament:detailing()});
    const {levels,blocks,ornament}=pool.get(replacement);
    for(const child of group.children){
      const [rings,opt]=child.params,style=(opt.finish||'').split(':')[1];
      const detail=job.detail&&inReach(rings[0],job.localFocus,job.reach);
      if(detail){
        if(!levels.has(opt.base))levels.set(opt.base,[]);
        // A zero roof grade selects ground-relative UVs on sloping sites.
        const lifted=opt.floorGrade&&!opt.roofGrade ?
          {...child,params:[rings,{...opt,roofGrade:[0,0,0,0]}]} : child;
        levels.get(opt.base).push({...group,children:[lifted]});
        precise++;
      } else blocks.push([opt.base,opt.top,colours[style]??8,...rings.map(r=>r.flat())]);
      if(supports.has(profiles)||detail&&job.trim&&inReach(rings[0],job.localFocus,job.trim))
        joinery(rings,opt,ornament,detail&&job.trim&&inReach(rings[0],job.localFocus,job.trim),supports.get(profiles));
      profiles++;
    }
  }
  if(profiles!==job.profiles||Object.values(counter).reduce((t,n)=>t+n,0)!==claims.size)
    throw Error('Cell profile or replacement mismatch');
  let windows=0;
  for(const [replacement,{blocks,levels,ornament}]of pool){
    if(blocks.length){
      const mesh=massing(({mass})=>mass(null,...blocks)).ordinary;
      const {attributes:a,index}=mesh.geometry;
      parts.push({replacement,type:'mass',position:a.position.array,color:a.color.array,index:index.array});
      mesh.geometry.dispose();mesh.material.dispose();
    }
    const merged=new Map();
    for(const [datum,children]of levels){
      const one=assemble(()=>({...root,children}),{id:job.id,detail:true,hide:[],groups:children.length,profiles:children.length});
      for(const part of one.parts){
        const xyz=part.position;
        for(let i=2;i<xyz.length;i+=3)xyz[i]+=datum;
        if(!merged.has(part.style))merged.set(part.style,[]);
        part.replacement=replacement;
        merged.get(part.style).push(part);
      }
    }
    for(const collection of merged.values()){
      const part=nonemptyRoof(combine(collection));
      if(part)parts.push(part);
    }
    if(ornament.position.length){
      windows+=ornament.windows;
      parts.push({type:'mass',replacement,position:new Float32Array(ornament.position),
        color:new Uint8Array(ornament.color),index:new Uint32Array(ornament.index),trim:true});
    }
  }
  if(apron)parts.push(apronMesh(apron));
  return {parts,offset:root.pose.slice(0,3),profiles,counter,precise,windows};
}
