// Optional Cam Brook interpretations at the finest mesh. Source linework stays in place.
import {cutaway,lane} from './brook-cut.js?v=avon-soils-v21';
export const camFits={"rail":{"id":"osm_w1082556578","tile":"b_-8_-9","p":[-27.385,391.16],"banks":[[-33.36,389.54],[-21.41,392.78]],"steps":[[-1.4,0.0,69.16,0.0],[0.0,0.4,69.19,0.6],[1.5,0.8,69.32,1.0],[3.4375,0.9,69.54,1.0],[5.3125,0.9,69.575,1.0],[7.1875,0.9,69.88,1.0],[9.0625,0.9,69.72,1.0],[10.0,0.9,69.72,1.0],[11.2,0.55,69.44,1.0],[12.8,0.12,68.99,0.7],[13.6,0.0,68.84,0.0]],"width":2.6,"foot":false,"depth":0.28,"also":[],"path":"bridge_osm_w1082556578_0","ea":"eachannel_ea_370547_0","realmSha":"a0cf5631b1e8db3ea050c4fc1f916d229e98ab4efb20b1f1545e118a9422fb96","terrainSha":"052a7d0539fb658bad2070a75185d6fc145e22a610095ff032026c10c3dcc2ab"},"steps":{"id":"osm_w111761202","tile":"b_-8_-9","p":[-284.01,333.38],"banks":[[-282.73,336.26],[-285.29,330.5]],"steps":[[-3.5,0.28,68.39,0.0],[-2.4,0.7,68.39,0.4],[-1.3,1.08,68.39,1.0],[0.0,1.3,68.39,1.0],[10.0,2.48,68.39,1.0],[10.55,2.55,68.27,1.0],[11.55,2.46,67.3,1.0],[12.2,2.35,66.86,0.75],[12.75,2.32,66.82,0.0]],"width":1.04,"foot":true,"depth":0.13,"also":["osm_w111761204"],"path":"bridge_osm_w111761202_0","ea":"eachannel_ea_370547_0","realmSha":"a0cf5631b1e8db3ea050c4fc1f916d229e98ab4efb20b1f1545e118a9422fb96","terrainSha":"052a7d0539fb658bad2070a75185d6fc145e22a610095ff032026c10c3dcc2ab"},"wood":{"id":"osm_w40391248","tile":"b_-3_-7","p":[-275.85,155.72],"banks":[[-276.71,162.29],[-274.99,149.15]],"steps":[[-4.0,0.34,44.45,0.0],[-3.0,0.9,44.56,0.75],[-1.8,1.62,44.68,1.0],[-0.15,1.565,44.745,1.0],[1.55,1.395,44.705,1.0],[3.25,1.225,44.47,1.0],[4.95,1.055,44.36,1.0],[5.8,0.97,44.36,1.0],[7.8,0.62,44.34,1.0],[10.5,0.18,44.42,0.8],[12.1,0.07,44.56,0.5],[13.252094,0.0,44.63,0.0]],"width":2.2,"foot":true,"depth":0.12,"also":[],"path":"bridge_osm_w40391248_0","ea":"eachannel_ea_370529_0","realmSha":"a413c7ad282172fc8f8307af8037dcade698ba4c4032346434348288f12a63e4","terrainSha":"ea458465fb3d7ad6a751f093af805066fb4067adfe8b477136856da615a1b805"}};
const wood={"join":{"id":"osm_w40391248","tile":"b_-3_-7","label":"Wooden footway","brook":"Cam Brook","refs":["river_os_dcbf94d7514a45288991bd0b9eaaf2ad_0","river_os_7e827038e91b4b2699bf1b225d0e4953_0","eachannel_ea_370529_0","centreline_or_8dd253c9ac8449558150716db1d7eb6e_0","brook_osm_w222513655_0","bridge_osm_w40391248_0"],"ring":[[-6776.97,-10336.55],[-6773.47,-10335.85],[-6773.17,-10341.25],[-6777.07,-10343.45]],"area":22.9,"gap":3.8597,"xy":[-6776.426199999987,-10339.877899999992]},"rotation":[0.1297908072,-0.9915413992],"ring":[[-1.18393363,-0.10724343],[-1.42374479,3.45400503],[3.96951601,3.0505971],[5.64472294,-1.10195414]],"knots":[[44.182,44.018,43.912,43.809,43.758,44.206,44.307],[44.215,44.081,43.982,43.922,43.785,43.967,44.352],[44.236,44.143,44.057,44.014,43.869,43.808,44.276],[44.235,44.195,44.124,44.087,44.002,43.855,43.973],[44.13,44.227,44.179,44.15,44.137,43.963,43.853]]};
export const camFitTiles=new Set(Object.values(camFits).map(q=>q.tile));
export const woodWater=wood.join;
const mix=(a,b,v)=>a+(b-a)*v;
const bound=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=bound(x);return x*x*(3-2*x)};
function coordinates(x,y){
  const [dx,dy]=wood.rotation,[x0,y0]=camFits.wood.banks[0];
  const s=(x-x0)*dx+(y-y0)*dy,t=(y-y0)*dx-(x-x0)*dy;
  const [a,b,c,d]=wood.ring;
  let v=(t+.5)/3.8,u=.5;
  for(let k=0;k<6;k++){
    const l=mix(a[0],b[0],v);
    u=(s-l)/(mix(d[0],c[0],v)-l);
    const base=mix(a[1],d[1],u);
    v=(t-base)/(mix(b[1],c[1],u)-base);
  }
  return [s,t,u,v];
}
// A small 2016-derived surface between the two original OS end edges.
// Feather the boundary onto the actual near mesh. Never invent a depth.
export function woodHeight(x,y){
  const [s,t,u,v]=coordinates(x,y);
  const outside={r:10,z:0,weight:0};
  if(s< -5||s>9||t< -5||t>8||!Number.isFinite(u+v))return outside;
  const r=Math.max(0,-u*6,(u-1)*6,-v*3.8,(v-1)*3.8);
  const weight=smooth((u+.14)/.23)*smooth((1.10-u)/.18)*smooth((v+.26)/.32)*smooth((1.26-v)/.32);
  if(!weight)return {r,weight:0,z:0};
  const a=bound(u)*6,b=bound(v)*4,i=Math.min(5,Math.floor(a)),j=Math.min(3,Math.floor(b));
  const at=n=>mix(wood.knots[n][i],wood.knots[n][i+1],a-i);
  return {r,weight,z:mix(at(j),at(j+1),b-j)};
}
function available(q,d,job){
  return q.realmSha===job.sha&&q.terrainSha===job.terrainSha&&d.sources[q.id]&&
    q.also.every(id=>d.sources[id]&&d.paths.some(([name])=>name==='bridge_'+id+'_0'))&&
    !d.decks.some(([id])=>id===q.id||q.also.includes(id))&&
    [q.path,q.ea].every(ref=>d.paths.some(([key])=>key===ref));
}
function edgeAt(shape,p,q){
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  return shape.some((a,i)=>{
    const b=shape[(i+1)%shape.length];
    return same(a,p)&&same(b,q)||same(a,q)&&same(b,p);
  });
}
function matchingBanks(d){
  const [a,b,...refs]=wood.join.refs,[p,q,r,s]=wood.join.ring;
  return refs.every(key=>d.paths.some(([id])=>key===id))&&
    d.shapes.some(([key,outline])=>key===a&&edgeAt(outline,p,s))&&
    d.shapes.some(([key,outline])=>key===b&&edgeAt(outline,q,r));
}
export function installCamSpans(result,job){
  const d=result.drape,key=job.key.slice(5);
  if(!job.camFits||d.camSpans||job.spacing!==2||d.spacing!==2||job.key!=='land:'+key||!camFitTiles.has(key))return false;
  const spec=Object.values(camFits).filter(q=>q.tile===key&&available(q,d,job));
  if(!spec.length)return false;
  const small=key===wood.join.tile;
  if(small&&!matchingBanks(d))return false;
  const patch=small?cutaway(result.parts[0],d.runs,camFits.wood,woodHeight):null;
  const source=patch?.mesh||result.parts[0],context=patch?{...d,runs:patch.runs}:d;
  // Do all geometry work before changing the tile. Missing records retain the original plan.
  const decks=spec.map(q=>{
    const {deck}=lane(q,source,context);
    deck[3]=q.also;deck[5]=q.depth;
    if(!deck[1].every(Number.isFinite)||!deck[2].length)throw Error('Unusable Cam span');
    return deck;
  });
  if(patch){
    result.parts[0]=source;
    d.runs=patch.runs;
    d.minimum=Math.min(d.minimum,43);
    d.maximum=Math.max(d.maximum,45);
    d.camWood=true;
  }
  d.decks=[...d.decks,...decks];
  d.camSpans=decks.map(row=>row[0]);
  return true;
}
