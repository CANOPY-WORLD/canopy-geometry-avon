import {pairTree,exclusions} from './trees.mjs?v=avon-clifton-c3';
import {gardenSizes,roomSizes,item,starter,plant,fits,extents,history} from './layout.mjs';

const label={exclude:'Hide existing tree',tree:'Tree',grove:'4 trees',wood:'16 trees',bed:'Flower bed',path:'Path',bench:'Bench',
  wall:'Partition',desk:'Desk',chair:'Chair',sofa:'Sofa',shelf:'Shelf',move:'Move',erase:'Remove'};
const round=n=>Math.round(n*100)/100;
function read(key,sizes,initial){
  try{
    const list=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(list)&&list.length<=400&&list.every(o=>(Object.hasOwn(sizes,o.kind)||(sizes===gardenSizes&&o.kind==='exclude'))&&
      Number.isFinite(o.x)&&Number.isFinite(o.y)&&Number.isInteger(o.r)&&o.r>=0&&o.r<4))return list;
  }catch{}
  return initial;
}

// Reuse the primitives across edits and undo steps.
function pieces(T){
  const box=new T.BoxGeometry(), crown=new T.IcosahedronGeometry(.5,1), paints=new Map();
  return (obj,ground=()=>0)=>{
    const root=new T.Group(),{kind,x,y,r}=obj;
    root.position.set(x,y,ground(x,y));
    root.rotation.z=r*Math.PI/2;
    function part(a,b,z,w,d,h,color,geometry=box){
      if(!paints.has(color))paints.set(color,new T.MeshLambertMaterial({color}));
      const mesh=new T.Mesh(geometry,paints.get(color));
      mesh.position.set(a,b,z+h/2);mesh.scale.set(w,d,h);mesh.castShadow=true;mesh.receiveShadow=true;
      root.add(mesh);
    }
    const timber=0xb77641,frame=0x354d48;
    if(kind==='tree'){
      part(0,0,-.35,.32,.32,4.7,0x79563c);
      part(0,0,2.2,4,4,4.8,0x337951,crown);
      part(-.65,.35,3.3,3,3,4,0x589648,crown);
    }else if(kind==='bed'||kind==='path'){
      const bed=kind==='bed';
      for(let i=0;i<8;i++){
        const t=(i-3.5)*.5;
        const z=ground(x+t*Math.cos(root.rotation.z),y+t*Math.sin(root.rotation.z))-root.position.z;
        part(t,0,z-.4,.501,bed?2:1.5,bed?.74:.53,bed?0x638745:0xd3b888);
        if(bed)for(const j of [-.5,.5])part(t,j,z+.28,.55,.65,.5,i%2?0xe18a52:0xb66a98,crown);
      }
    }else if(kind==='wall')part(0,0,0,3,.14,2.6,0xc1ccca);
    else if(kind==='shelf'){
      for(const a of [-.57,.57])part(a,0,0,.06,.4,1.85,timber);
      for(let i=0;i<5;i++)part(0,0,.05+i*.44,1.2,.4,.055,timber);
    }else{
      const [w,d]=(roomSizes[kind]||gardenSizes[kind]),desk=kind==='desk';
      const top=desk?.75:.46,color=kind==='sofa'?0x397e80:kind==='chair'?0xca894a:timber;
      for(const a of [-1,1])for(const b of [-1,1])part(a*(w/2-.08),b*(d/2-.08),0,.08,.08,top-.06,frame);
      part(0,0,top-.08,w,d,.08,color);
      if(!desk)part(0,-d/2+.05,top,w,.1,.45,color);
      if(kind==='sofa')part(0,0,.1,w,d,.35,color);
    }
    return root;
  };
}

function editor(host,key,indoor,refresh,blocked=()=>false){
  const sizes=indoor?roomSizes:gardenSizes;
  const state=history(read(key,sizes,indoor?starter:[]));
  const options=indoor?Object.keys(sizes):['tree','grove','wood','bed','path','bench','exclude'];
  const menu=document.createElement('div');
  menu.className='editTools';
  menu.innerHTML='<div class="tools"></div><div class="actions"><button data-act="rotate">Rotate</button><button data-act="undo">Undo</button><button data-act="redo">Redo</button><button data-act="save">Export</button></div><small role="status"></small>';
  host.append(menu);
  const reset=document.createElement('button');
  reset.textContent=indoor?'Reset room':'Clear proposal';
  reset.dataset.act='reset';
  menu.querySelector('.actions').append(reset);
  const note=menu.querySelector('small');
  let mode=options[0],selected=-1,r=0;
  for(const id of [...options,'move','erase']){
    const b=document.createElement('button');
    b.textContent=label[id];b.dataset.tool=id;
    b.onclick=()=>{mode=id;selected=-1;show();};
    menu.querySelector('.tools').append(b);
  }
  function show(message=''){
    menu.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===mode)));
    menu.querySelector('[data-act=undo]').disabled=!state.canUndo;
    menu.querySelector('[data-act=redo]').disabled=!state.canRedo;
    menu.querySelector('[data-act=rotate]').textContent='↻ '+(r*90)+'°';
    note.textContent=message||(mode==='exclude'?'Click an existing crown · Undo restores it':selected>=0?'Choose a new position or rotate.':mode==='move'||mode==='erase'?'Select a proposal object.':indoor?'Click to place · 10 cm grid':'Click the ground · proposal only');
  }
  function commit(next){
    if(next)state.set(next);
    selected=-1;
    let message='';
    try{localStorage.setItem(key,JSON.stringify(state.items));}catch{message='Storage unavailable · export before leaving';}
    refresh();show(message);
  }
  function replace(obj){
    if(!indoor&&blocked(obj))return show("Choose open ground clear of buildings.");
    const rest=state.items.filter((_,i)=>i!==selected);
    if(indoor&&!fits(obj,rest))return show('Outside room or overlapping · try another position');
    commit([...rest,obj]);
  }
  menu.querySelector('.actions').onclick=e=>{
    const act=e.target.dataset.act;
    if(act==='reset')commit(indoor?starter:[]);
    else if(act==='save'){
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify({schema:1,space:key,unit:'m',rotation:'quarter turns CCW',sizes,items:state.items},null,2)],{type:'application/json'}));
      a.download=indoor?'room-layout.json':'garden-layout.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }else if(act==='rotate'){
      r=(r+1)%4;
      if(selected>=0)replace({...state.items[selected],r});else show();
    }else if(act==='undo'||act==='redo'){state[act]();commit();}
  };
  show();
  return {state,show,get mode(){return mode;},exclude(tree){
    if(!tree)return show('Select a visible street tree with a mapped trunk.');
    if(state.items.length>=400)return show('Limit of 400 proposal objects');
    if(!state.items.some(o=>o.kind==='exclude'&&Math.hypot(o.x-tree.x,o.y-tree.y)<.02))
      commit([...state.items,item('exclude',round(tree.x),round(tree.y))]);
  },place(x,y,hit=-1){
    x=indoor?Math.round(x*10)/10:round(x);y=indoor?Math.round(y*10)/10:round(y);
    if(selected>=0)return replace(item(state.items[selected].kind,x,y,r));
    if(mode==='erase'||mode==='move'){
      const index=hit>=0?hit:state.items.findLastIndex(o=>{
        if(o.kind==="exclude")return false;
        const [w,h]=extents(o,sizes),pad=indoor?.1:1;
        return Math.abs(o.x-x)<=w+pad && Math.abs(o.y-y)<=h+pad;
      });
      if(index<0)return show('Choose an object in your proposal.');
      if(mode==='erase')commit(state.items.filter((_,i)=>i!==index));
      else{selected=index;r=state.items[index].r;show();}
      return;
    }
    const added=mode==='grove'||mode==='wood'?plant(x,y,mode==='grove'?4:16):[item(mode,x,y,r)];
    if(state.items.length+added.length>400)return show('Limit of 400 proposal objects');
    if(indoor&&!fits(added[0],state.items))return show('Outside room or overlapping · try another position');
    const valid=indoor?added:added.filter(o=>!blocked(o));
    if(valid.length)commit([...state.items,...valid]);
    if(valid.length<added.length)show('Skipped '+(added.length-valid.length)+' position(s) under buildings.');

  }};
}

function room(T,make,key){
  const modal=document.createElement('dialog');
  modal.className='sampleRoom';
  modal.innerHTML='<header><strong>Example room · 12 × 8 m</strong><button class="view">3D view</button><button class="done">Done</button></header><canvas aria-label="Room layout"></canvas>';
  document.body.append(modal);
  const canvas=modal.querySelector('canvas');
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setClearColor(0xe7ece7);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-8,8,5,-5,.1,100);
  const group=new T.Group(),light=new T.DirectionalLight(0xfff9ed,2);
  light.position.set(-5,-4,10);
  scene.add(group,light,new T.HemisphereLight(0xffffff,0xc6c1a8,2));
  const floor=new T.Mesh(new T.BoxGeometry(12,8,.1),new T.MeshLambertMaterial({color:0xe7d9c4}));
  floor.position.z=-.05;scene.add(floor);
  const grid=new T.GridHelper(12,12,0xa0998c,0xbeb5a4);
  grid.rotation.x=Math.PI/2;grid.position.z=.003;scene.add(grid);
  let perspective=false;
  const controls=editor(modal,key,true,render);
  function render(){
    if(!modal.open)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const v=Math.max(perspective?7:4.6,(perspective?8:6.5)*h/w);
    renderer.setSize(w,h,false);
    Object.assign(camera,{top:v,bottom:-v,left:-v*w/h,right:v*w/h});
    camera.up.set(0,1,0);
    if(perspective){camera.position.set(8,-14,13);camera.up.set(0,0,1);}
    else camera.position.set(0,0,20);
    camera.lookAt(0,0,perspective?1:0);camera.updateProjectionMatrix();
    group.clear();
    for(const o of controls.state.items)group.add(make(o));
    renderer.render(scene,camera);
  }
  new ResizeObserver(render).observe(canvas);
  modal.addEventListener("keydown",e=>e.stopPropagation());
  modal.querySelector('.done').onclick=()=>modal.close();
  const view=modal.querySelector('.view');
  view.onclick=()=>{perspective=!perspective;view.textContent=perspective?'Plan view':'3D view';render();};
  canvas.onclick=e=>{
    const bounds=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-bounds.left)/bounds.width-1,y:1-2*(e.clientY-bounds.top)/bounds.height},camera);
    const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),0),new T.Vector3());
    const hit=ray.intersectObject(group,true)[0];
    controls.place(p.x,p.y,hit?group.children.indexOf(hit.object.parent):-1);
  };
  return ()=>{modal.showModal();render();};
}

export function design(T,scene,canvas,draw,pick,height,area,loaded,camera,zoom){
  const key='canopy.design.v1.'+area;
  const make=pieces(T),group=new T.Group();
  group.name='Garden proposal';scene.add(group);
  const panel=document.createElement('section');
  panel.id='designPanel';panel.hidden=true;
  panel.innerHTML='<strong>Garden proposal</strong><button class="near">Zoom in</button> <button class="room">Example room ↗</button>';
  const toggle=document.createElement('button');
  toggle.textContent='Design';toggle.id='designToggle';toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls',panel.id);
  document.querySelector('#mapContext > div').append(toggle);
  document.getElementById('mapContext').append(panel);
  let openRoom,view,down,started=false;
  const baseline=[];
  const compare=document.createElement('button');
  compare.textContent='View original';
  compare.setAttribute('aria-pressed','false');
  panel.append(compare);
  compare.onclick=()=>{
    const original=compare.getAttribute('aria-pressed')!=='true';
    compare.setAttribute('aria-pressed',String(original));
    compare.textContent=original?'View proposal':'View original';
    panel.querySelector('.editTools').hidden=original;
    draw();
  };
  const masks=exclusions(),ray=new T.Raycaster();
  const obstacles=()=>[...loaded.values()].flatMap(n=>n.children.filter(m=>m.visible&&m.userData.buildingBody));
  function blocked(o){
    ray.set(new T.Vector3(o.x,o.y,1000).applyMatrix4(scene.matrixWorld),
      new T.Vector3(0,0,-1).transformDirection(scene.matrixWorld));
    return ray.intersectObjects(obstacles(),false).length>0;
  }
  const tools=editor(panel,key,false,rebuild,blocked);
  panel.querySelector('.near').onclick=()=>{if(view)zoom(Math.max(1,view.span/120));tools.show();};

  function rebuild(){
    group.clear();
    tools.state.items.forEach((o,index)=>{
      if(o.kind==='exclude')return;
      const node=make(o,height);
      node.userData.index=index;group.add(node);
    });
    draw();
  }
  panel.querySelector('.room').onclick=()=>{openRoom??=room(T,make,key+'.room');openRoom();};
  toggle.onclick=()=>{
    panel.hidden=!panel.hidden;
    toggle.setAttribute('aria-expanded',String(!panel.hidden));
    tools.show(view?.span>600?'Zoom to 600 m or closer to plant.':'');
    draw();
  };
  canvas.addEventListener('pointerdown',e=>{
    down=!panel.hidden&&e.button===0&&e.isPrimary?[e.clientX,e.clientY,canvas.dataset.state==='ready']:null;
  },true);
  canvas.addEventListener('pointercancel',()=>down=null);
  canvas.addEventListener('click',e=>{
    if(panel.hidden||compare.getAttribute('aria-pressed')==='true'||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return;
    const ready=down[2];
    down=null;
    if(!view||view.span>600)return tools.show('Zoom to 600 m or closer to plant.');
    e.stopImmediatePropagation();
    const b=canvas.getBoundingClientRect();
    const x=2*(e.clientX-b.left)/b.width-1,y=1-2*(e.clientY-b.top)/b.height;
    if(!ready)return tools.show('Wait for the neighbourhood to load.');
    scene.updateMatrixWorld(true);
    ray.setFromCamera({x,y},camera);
    ray.ray.applyMatrix4(scene.matrixWorld);
    if(tools.mode==='exclude'){
      const crowns=[...loaded.values()].flatMap(n=>n.children.filter(m=>m.userData.crown&&m.visible));
      const hit=ray.intersectObjects(crowns,false)[0];
      return tools.exclude(hit&&pairTree(hit.object.parent,hit.object,hit.instanceId));
    }
    const hit=ray.intersectObject(group,true)[0];
    const p=pick(x,y);
    if(!p||!Number.isFinite(p.z))return tools.show('Wait for local terrain or choose another tile.');
    tools.place(p.x,p.y,hit?.object.parent.userData.index);
  },true);
  return next=>{
    view=next;
    if(!started){started=true;rebuild();}
    const original=compare.getAttribute('aria-pressed')==='true';
    group.visible=!view.regional&&!original;
    for(const node of loaded.values())masks(node,original?baseline:tools.state.items);
    if(!group.visible)return;
    for(const node of group.children){
      const {x,y}=node.position;
      node.position.z=height(x,y);
    }
  };
}
