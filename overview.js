import {attachSoil} from './soil-view.js?v=avon-soils-v21';
import {readRelief} from './relief.js?v=avon-estuary21';
import {verified} from './source.js?v=avon-tides-v03';

let grid, selection, divisions, field;
const pins = new Map();

export async function overview(T, small, meta) {
  const [chart,texture,raw]=await Promise.all([
    verified('coverage.json'),
    new T.TextureLoader().loadAsync(small?'./overview-small.webp?v=avon-port1':'./overview.webp?v=avon-port1'),
    verified(meta.relief,meta.relief.sha)
  ]);
  field=readRelief(raw,meta);
  const areas=JSON.parse(chart);
  const city = new T.Group(), ground = new T.Group();
  ground.name = 'ground';
  city.add(ground);
  const outlines = [];
  const colors = [0xb0d6bc,0xc4dec1,0x9ec9af,0xcbdcbc,0xbacfaa];
  areas.forEach(({rings, name, region},i)=>{
    const paths = rings.map(r => r.map(([x,y])=>new T.Vector2(x,y)));
    const shape = new T.Shape(paths[0]);
    shape.holes = paths.slice(1).map(r=>new T.Path(r));
    const color = /^(Cam|Wellow) Bk/.test(name) ? 0x53aeb1 :
      region===3046 ? 0x83bdac : colors[i%colors.length];
    const zone = new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    zone.position.z = -24;
    zone.material.color.lerp(new T.Color(0xeaece2),.62);
    ground.add(zone);
    for (const ring of rings) for(let n=1;n<ring.length;n++)
      field.trace(outlines,...ring[n-1],...ring[n]);
  });
  city.userData.relief=field;
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const cover=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});
  attachSoil(T,cover,meta.extent);
  for(const key of field.sheets.keys()){
    const patch=new T.Mesh(field.geometry(T,key),cover);
    patch.name='regional:'+key;ground.add(patch);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(outlines,3));
  divisions = new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x297060,transparent:true,opacity:.52}));
  divisions.renderOrder=2;ground.add(divisions);
  const edges=[],addresses=new Set(meta.cells.map(c=>c.id));
  for(const {x,y} of meta.cells){
    const e=x*1000-4000,n=y*1000-4000;
    field.trace(edges,e,n,e+1000,n,3);
    field.trace(edges,e,n,e,n+1000,3);
    if(!addresses.has('b_'+(x+1)+'_'+y))field.trace(edges,e+1000,n,e+1000,n+1000,3);
    if(!addresses.has('b_'+x+'_'+(y+1)))field.trace(edges,e,n+1000,e+1000,n+1000,3);
  }
  const gridMesh=new T.BufferGeometry();
  gridMesh.setAttribute('position',new T.Float32BufferAttribute(edges,3));
  grid=new T.LineSegments(gridMesh,new T.LineBasicMaterial({color:0x355d53,transparent:true}));
  grid.renderOrder=3;
  ground.add(grid);
  selection = new T.LineLoop(new T.BufferGeometry().setFromPoints(
    [[-500,-500],[500,-500],[500,500],[-500,500]].map(([x,y])=>new T.Vector3(x,y,0))
  ),new T.LineBasicMaterial({color:0xb9470c}));
  ground.add(selection);
  return city;
}

export function drawPins(T,camera,meta,view,focus) {
  if(!selection) return;
  const cell = meta.cells.find(c=>c.id===focus);
  selection.visible = !!cell && !view.regional;
  if(cell&&selection.userData.tile!==cell.id){
    const e=cell.x*1000-4000,n=cell.y*1000-4000,parts=[];
    for(const a of [[e,n,e+1000,n],[e+1000,n,e+1000,n+1000],[e+1000,n+1000,e,n+1000],[e,n+1000,e,n]])
      field.trace(parts,...a,4);
    const pts=[];
    for(let i=0;i<parts.length;i+=6)pts.push(new T.Vector3(parts[i],parts[i+1],parts[i+2]));
    selection.geometry.dispose();selection.geometry=new T.BufferGeometry().setFromPoints(pts);
    selection.userData.tile=cell.id;
  }
  grid.material.opacity = document.getElementById('gridLayer').checked ?
    Math.min(.34,3500/view.span) : 0;
  grid.visible=grid.material.opacity>0;
  divisions.visible = document.getElementById('borderLayer').checked;
  const small = innerWidth<700 && view.span>30000;
  for(const place of meta.landmarks.filter(m=>m.pin)){
    if(!pins.has(place.id)){
      const button=document.createElement('button');
      button.textContent=place.name;
      button.onclick=()=>{ location.hash=place.estuary?'place-'+place.id:place.tile; };
      document.getElementById('pins').append(button);
      pins.set(place.id,button);
    }
    const el=pins.get(place.id);
    const p=new T.Vector3(place.x,place.y,field.altitude(place.x,place.y,0)).project(camera);
    el.hidden = view.span<4200 || Math.abs(p.x)>.96 || Math.abs(p.y)>.94 ||
      ((place.id==='cam'||place.id==='wellow') && view.span>18000) ||
      (small && !['bath','bristol','malmesbury','frome','severn_m48'].includes(place.id));
    el.style.left=(p.x+1)*50+'%';
    el.style.top=(1-p.y)*50+'%';
  }
}
