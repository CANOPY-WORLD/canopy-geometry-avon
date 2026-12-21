// A comparison of dated EA terrain fits at one former railway crossing.
// The plan and stream stay in their source coordinates. Optional span estimates are fitted separately.
import {cutaway} from './brook-cut.js?v=avon-soils-v21';
const fit={"tile":"b_-8_-9","id":"osm_w1082556578","river":"os_343489e883c3411388d6e8122d664f03","axis":"eachannel_ea_370547_0","p":[-28.577952,390.836555],"origin":[-33.36,389.54],"rotation":[0.9651541584,0.2616819643],"realmSha":"a0cf5631b1e8db3ea050c4fc1f916d229e98ab4efb20b1f1545e118a9422fb96","terrainSha":"052a7d0539fb658bad2070a75185d6fc145e22a610095ff032026c10c3dcc2ab","sections":[[-5.1496,4.6408,[63.497,63.541,63.585,63.435,63.372],[63.807,64.201,64.028,63.755,63.725]],[-4.1484,5.5962,[63.745,63.614,63.636,63.509,63.477],[64.145,64.174,63.813,63.826,63.947]],[-3.1472,6.0502,[64.24,63.784,63.696,63.615,63.586],[64.639,64.036,63.748,64.155,63.995]],[-2.146,6.5043,[64.698,64.118,63.85,63.785,63.668],[65.04,64.13,64.115,64.482,63.926]],[-1.1448,6.9583,[65.069,64.404,64.261,64.125,63.929],[65.379,64.457,64.68,64.47,63.941]],[-0.1576,7.4124,[65.137,64.75,64.636,64.419,64.05],[65.652,65.035,64.882,64.431,64.023]],[0.349,7.8664,[65.365,65.094,64.87,64.175,64.325],[66.057,65.396,64.881,64.388,64.321]],[0.8538,8.0637,[65.697,65.371,64.642,64.02,65.029],[66.331,65.611,64.896,64.428,64.88]],[1.3585,8.2455,[65.781,64.966,64.191,64.503,65.641],[66.511,65.784,64.883,64.798,65.465]],[1.8633,8.4272,[65.401,64.495,64.243,65.208,66.04],[66.382,65.589,64.787,65.133,65.758]],[2.368,8.609,[64.914,64.239,64.817,65.624,66.205],[65.999,65.138,64.894,65.502,65.991]],[2.8728,8.7908,[64.448,64.444,65.154,65.714,66.294],[65.499,64.892,65.247,65.774,66.241]],[3.3769,8.9726,[64.2,64.557,65.166,65.75,66.31],[65.025,65.062,65.6,66.03,66.496]],[3.1531,9.1543,[64.116,64.261,64.976,65.589,66.22],[65.037,65.125,65.751,66.234,66.736]],[2.8266,8.8812,[64.464,63.904,64.646,65.25,65.898],[65.439,64.748,65.547,66.092,66.676]],[2.5001,8.5509,[64.777,63.693,64.283,64.918,65.554],[65.866,64.5,65.166,65.726,66.319]],[2.1737,8.2207,[65.249,63.574,63.926,64.568,65.201],[66.281,64.382,64.749,65.376,65.953]],[1.8472,7.8904,[65.689,63.745,63.582,64.228,64.869],[66.688,64.453,64.346,65.022,65.572]],[1.5207,7.5642,[65.89,63.923,63.395,63.86,64.699],[67.033,64.695,64.056,64.642,65.224]],[1.4766,7.8288,[65.512,63.832,63.297,63.879,64.975],[66.87,64.453,63.864,64.51,65.286]],[1.4496,8.1363,[65.452,63.806,63.274,63.718,65.178],[66.255,64.229,63.649,64.66,65.68]],[1.4225,8.4437,[65.577,63.797,63.247,63.368,64.831],[65.578,64.066,63.517,64.613,65.916]],[1.3955,8.7511,[65.471,63.785,63.141,63.211,64.303],[65.458,64.041,63.466,64.228,65.669]],[1.3685,9.0586,[65.387,64.037,63.125,63.186,64.284],[65.407,64.113,63.407,63.827,65.25]],[1.4337,9.366,[65.746,64.389,63.179,63.274,64.356],[65.469,64.255,63.485,63.52,64.769]],[1.7677,9.6735,[65.508,64.41,63.175,63.471,64.423],[65.359,64.329,63.479,63.451,64.516]],[2.1018,9.9809,[65.341,64.368,63.18,63.514,64.449],[65.297,64.385,63.45,63.464,64.262]],[2.4358,10.2884,[65.238,64.268,63.205,63.684,64.37],[65.251,64.282,63.418,63.465,64.08]],[2.7699,10.5958,[65.083,63.689,63.287,63.699,64.135],[65.181,64.034,63.444,63.451,63.858]],[3.1299,10.9033,[64.534,63.342,63.446,63.806,63.991],[64.836,63.644,63.486,63.447,63.746]],[3.5314,11.2446,[64.038,63.282,63.583,63.813,63.827],[64.375,63.514,63.522,63.45,63.793]]]};
export const camTile=fit.tile;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const mix=(u,v,w)=>u+w*(v-u);
const validYear=y=>y===2005||y===2016;
function position(s,t){
  const [dx,dy]=fit.rotation;
  return [fit.origin[0]+dx*s-dy*t,fit.origin[1]+dy*s+dx*t];
}
function sample(year,x,y){
  const [dx,dy]=fit.rotation,a=x-fit.origin[0],b=y-fit.origin[1];
  const s=dx*a+dy*b,t=dx*b-dy*a;
  const row=Math.min(30,Math.max(0,t+15)),i=Math.min(29,Math.floor(row)),w=row-i;
  const r=fit.sections[i],u=fit.sections[i+1];
  const west=mix(r[0],u[0],w),east=mix(r[1],u[1],w);
  const interior=Math.min(s-west,east-s),edge=15-Math.abs(t);
  const weight=smooth(interior/1.0)*smooth(edge/3);
  // The extra margin around the fit makes the transition continuous across triangle edges.
  const distance=Math.max(0,-interior,-edge);
  if(!weight)return {r:distance,weight:0,z:0};
  const k=year===2005?2:3;
  const along=4*(s-west)/(east-west),j=Math.min(3,Math.floor(along));
  const height=v=>mix(v[k][j],v[k][j+1],along-j);
  return {r:distance,weight,z:mix(height(r),height(u),w)};
}
export function camWeight(x,y){return sample(2016,x,y).weight}
export function fitCamHistory(result,job){
  const d=result.drape,year=job.camYear;
  if(!validYear(year)||job.spacing!==2||d.spacing!==2||job.key!=='land:'+camTile||
     d.camYear||fit.terrainSha!==job.terrainSha||fit.realmSha!==job.sha||
     !d.sources[fit.id]||!d.sources[fit.river]||
     !d.paths.some(([name])=>name===fit.axis)||!d.paths.some(([name])=>name==='bridge_'+fit.id+'_0'))return false;
  const value=(x,y)=>sample(year,x,y);
  const {mesh,runs}=cutaway(result.parts[0],d.runs,fit,value);
  // Base array for camera targeting and tint only. Selection reads the actual rendered triangles.
  const z=d.z.slice(),[px,py]=fit.p;
  const ix=Math.round((px+500)/2),iy=Math.round((py+500)/2);
  let changed=0;
  for(let j=iy-14;j<=iy+14;j++)for(let i=ix-14;i<=ix+14;i++){
    const {weight,z:h}=value(i*2-500,j*2-500);
    if(!weight)continue;
    const n=j*501+i,level=Math.round(mix(z[n],20*h,weight));
    if(!Number.isFinite(level)||level<1100||level>1500)throw Error('Camerton section is outside its source range');
    changed+=Number(level!==z[n]);z[n]=level;
  }
  if(!changed)throw Error('No Camerton ground in the active cell');
  const side=k=>fit.sections.map((g,i)=>{
    const [x,y]=position(g[k],i-15);
    return [d.e+500+x,d.n+500+y];
  });
  const outline=[...side(0),...side(1).reverse()];
  result.parts[0]=mesh;
  Object.assign(d,{runs,z,camYear:year,camOutline:outline,minimum:Math.min(d.minimum,61),maximum:Math.max(d.maximum,73)});
  return true;
}
