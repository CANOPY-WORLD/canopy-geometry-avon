// The mapped roads keep their feature IDs even where two ways share a surface.
const relation={
  'road contact':'Inferred road grade joined to the displayed terrain. The raised section crosses a cutting. At 1 m cell centres, 51 of 481 differences to the two surveys exceed 2 m.',
  'paired':'A national profile screened against an earlier surface.',
  partial:'Partial agreement between two surveys.',
  'one surface':'A fit to one surface. A separate pass did not confirm the full grade.',
  'surface and points':'Estimated profile fitted to LiDAR returns and checked against national and archive surfaces.',
  'surface tie':'Estimated approach using surface heights and a terrain tie.',
  'bank tie':'Estimated link between the crossing and a mapped bank.',
  'ground tie':'Estimated link to the ground at the end of the approach.',
  ground:'Estimated approach to a terrain sample.',
  bank:'Interpolated approach to an adjoining bank.',
  split:'Estimated grade on a continuation of a mapped road.',
  joined:'Estimated connection between two decks.',
  toll:'Estimated from adjacent paths at the western bridge entrance.'
};
export function passageNote(target, record) {
  const [id,,,,,,detail]=record;
  const [fit,kind,,color,parents,version,width,name,basis]=detail;
  const source=id.split('_')[1],closed=source==='w25683932';
  const box=document.createElement('div');
  const desc=closed?'Disused structure':id.startsWith('pass_')?'Raised '+kind.replace('artery','road'):'Approach';
  box.textContent=(name?name+' · ':'')+desc+' · '+width+' m '+(basis==='mapped'?'mapped width':'estimated width');
  const cite=document.createElement('small');
  cite.textContent='OSM '+source+(version?' v'+version:'')+(parents.length?' · adjoining '+parents.join(', '):'');
  const text=document.createElement('small');text.textContent=relation[fit]||'Estimated profile.';
  box.append(cite,text);target.append(box);
}
// Only cut the portions that were lifted. Paths on the opposite side of a crossing stay on the terrain.
export function approachMasks(d) {
  const masks=new Map();
  for(const [id,xyz,tri]of d.passages||[]){
    if(!id.startsWith('ramp'))continue;
    const code='way_'+id.split('_')[1];
    if(!masks.has(code))masks.set(code,[]);
    masks.get(code).push([xyz,tri]);
  }
  return masks;
}
export function cutApproach(g,d,list){
  g.save();
  g.beginPath();g.rect(d.e-1,d.n-1,1002,1002);
  const x=d.e+500,y=d.n+500;
  for(const [p,t]of list)for(let j=0;j<t.length;j+=3){
    const a=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
    g.moveTo(x+p[a],y+p[a+1]);g.lineTo(x+p[b],y+p[b+1]);g.lineTo(x+p[c],y+p[c+1]);g.closePath();
  }
  g.clip('evenodd');
}
