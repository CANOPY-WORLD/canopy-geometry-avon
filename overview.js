import {verified} from './source.js';

let grid, selection, divisions;
const pins = new Map();

export async function overview(T) {
  const areas = JSON.parse(await verified('coverage.json'));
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
    zone.position.z = -4;
    ground.add(zone);
    for (const ring of rings) for(let n=1;n<ring.length;n++)
      outlines.push(...ring[n-1],-3,...ring[n],-3);
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(outlines,3));
  divisions = new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x297060,transparent:true,opacity:.52}));
  ground.add(divisions);
  grid = new T.GridHelper(80000,80,0x355d53,0x355d53);
  grid.rotation.x = Math.PI/2;
  grid.position.z = -2;
  grid.material.transparent=true;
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
  if(cell) selection.position.set(cell.x*1000-3500,cell.y*1000-3500,-1);
  grid.material.opacity = document.getElementById('gridLayer').checked ?
    Math.min(.34,3500/view.span) : 0;
  divisions.visible = document.getElementById('borderLayer').checked;
  const small = innerWidth<700 && view.span>30000;
  for(const place of meta.landmarks.filter(m=>m.place)){
    if(!pins.has(place.id)){
      const button=document.createElement('button');
      button.textContent=place.name;
      button.onclick=()=>{ location.hash=place.tile; };
      document.getElementById('pins').append(button);
      pins.set(place.id,button);
    }
    const el=pins.get(place.id);
    const p=new T.Vector3(place.x,place.y,0).project(camera);
    el.hidden = Math.abs(p.x)>.96 || Math.abs(p.y)>.94 ||
      ((place.id==='cam'||place.id==='wellow') && view.span>18000) ||
      (small && !['bath','bristol','malmesbury','frome'].includes(place.id));
    el.style.left=(p.x+1)*50+'%';
    el.style.top=(1-p.y)*50+'%';
  }
}
