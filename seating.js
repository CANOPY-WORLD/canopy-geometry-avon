// Sample the triangles of the selected terrain LOD, in tile coordinates.
// The 8-column index also covers boundary fans and fine elevation inserts.
export function heightAt(part,{runs,spacing}) {
  const {position:p,index}=part,m=1000/spacing,bins=Math.ceil(m/8);
  return function height(x,y){
    const row=Math.min(m-1,Math.max(0,Math.floor((y+500)/spacing)));
    const col=Math.min(bins-1,Math.max(0,Math.floor((x+500)/(8*spacing))));
    const key=row*bins+col,stop=runs[key+1];
    for(let t=runs[key];t<stop;t+=3){
      const i=index[t]*3,j=index[t+1]*3,k=index[t+2]*3;
      const dx=x-p[i],dy=y-p[i+1],a=p[j]-p[i],b=p[j+1]-p[i+1],c=p[k]-p[i],d=p[k+1]-p[i+1];
      const area=a*d-b*c,u=d*dx-c*dy,v=a*dy-b*dx;
      if(u>=-1e-7&&v>=-1e-7&&u+v<=area+1e-7)
        return p[i+2]+(u*(p[j+2]-p[i+2])+v*(p[k+2]-p[i+2]))/area;
    }
    throw Error('Street point off terrain at '+x+', '+y);
  };
}
function decksAbove(decks,height){
  if(!decks.length)return height;
  return (x,y)=>{
    let z=height(x,y);
    for(const [,p,tri]of decks){
      for(let q=0;q<tri.length;q+=3){
        const i=tri[q]*3,j=tri[q+1]*3,k=tri[q+2]*3;
        const a=p[j]-p[i],b=p[j+1]-p[i+1],c=p[k]-p[i],d=p[k+1]-p[i+1],dx=x-p[i],dy=y-p[i+1];
        const area=a*d-b*c;if(Math.abs(area)<1e-8)continue;
        const u=(d*dx-c*dy)/area,v=(a*dy-b*dx)/area;
        if(u>=0&&v>=0&&u+v<=1)z=Math.max(z,p[i+2]+u*(p[j+2]-p[i+2])+v*(p[k+2]-p[i+2]));
      }
    }
    return z;
  };
}
// A continuous wall or rail is a sequence of affine segments. Keep vertices at
// changes of grade, including the two ends that meet the next terrain square.
function resolve(rows,height){
  const lines=[],rise=[],step=.6;
  for(const [x,y,u,v] of rows){
    const dx=u-x,dy=v-y,L=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(L/step));
    const column=new Float64Array(n+1);
    for(let i=0;i<=n;i++)column[i]=height(x+dx*i/n,y+dy*i/n);
    function split(a,b){
      let residual=.045,q=0;
      const low=column[a],high=column[b];
      if(b-a>22)q=(a+b)>>1;
      else for(let i=a+1;i<b;i++){
        const d=Math.abs(column[i]-low-(high-low)*(i-a)/(b-a));
        if(d>residual){residual=d;q=i}
      }
      if(q){split(a,q);split(q,b);return}
      lines.push([x+dx*a/n,y+dy*a/n,x+dx*b/n,y+dy*b/n]);
      rise.push([low,high]);
    }
    split(0,n);
  }
  return {lines,rise};
}
function lift(part,amounts,group){
  const a=part.matrix,r=a.length/(16*amounts.length);
  if(!Number.isInteger(r)||r<1)throw Error('Unknown instance order');
  part.street=group;
  for(let j=0;j<amounts.length;j++)for(let k=0;k<r;k++)a[(j*r+k)*16+14]+=amounts[j];
}
function boundaries(kind,rows,height,assemble){
  const {lines,rise}=resolve(rows,height);
  const {parts}=assemble(({fixtures})=>fixtures(0,0,kind,lines),{street:true});
  if(parts.length!==1)throw Error('Boundary mesh layout');
  const part=parts[0],a=part.matrix;
  part.street='boundaries';
  let p=0;
  // In the public grammar a run emits bottom + cap, or two horizontal
  // fence rails followed by uprights at equal distances along the run.
  const posts=new Set(),skip=[];
  for(let i=0;i<lines.length;i++){
    const [lo,hi]=rise[i],[x,y,u,v]=lines[i];
    for(let j=0;j<2;j++,p+=16){
      a[p+14]+=(lo+hi)*.5;
      a[p+2]=hi-lo;
      if(!j&&kind!=='fence'){a[p+10]+=.055;a[p+14]-=.0275}
    }
    if(kind!=='fence')continue;
    const count=Math.ceil(Math.hypot(u-x,v-y)/2.25);
    for(let j=0;j<=count;j++,p+=16){
      const X=x+(u-x)*j/count,Y=y+(v-y)*j/count;
      a[p+14]+=height(X,Y);
      const key=Math.round(X*1000)+'/'+Math.round(Y*1000);
      if(X>=499.99999||Y>=499.99999||posts.has(key))skip.push(p/16);
      posts.add(key);
    }
  }
  if(p!==a.length)throw Error('Boundary layout changed');
  if(skip.length){
    let n=0,next=0;
    for(let j=0;j<a.length/16;j++){
      if(skip[next]===j){next++;continue}
      if(n!==j){
        a.copyWithin(n*16,j*16,j*16+16);
        part.tints.copyWithin(n*3,j*3,j*3+3);
      }
      n++;
    }
    part.matrix=a.slice(0,16*n);
    part.tints=part.tints.slice(0,3*n);
  }
  return part;
}
export function seat(module,result,job,{assemble}){
  const height=heightAt(result.parts[0],result.drape);
  const foot=decksAbove(result.drape.decks.concat(result.drape.passages||[]),height);
  const parts=[],positions=[],totals={trees:0,fixtures:0,props:0};
  let inferred=0;
  const check=(x,y)=>{if(x!==result.offset[0]||y!==result.offset[1])throw Error('Street tile pose')};
  const {inventory}=module;
  module.default({
    trees(x,y,rows){
      check(x,y);totals.trees+=rows.length;
      if(inventory.counts.reduce((n,v)=>n+v,0)!==rows.length)throw Error('Tree counts');
      const mapped=inventory.counts[0]+inventory.counts[1];
      for(const [label,p,q]of [['trees',0,mapped],['canopy',mapped,rows.length]]){
        if(q===p)continue;
        const selected=rows.slice(p,q);
        const base=selected.map(([u,v])=>height(u,v));
        const batch=assemble(({trees})=>trees(0,0,selected),{street:true});
        for(const part of batch.parts){
          if(part.type==='foliage'&&part.matrix.length!==48*selected.length)throw Error('Canopy layout');
          lift(part,base,label);parts.push(part);
        }
      }
      inferred=rows.length-mapped;
      if(mapped)positions.push(['trees',rows.slice(0,mapped),inventory.trees.slice(0,mapped)]);
    },
    fixtures(x,y,kind,rows){
      check(x,y);totals.fixtures+=rows.length;
      if(job.fineStreet)parts.push(boundaries(kind,rows,height,assemble));
    },
    props(x,y,kind,rows){
      check(x,y);totals.props+=rows.length;
      if(!job.fineStreet)return;
      const base=rows.map(([u,v])=>foot(u,v));
      const batch=assemble(({props})=>props(0,0,kind,rows),{street:true});
      for(const part of batch.parts){lift(part,base,'furniture');parts.push(part)}
    }
  });
  for(const name in totals)if(job.details[name]!==totals[name])throw Error('Mismatched street '+name);
  result.parts.push(...parts);
  result.street={...totals,inferred,instances:parts.reduce((n,p)=>n+p.matrix.length/16,0)};
  result.drape.catalogue=positions;
}
