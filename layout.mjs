// Local metres, quarter turns counterclockwise. The room is a self-contained example.
export const roomSizes={wall:[3,.14],desk:[1.6,.8],chair:[.52,.52],sofa:[2,.9],shelf:[1.2,.4]};
export const gardenSizes={tree:[4,4],bed:[4,2],path:[4,1.5],bench:[2,.65]};
export const item=(kind,x,y,r=0)=>({kind,x,y,r});
export const starter=[item('wall',0,2),item('desk',-3,1),item('chair',-3,.15),item('sofa',3,-2),item('shelf',4,2,1)];
export function extents(o,sizes){
  const [w,h]=sizes[o.kind];
  return o.r%2?[h/2,w/2]:[w/2,h/2];
}
export function fits(candidate,others){
  const [w,h]=extents(candidate,roomSizes);
  return Math.abs(candidate.x)+w<=6 && Math.abs(candidate.y)+h<=4 && !others.some(o=>{
    const [a,b]=extents(o,roomSizes);
    return Math.abs(candidate.x-o.x)<w+a-1e-6 && Math.abs(candidate.y-o.y)<h+b-1e-6;
  });
}
export function plant(x,y,count){
  const side=Math.sqrt(count);
  return Array.from({length:count},(_,i)=>item('tree',x+6*(i%side-(side-1)/2),y+6*(Math.floor(i/side)-(side-1)/2)));
}
export function history(initial){
  let current=initial;
  const back=[], forward=[];
  return {
    get items(){return current;},
    get canUndo(){return !!back.length;},
    get canRedo(){return !!forward.length;},
    set(next){back.push(current);if(back.length>50)back.shift();current=next;forward.length=0;},
    undo(){if(back.length){forward.push(current);current=back.pop();}},
    redo(){if(forward.length){back.push(current);current=forward.pop();}}
  };
}
