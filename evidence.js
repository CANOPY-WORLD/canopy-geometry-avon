// The attribute describes a comparison, never a direct observation of deck height.
export function bridgeEvidence([status,valid,total,median,above,visible],id){
  const box=document.createElement('small');
  const link=document.createElement('a');
  const names={compatible:'in range',review:'disagreement',limited:'limited sampling',absent:'no comparable samples'};
  const counts=valid?' · '+valid+'/'+total+' stations · '+median.toFixed(2)+' m median absolute difference':'';
  box.append((visible?'Inferred span':'Plan only · estimate withheld')+' · EA surface check '+names[status]+counts+' ');
  link.textContent=["osm_w1002685386","osm_w1086966612","osm_w121163663","osm_w127616502","osm_w133391624","osm_w1374938507","osm_w150517158","osm_w162569274","osm_w172154160","osm_w187278841","osm_w19206389","osm_w209102908","osm_w224734766","osm_w24038204","osm_w24041616","osm_w24041618","osm_w257924717","osm_w26390045","osm_w27423222","osm_w28031145","osm_w28031418","osm_w292352626","osm_w2959342","osm_w3508426","osm_w35304773","osm_w35593612","osm_w35997782","osm_w35997790","osm_w373914295","osm_w38139108","osm_w392254713","osm_w41862433","osm_w4279572","osm_w4279581","osm_w436023606","osm_w4546542","osm_w489336956","osm_w495160286","osm_w4963975","osm_w529273927","osm_w544120319","osm_w61339249","osm_w653679718","osm_w723685514","osm_w817515524","osm_w817515525","osm_w82403191","osm_w85523487"].includes(id)?'Compare profiles':'View checks';
  link.href='./sources.html?bridge='+encodeURIComponent(id)+'#crossings';
  link.target='_blank';link.rel='noopener';
  box.append(link);
  return box;
}
