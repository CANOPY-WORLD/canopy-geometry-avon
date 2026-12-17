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

export function exclusions(){
  const applied=new WeakMap();
  return (node,items)=>{
    const old=applied.get(node);
    if(old?.items===items)return;
    old?.restore.forEach(fn=>fn());
    const restore=[];
    for(const o of items){
      if(o.kind!=='exclude')continue;
      for(const mesh of node.children){
        if(!mesh.userData.crown)continue;
        const a=mesh.instanceMatrix.array;
        for(let i=0;i<mesh.count;i+=3){
          if(Math.abs(node.position.x+a[i*16+12]-o.x)>.01||Math.abs(node.position.y+a[i*16+13]-o.y)>.01)continue;
          const tree=pairTree(node,mesh,i);
          if(tree)restore.push(maskTree(tree));
        }
      }
    }
    applied.set(node,{items,restore});
  };
}
