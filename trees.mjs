// The pinned street assembler emits one trunk and three crowns per tree.
// Match the primary crown and trunk by centre. Keep their original bases for undo.
export function pairTree(node,crown,index){
  const first=3*Math.floor(index/3), a=crown.instanceMatrix.array;
  if(first+2>=crown.count)return;
  const x=a[first*16+12], y=a[first*16+13];
  for(const trunk of node.children){
    if(!trunk.isInstancedMesh||trunk===crown||trunk.userData.crown||
        trunk.userData.street!==crown.userData.street)continue;
    const b=trunk.instanceMatrix.array;
    for(let i=0;i<trunk.count;i++){
      if(b[16*i+12]!==x||b[16*i+13]!==y)continue;
      return {x:x+node.position.x,y:y+node.position.y,parts:[[trunk,i],[crown,first],[crown,first+1],[crown,first+2]]};
    }
  }
}

export function maskTree(tree){
  const changes=tree.parts.map(([mesh,index])=>{
    const data=mesh.instanceMatrix,offset=index*16;
    const basis=data.array.slice(offset,offset+12);
    data.array.fill(0,offset,offset+12);
    data.needsUpdate=true;
    return ()=>{data.array.set(basis,offset);data.needsUpdate=true;};
  });
  return ()=>changes.forEach(restore=>restore());
}

// Apply reversible masks to both design edits and fixed model conflicts.
// Positions are in the tile frame for inferred symbols, and world ENU for edits.
export function exclusions(){
  const applied=new WeakMap();
  return (node,items)=>{
    const fixed=node.userData?.coverCanopies,old=applied.get(node);
    if(old?.items===items&&old?.fixed===fixed)return;
    old?.restore.forEach(fn=>fn());
    const restore=[],seen=new Map();
    function hide(x,y,inferred){
      for(const mesh of node.children){
        if(!mesh.userData.crown||(inferred&&mesh.userData.street!=='canopy'))continue;
        const a=mesh.instanceMatrix.array;
        for(let i=0;i<mesh.count;i+=3){
          if(Math.abs(a[i*16+12]-x)>.01||Math.abs(a[i*16+13]-y)>.01)continue;
          if(seen.get(mesh)?.has(i))continue;
          const tree=pairTree(node,mesh,i);
          if(!tree)continue;
          if(!seen.has(mesh))seen.set(mesh,new Set());
          seen.get(mesh).add(i);
          restore.push(maskTree(tree));
        }
      }
    }
    if(fixed)for(const [x,y]of fixed)hide(x,y,true);
    if(fixed||old?.fixed)node.userData.coveredCanopies=restore.length;
    for(const o of items){
      if(o.kind==='exclude')hide(o.x-node.position.x,o.y-node.position.y,false);
    }
    applied.set(node,{items,restore,fixed});
  };
}
