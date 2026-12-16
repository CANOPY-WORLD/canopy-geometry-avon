// The attribute describes a comparison, never a direct observation of deck height.
export function bridgeEvidence([status,valid,total,median,above,visible],id){
  const box=document.createElement('small');
  const link=document.createElement('a');
  const names={compatible:'in range',review:'disagreement',limited:'limited sampling',absent:'no comparable samples'};
  const counts=valid?' · '+valid+'/'+total+' stations · '+median.toFixed(2)+' m median absolute difference':'';
  box.append((visible?'Inferred span':'Plan only · estimate withheld')+' · EA surface check '+names[status]+counts+' ');
  link.textContent=id==='osm_w85523487'?'Compare profiles':'View checks';
  link.href='./sources.html?bridge='+encodeURIComponent(id)+'#crossings';
  link.target='_blank';link.rel='noopener';
  box.append(link);
  return box;
}
