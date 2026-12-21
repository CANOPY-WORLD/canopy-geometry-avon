// A drape on the existing terrain, estimated between two complete OS tidal marks.
// Restore the source plan if any of the three supporting files changes.
export function bankPatches(job,coast) {
  const b=job.banks;
  if(!b||!coast||job.coast?.sha!==b.coast||job.sha!==b.realm||job.terrainSha!==b.terrain)return [];
  return b.parts;
}

export function drawBanks(g,patches) {
  for(const p of patches){
    const ring=p.ring;
    let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
    g.save();
    g.beginPath();
    for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i];
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.max(top,y);bottom=Math.min(bottom,y);
      if(i)g.lineTo(x,y);else g.moveTo(x,y);
    }
    g.closePath();
    g.clip('evenodd');
    g.fillStyle='#acac87';
    g.fillRect(left-1,bottom-1,right-left+2,top-bottom+2);
    // Offset the marks from kilometre edges. Clipped pieces share one EN lattice.
    g.fillStyle='#746c48';
    g.beginPath();
    for(let j=Math.floor((bottom-1)/4);4*j+2<=top+1;j++){
      const start=j&1?3:1;
      for(let x=4*Math.floor((left-start-1)/4)+start;x<=right+1;x+=4){
        g.moveTo(x+.42,4*j+2);
        g.arc(x,4*j+2,.42,0,2*Math.PI);
      }
    }
    g.fill();g.restore();
  }
}

export function bankResult(p) {
  return {
    title:'Inferred intertidal ground · '+p.name,
    style:'Drawn between mapped high and low water marks. No measured tide or depth.',
    provider:'OS OpenMap Local · '+p.marks.join(' · ')+' · OpenStreetMap · '+[p.bridge,...p.axes].join(' · '),
    code:p.id
  };
}

export function bankNote(node,code) {
  if(!code?.startsWith('fit_bank_'))return;
  const note=document.createElement('small');
  note.dataset.bank=code;
  if(code.startsWith('fit_bank_clifton_')){
    note.className='surveyGap';
    note.textContent='Both banks · 392 of 1,024 terrain heights differ by over 2 m between January 2019 and September 2021. The composite matches the 2021 values. Median difference 1.28 m.';
  }else{
    note.textContent='Both banks · none of 2,481 composite heights differs by over 2 m from either survey. The bank outline is inferred.';
  }
  const link=document.createElement('a');
  link.href='./sources.html#tidal-banks';link.target='_blank';link.rel='noopener';
  link.textContent='Tidal marks and survey dates';
  node.append(note,link);
}
