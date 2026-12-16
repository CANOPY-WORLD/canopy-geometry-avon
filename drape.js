import {setup,clear,update} from './focus.js?v=5e734a3b6f5b';
import {approachMasks,cutApproach} from './passages.js?v=5e734a3b6f5b';
// The terrain and mapped water share a single surface. Draw from verified vectors
// at the current scale, so there is no second mesh to float above a valley.
const categories={
  field:['Field','#d3ce97'],grass:['Grass','#a6bf89'],pasture:['Pasture','#b4c68e'],bush:['Scrub','#92ab74'],orchard:['Orchard','#a2b17b'],neighbourhood:['Residential land','#d6d1bd'],industrial:['Industrial','#c5c1b9'],retail:['Retail','#d3c7bb'],yard:['Yard','#cfc2ab'],campus:['Campus','#cfcab5'],park:['Park','#96b983'],allotment:['Allotment','#b3ba85'],sports:['Sports','#8eb47c'],garden:['Garden','#b4bd91'],sand:['Sand','#e1d4ad'],rock:['Rock','#b6aba1'],wetland:['Wetland','#92b6a0'],quarry:['Quarry','#c7b69f'],burial:['Burial ground','#b0bd9a'],court:['Sports or play surface','#a2ad86'],parking:['Parking','#b3ada4'],paving:['Paved area','#c5baab'],runway:['Runway','#98938a'],platform:['Platform','#bbafa2'],trail:['Trail','#baaa8d'],walk:['Pedestrian route','#c4b8a7'],cycle:['Cycleway','#a29f8a'],steps:['Steps','#a59580'],sidestreet:['Other road','#b3aa9c'],access:['Access road','#b3aaa0'],road:['Road','#918e89'],artery:['Main road','#827f7a'],motorway:['Motorway','#797775'],railbed:['Rail track bed','#817c76'],rail:['Railway','#514c4a'],
  trace:['Estimated brook centre','#803365'],
  eachannel:['EA open channel','#003566'],eaculvert:['EA culvert','#7749a1'],
  eabarrier:['EA control structure','#ac480b'],eagate:['EA control gate','#bd5b24'],
  eafish:['EA fish pass','#26654e'],eaoutlet:['EA outfall structure','#8c4f25'],
  facility:['Defra works position','#6a4c9f'],outfall:['Defra discharge point','#aa3352'],
  route:['OS flow link · surface unconfirmed','#365e79'],
  wood:['Woodland','#78a482'],river:['River','#1c81aa'],pond:['Open water','#368db0'],
  canal:['Canal','#3688a8'],tidal:['Tidal water','#33829f'],stream:['Mapped water line','#238abc'],
  brook:['Watercourse','#2688b0'],drain:['Ditch or drain','#558da3'],centreline:['OS flow link','#103e66'],connector:['OSM connection · snapped','#733d87'],
  culvert:['Covered reach','#86538b'],weir:['Weir or barrier','#f5af3e'],lock:['Lock or gate','#d9902a'],
  bridge:['Crossing','#bc8659'],well:['Spring or well','#156b9b'],waterworks:['Water infrastructure','#a46836'],
  pump:['Pump','#ac5139'],wastewater:['Wastewater works','#9f5039'],treatment:['Treatment basin','#926542']
};
const family={
  field:'parcels',grass:'parcels',pasture:'parcels',bush:'parcels',orchard:'parcels',neighbourhood:'parcels',industrial:'parcels',retail:'parcels',yard:'parcels',campus:'parcels',park:'parcels',allotment:'parcels',sports:'parcels',garden:'parcels',sand:'parcels',rock:'parcels',wetland:'parcels',quarry:'parcels',burial:'parcels',court:'parcels',parking:'streets',paving:'paths',runway:'streets',platform:'tracks',trail:'paths',walk:'paths',cycle:'paths',steps:'paths',sidestreet:'streets',access:'streets',road:'streets',artery:'streets',motorway:'streets',railbed:'tracks',rail:'tracks',
  trace:'trace',eachannel:'eachannel',eaculvert:'eaculvert',eabarrier:'eacontrol',eagate:'eacontrol',eafish:'eacontrol',eaoutlet:'eaoutlet',facility:'facility',outfall:'outfall',route:'route',wood:'wood',stream:'streams',brook:'streams',drain:'streams',centreline:'axis',connector:'axis',culvert:'culvert',
  river:'rivers',canal:'rivers',tidal:'rivers',pond:'ponds',bridge:'bridge',weir:'gates',lock:'gates',
  well:'supply',waterworks:'supply',pump:'pump',wastewater:'sewage',treatment:'sewage'};
const levels=[[-8,169,203,192],[8,186,210,183],[27,198,214,174],[56,212,218,175],[90,222,219,176],[130,226,211,171],[175,224,201,165],[240,226,210,194],[330,239,230,215]];
const tones=Array.from({length:721},(_,i)=>{
  const h=i/2-15;
  let n=1;while(n<levels.length-1&&h>levels[n][0])n++;
  const a=levels[n-1],b=levels[n],t=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0])));
  return [1,2,3].map(k=>a[k]+t*(b[k]-a[k]));
});
const kind=id=>id.slice(0,id.indexOf('_'));
const ref=id=>id.slice(id.indexOf('_')+1,id.lastIndexOf('_'));
const enabled=k=>document.querySelector('#layers [value="'+family[k]+'"]')?.checked!==false;
export function revealSourceLayer(kind){
  const box=document.querySelector('#layers [value="'+family[kind]+'"]');
  if(box&&!box.checked){
    box.checked=true;
    box.dispatchEvent(new Event('change',{bubbles:true}));
  }
}
const names={};
function visible(k){return names[k]??true}
let pondChecks={};
export function updateLayers(hydro){
  if(hydro?.pondChecks)pondChecks=hydro.pondChecks;
  for(const k in categories)names[k]=enabled(k);
}
function pixels(d){
  const cn=document.createElement('canvas');
  cn.width=cn.height=501;
  const ctx=cn.getContext('2d'),im=ctx.createImageData(501,501),p=im.data;
  const z=d.z;
  const light=atob(d.edgeLight);
  if(light.length!==2004)throw Error('Invalid terrain border shading');
  for(let y=0,i=0;y<=500;y++) for(let x=0;x<=500;x++,i+=4){
    const k=(500-y)*501+x,h=z[k],a=tones[Math.min(720,Math.max(0,Math.round(h/10)+30))];
    const dx=(z[k+(x<500?1:0)]-z[k-(x?1:0)])/(x>0&&x<500?80:40);
    const dy=(z[k+(y?501:0)]-z[k-(y<500?501:0)])/(y>0&&y<500?80:40);
    // Adjacent tiles use the same centred derivative, even when loaded independently.
    const border=y===500?x:y===0?501+x:x===0?1002+500-y:x===500?1503+500-y:-1;
    const shade=border<0?Math.max(.55,Math.min(1.24,1+.52*(dx-dy)/Math.sqrt(.22+dx*dx+dy*dy))):light.charCodeAt(border)/200;
    p[i]=a[0]*shade;p[i+1]=a[1]*shade;p[i+2]=a[2]*shade;p[i+3]=255;
  }
  ctx.putImageData(im,0,0);
  return cn;
}
function render(canvas,d,window){
  const g=canvas.getContext('2d',{alpha:false}),size=canvas.width;
  g.setTransform(1,0,0,1,0,0);
  const ramp=pixels(d);
  const s=window?.density||size/1000;
  const left=window?.west??d.e,top=window?.north??(d.n+1000);
  g.drawImage(ramp,.5,.5,500,500,(d.e-left)*s,(top-d.n-1000)*s,1000*s,1000*s);
  ramp.width=ramp.height=0;

  const above=new Set([...d.decks.flatMap(([id,, ,other])=>[id,...other]),...(d.lifted||[])]);
  const lifted=approachMasks(d);
  g.setTransform(s,0,0,-s,-left*s,top*s);
  g.lineCap='round';g.lineJoin='round';
  function trace(ring,close){
    for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i];if(i)g.lineTo(x,y);else g.moveTo(x,y);
    }
    if(close)g.closePath();
  }
  function drawShape([id,ring,holes,col]){
    const k=kind(id);
    const key=ref(id),layer=family[k];
    if(!visible(k)||above.has(key)||key.startsWith('way_')&&above.has('osm_'+key.slice(4)))return;
    const mask=lifted.get(key);
    if(mask)cutApproach(g,d,mask);
    g.beginPath();trace(ring,true);for(const hole of holes)trace(hole,true);
    g.fillStyle=col;
    if(k==='pond'&&Object.hasOwn(pondChecks,ref(id))){
      // World-anchored strokes continue across a kilometre boundary.
      // Keep relief visible where the mapped footprint and DTM disagree.
      g.save();g.clip('evenodd');g.fillStyle='#4a92a6';g.globalAlpha=.35;
      g.fillRect(d.e,d.n,1000,1000);
      g.globalAlpha=.75;g.strokeStyle='#25637a';g.lineWidth=1.45;
      g.beginPath();
      for(let q=Math.floor((d.e+d.n)/12)*12;q<=d.e+d.n+2012;q+=12){
        g.moveTo(d.e-1,q-d.e+1);g.lineTo(d.e+1001,q-d.e-1001);
      }
      g.stroke();g.restore();
    }else if(layer==='parcels'){
      g.globalAlpha=.68;g.fill('evenodd');g.globalAlpha=1;
    }else if(layer==='streets'||layer==='paths'||layer==='tracks'){
      g.globalAlpha=layer==='paths'?.86:.93;g.fill('evenodd');g.globalAlpha=1;
    }else if(k==='wood'){
      g.globalAlpha=.55;g.fill('evenodd');g.globalAlpha=1;
    }else if(['wastewater','waterworks','pump'].includes(k)) {
      g.globalAlpha=.48;g.fill('evenodd');g.globalAlpha=1;
      g.strokeStyle=col;g.lineWidth=Math.max(1.2,1.25/s);g.stroke();
    }else g.fill('evenodd');
    if(mask)g.restore();
  }
  const travel=[],other=[];
  for(const entry of d.shapes){
    const k=kind(entry[0]),layer=family[k];
    if(layer==='parcels')drawShape(entry);
    else if(layer==='streets'||layer==='paths'||layer==='tracks')travel.push(entry);
    else if(k!=='bridge')other.push(entry);
  }
  for(const entry of other)if(kind(entry[0])==='wood')drawShape(entry);
  // Clip polygons can end precisely on a tile edge. Stroke only genuine sides.
  if(visible('road')&&visible('walk')&&s>=1.02){
    g.strokeStyle='#d4c6b2';g.lineWidth=2.75;
    for(const [id,ring,holes]of travel){
      const key=ref(id);
      if(!d.sources[key]?.[4]||above.has(key)||above.has('osm_'+key.slice(4)))continue;
      const hidden=lifted.get(key);if(hidden)cutApproach(g,d,hidden);
      g.beginPath();
      for(const loop of [ring,...holes])for(let i=0;i<loop.length;i++){
        const [x,y]=loop[i],[X,Y]=loop[(i+1)%loop.length];
        if((x===X&&(x===d.e||x===d.e+1000))||(y===Y&&(y===d.n||y===d.n+1000)))continue;
        g.moveTo(x,y);g.lineTo(X,Y);
      }
      g.stroke();if(hidden)g.restore();
    }
  }
  for(const entry of travel)drawShape(entry);
  for(const entry of other)if(kind(entry[0])!=='wood')drawShape(entry);
  function line([id,points]){
    const k=kind(id);
    if(!visible(k)||above.has(ref(id)))return;
    const values=d.sources[ref(id)];
    if(!values||!categories[k])throw Error('Uncatalogued layer '+id);
    const w=values[2];
    g.beginPath();trace(points,false);
    g.strokeStyle=categories[k][1];
    g.lineWidth=Math.max(k==='centreline' ? .8 : w||1.7,(k==='centreline'?1.25:1.45)/s);
    if(k==='trace'){g.lineWidth=Math.max(1.15,1.9/s);g.setLineDash([Math.max(8,6/s),Math.max(2,2.5/s)])}
    if(k==='culvert')g.setLineDash([5,4]);
    if(k==='eaculvert'){g.lineWidth=Math.max(2.5,2/s);g.setLineDash([Math.max(5,5/s),Math.max(3,3/s)])}
    if(k==='eachannel'){g.lineWidth=Math.max(.85,1.35/s);g.setLineDash([Math.max(7,5/s),Math.max(3,2/s)])}
    if(k==='eabarrier')g.lineWidth=Math.max(2.8,2.2/s);
    if(k==='route'){if(visible('centreline'))return;g.setLineDash([Math.max(3,4/s),Math.max(2,2.5/s)]);}
    if(k==='bridge'){
      g.strokeStyle='#7b6048';g.lineWidth+=1.2;g.stroke();g.lineWidth-=1.2;g.strokeStyle='#efd8ae';
    }
    if(k==='weir'||k==='lock')g.lineWidth=Math.max(2.6,2/s);
    g.stroke();g.setLineDash([]);
  }
  for(const entry of d.paths)if(!['bridge','centreline','connector','weir','lock'].includes(kind(entry[0])))line(entry);
  for(const entry of d.shapes)if(kind(entry[0])==='bridge')drawShape(entry);
  for(const k of ['bridge','centreline','connector','weir','lock'])for(const entry of d.paths)if(kind(entry[0])===k)line(entry);
  if(document.getElementById('borderLayer').checked){
    g.strokeStyle='rgba(27,91,72,.58)';g.lineWidth=1.05/s;
    for(const ln of d.borders){g.beginPath();trace(ln,false);g.stroke()}
  }
  if(document.getElementById('gridLayer').checked){
    g.strokeStyle='rgba(33,71,65,.43)';g.lineWidth=1.3/s;
    g.strokeRect(d.e,d.n,1000,1000);
  }
  for(const [id,x,y] of d.sites){
    const k=kind(id);if(!visible(k))continue;
    g.beginPath();
    if(k==='facility'||k==='outfall'){
      const r=Math.max(3.4,4.1/s);
      if(k==='facility')g.rect(x-r,y-r,2*r,2*r);
      else{g.moveTo(x,y+r*1.35);g.lineTo(x+r*1.35,y);g.lineTo(x,y-r*1.35);g.lineTo(x-r*1.35,y);g.closePath()}
    }else if(k==='eaoutlet'){
      const r=Math.max(3,3.5/s);
      g.moveTo(x,y+r);g.lineTo(x+r,y-r);g.lineTo(x-r,y-r);g.closePath();
    }else g.arc(x,y,Math.max(2.1,2.6/s),0,Math.PI*2);
    g.fillStyle=categories[k][1];g.fill();g.strokeStyle='#fffceb';g.lineWidth=.8/s;g.stroke();
  }
}
export function drapedMaterial(T,d){
  const el=document.createElement('canvas');
  el.width=el.height=d.spacing===2?2048:d.spacing===4?1024:d.spacing===10?512:256;
  render(el,d);
  const map=new T.CanvasTexture(el);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  // Common neutral normal preserves the field hillshade across LOD edges and
  // lets displaced roofs, trees and structures cast onto the same terrain.
  const m=new T.MeshLambertMaterial({map,color:0xeceff2,side:T.DoubleSide});
  m.userData.drape=d;
  if(d.spacing===2)setup(T,m);
  return m;
}
export function updateFocus(T,m,x,y,span){update(T,m,x,y,span,render)}
export function repaint(m){
  const focus=m?.userData?.focus;
  if(focus?.view){render(focus.close.value.image,m.userData.drape,focus.view);focus.close.value.needsUpdate=true}
  if(m?.userData?.drape){render(m.map.image,m.userData.drape);m.map.needsUpdate=true;}
}
export function freeDrape(m){
  if(m?.userData?.span){m.dispose();return}
  if(!m?.userData?.drape)return;
  clear(m);
  const image=m.map.image;m.map.dispose();image.width=image.height=0;
  delete m.userData.drape;m.dispose();
}
export function datum(d,x,y){
  const a=Math.min(499.999999,Math.max(0,(x-d.e)*.5)),b=Math.min(499.999999,Math.max(0,(y-d.n)*.5));
  const i=Math.floor(a),j=Math.floor(b),p=i+j*501,u=a-i,v=b-j,z=d.z;
  return .05*((z[p]*(1-u)+z[p+1]*u)*(1-v)+(z[p+501]*(1-u)+z[p+502]*u)*v);
}
function pointDistance(x,y,pts){
  let best=Infinity;
  for(let i=1;i<pts.length;i++){
    const [a,b]=pts[i-1],[u,v]=pts[i],dx=u-a,dy=v-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
    best=Math.min(best,Math.hypot(x-a-t*dx,y-b-t*dy));
  }
  return best;
}
function inside(x,y,p){
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[u,v]=p[j];
    if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)hit=!hit;
  }
  return hit;
}
export function identify(d,x,y,tolerance,span){
  const matches=new Set();
  for(const [id,a,b] of d.sites)if(visible(kind(id))&&Math.hypot(a-x,b-y)<=tolerance+(['facility','outfall'].includes(kind(id))?5:2.5))matches.add(id);
  for(const [id,pts] of d.paths)if(visible(kind(id))&&!(kind(id)==='route'&&visible('centreline'))&&pointDistance(x,y,pts)<=tolerance+d.sources[ref(id)][2]*.5)matches.add(id);
  for(const [id,ring,holes] of d.shapes)if(visible(kind(id))&&inside(x,y,ring)&&!holes.some(p=>inside(x,y,p)))matches.add(id);
  if(span&&visible('bridge')&&!Array.from(matches).some(id=>ref(id)===span))matches.add('bridge_'+span+'_pick');
  return [...matches].map(id=>{
    const k=kind(id),code=ref(id),[name,style,width,v]=d.sources[code];
    const [source,raw]=code.split('_');
    const title=(name?name+' · ':'')+categories[k][0];
    const provider=source==='fit'?'Inferred from OS mapped banks · '+code:source==='ea'?'EA AIMS '+raw:source==='defra'?'Defra · '+code.slice(6):['osm','way','area'].includes(source)?'OSM '+raw+' v'+v:(source==='or'?'OS Open Rivers ':'OS OpenMap Local ')+raw.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5');
    return {title,provider,style,code};
  });
}

// Crossing estimates. A separate narrow deck leaves the channel visible below it.
export function spanMesh(T,d){
  const positions=[],colors=[],ids=[];
  const top=new T.Color(0xe9d5ad),edge=new T.Color(0x85664f);
  function face(a,b,c,col,id){
    positions.push(...a,...b,...c);ids.push(id);
    for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b);
  }
  for(const [id,xyz,tri,,,edgeDepth,road] of d.decks){
    const paint=road?new T.Color(road[3]):top,fascia=road?paint.clone().multiplyScalar(.55):edge;
    const pt=i=>xyz.slice(3*i,3*i+3);
    const sides=new Map();
    for(let f=0;f<tri.length;f+=3){
      const a=tri[f],b=tri[f+1],c=tri[f+2];
      face(pt(a),pt(b),pt(c),paint,id);
      for(const [v,w] of [[a,b],[b,c],[c,a]]){
        const key=Math.min(v,w)+'_'+Math.max(v,w);
        if(!sides.delete(key))sides.set(key,[v,w]);
      }
    }
    for(const [u,v] of sides.values()){
      const a=pt(u),b=pt(v),c=pt(v),q=pt(u);
      if([0,1].some(k=>Math.abs(a[k])===500&&a[k]===b[k]))continue;
      if(!(edgeDepth>0&&edgeDepth<=.45))throw Error('Invalid illustrative edge');
      c[2]-=edgeDepth;q[2]-=edgeDepth;
      face(a,b,c,fascia,id);face(a,c,q,fascia,id);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  m.userData.span=true;
  const mesh=new T.Mesh(g,m);
  mesh.userData.ids=ids;mesh.visible=visible('bridge');
  return mesh;
}

// A row of eight lattice columns has a contiguous run of triangle indices.
// Intersect only runs crossed by the local ray. Every candidate uses the actual
// drawn vertices, including the extra half-metre centres on steep ground.
// A ray exactly on the edge between two faces can round outside both.
// Reconstruct the intersection in tile coordinates and allow 10 nm in plan.
// All relief triangles have positive, non-zero projected area.
function onTerrainEdge(ray,a,b,c,p){
  const x1=b.x-a.x,y1=b.y-a.y,z1=b.z-a.z;
  const x2=c.x-a.x,y2=c.y-a.y,z2=c.z-a.z;
  const nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;
  const d=ray.direction,u=ray.origin,den=nx*d.x+ny*d.y+nz*d.z;
  if(!nz||Math.abs(den)<1e-12)return false;
  const t=((a.x-u.x)*nx+(a.y-u.y)*ny+(a.z-u.z)*nz)/den;
  if(t<0)return false;
  ray.at(t,p);
  const x=p.x-a.x,y=p.y-a.y,sign=Math.sign(nz);
  return sign*(x*y2-y*x2)>=-1e-8*Math.hypot(x2,y2)&&
    sign*(x1*y-y1*x)>=-1e-8*Math.hypot(x1,y1)&&
    sign*((x2-x1)*(y-y1)-(y2-y1)*(x-x1))>=-1e-8*Math.hypot(x2-x1,y2-y1);
}
export function pickTerrain(T,scan,meshes){
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3();
  const inv=new T.Matrix4(),ray=new T.Ray();
  let best;
  for(const obj of meshes){
    const data=obj.material.userData.drape;
    if(!data?.runs){
      const h=scan.intersectObject(obj,false)[0];
      if(h&&(!best||h.distance<best.distance))best=h;
      continue;
    }
    inv.copy(obj.matrixWorld).invert();
    ray.copy(scan.ray).applyMatrix4(inv);
    const u=ray.origin,d=ray.direction;
    let lo=0,hi=Infinity;
    function clip(x,v,min,max){
      if(Math.abs(v)<1e-12)return x>=min&&x<=max;
      const t=(min-x)/v,w=(max-x)/v;
      lo=Math.max(lo,Math.min(t,w));hi=Math.min(hi,Math.max(t,w));
      return lo<=hi+1e-9;
    }
    if(!clip(u.z,d.z,data.minimum-.01,data.maximum+.01)||
       !clip(u.x,d.x,-500.000001,500.000001)||!clip(u.y,d.y,-500.000001,500.000001))continue;
    const s=data.spacing,n=1000/s,width=Math.ceil(n/8);
    const ys=500+u.y+lo*d.y,ye=500+u.y+hi*d.y;
    const start=Math.max(0,Math.floor((Math.min(ys,ye)-1e-6)/s));
    const stop=Math.min(n-1,Math.floor((Math.max(ys,ye)+1e-6)/s));
    const {index,attributes}=obj.geometry,vertices=attributes.position.array,tri=index.array;
    const initial=lo,finish=hi;
    for(let row=start;row<=stop;row++){
      lo=initial;hi=finish;
      if(!clip(u.y+500,d.y,row*s-1e-6,(row+1)*s+1e-6))continue;
      const xs=500+u.x+lo*d.x,xe=500+u.x+hi*d.x;
      const left=Math.max(0,Math.floor((Math.min(xs,xe)-1e-6)/(8*s)));
      const right=Math.min(width,1+Math.floor((Math.max(xs,xe)+1e-6)/(8*s)));
      const limit=data.runs[row*width+right];
      for(let i=data.runs[row*width+left];i<limit;i+=3){
        a.fromArray(vertices,tri[i]*3);b.fromArray(vertices,tri[i+1]*3);c.fromArray(vertices,tri[i+2]*3);
        if(!ray.intersectTriangle(a,b,c,false,p)&&!onTerrainEdge(ray,a,b,c,p))continue;
        p.applyMatrix4(obj.matrixWorld);
        const distance=p.distanceTo(scan.ray.origin);
        if(distance<scan.near||distance>scan.far||best&&distance>=best.distance)continue;
        best={point:p.clone(),object:obj,distance,faceIndex:i/3};
      }
    }
  }
  return best;
}
