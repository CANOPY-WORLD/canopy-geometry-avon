import {paintSoil} from './soil-view.js?v=avon-soils-v21';
import {lineMode,paintAlignment} from './bank-lines.js?v=avon-lines-v20';
import {paintJoins,joinRecord} from './bridge-water.js?v=avon-banks-v16';
import {bankResult,drawBanks} from './tidal-banks.js?v=avon-tides-v03';
import {intermittent,paintIntermittent} from './intermittent.js?v=avon-tides-v03';
import {setup,clear,update} from './focus.js?v=avon-estuary21';
import {approachMasks,cutApproach} from './passages.js?v=avon-midford1';
// The terrain and mapped water share a single surface. Draw from verified vectors
// at the current scale, so there is no second mesh to float above a valley.
const categories={
  field:['Field','#d3ce97'],grass:['Grass','#a6bf89'],pasture:['Pasture','#b4c68e'],bush:['Scrub','#92ab74'],orchard:['Orchard','#a2b17b'],neighbourhood:['Residential land','#d6d1bd'],industrial:['Industrial','#c5c1b9'],retail:['Retail','#d3c7bb'],yard:['Yard','#cfc2ab'],campus:['Campus','#cfcab5'],park:['Park','#96b983'],allotment:['Allotment','#b3ba85'],sports:['Sports','#8eb47c'],garden:['Garden','#b4bd91'],sand:['Sand','#e1d4ad'],rock:['Rock','#b6aba1'],wetland:['Wetland','#92b6a0'],quarry:['Quarry','#c7b69f'],burial:['Burial ground','#b0bd9a'],court:['Sports or play surface','#a2ad86'],parking:['Parking','#b3ada4'],paving:['Paved area','#c5baab'],runway:['Runway','#98938a'],platform:['Platform','#bbafa2'],trail:['Trail','#baaa8d'],walk:['Pedestrian route','#c4b8a7'],cycle:['Cycleway','#a29f8a'],steps:['Steps','#a59580'],sidestreet:['Other road','#b3aa9c'],access:['Access road','#b3aaa0'],road:['Road','#918e89'],artery:['Main road','#827f7a'],motorway:['Motorway','#797775'],railbed:['Rail track bed','#817c76'],rail:['Railway','#514c4a'],
  trace:['Estimated brook centre','#803365'],
  eachannel:['EA open channel','#003566'],eaculvert:['EA culvert','#7749a1'],
  eabarrier:['EA control structure','#ac480b'],eagate:['EA control gate','#bd5b24'],
  eafish:['EA fish pass','#26654e'],eaoutlet:['EA outfall structure','#8c4f25'],
  facility:['Defra works position','#6a4c9f'],outfall:['Defra discharge point','#aa3352'],
  route:['OS flow link · surface unconfirmed','#365e79'],
  foreshore:['Intertidal ground','#acac87'],tideedge:['Tidal boundary','#665d46'],
  wood:['Woodland','#78a482'],river:['River','#1c81aa'],pond:['Open water','#368db0'],
  canal:['Canal','#3688a8'],tidal:['Tidal water','#33829f'],stream:['Mapped water line','#238abc'],
  brook:['Watercourse','#2688b0'],drain:['Ditch or drain','#558da3'],centreline:['OS flow link','#103e66'],connector:['OSM connection · snapped','#733d87'],
  culvert:['Covered reach','#86538b'],weir:['Weir or barrier','#f5af3e'],lock:['Lock or gate','#d9902a'],
  bridge:['Crossing','#bc8659'],well:['Spring or well','#156b9b'],waterworks:['Water infrastructure','#a46836'],
  pump:['Pump','#ac5139'],wastewater:['Wastewater works','#9f5039'],treatment:['Treatment basin','#926542']
};
const family={
  field:'parcels',grass:'parcels',pasture:'parcels',bush:'parcels',orchard:'parcels',neighbourhood:'parcels',industrial:'parcels',retail:'parcels',yard:'parcels',campus:'parcels',park:'parcels',allotment:'parcels',sports:'parcels',garden:'parcels',sand:'parcels',rock:'parcels',wetland:'parcels',quarry:'parcels',burial:'parcels',court:'parcels',parking:'streets',paving:'paths',runway:'streets',platform:'tracks',trail:'paths',walk:'paths',cycle:'paths',steps:'paths',sidestreet:'streets',access:'streets',road:'streets',artery:'streets',motorway:'streets',railbed:'tracks',rail:'tracks',
  trace:'trace',eachannel:'eachannel',eaculvert:'eaculvert',eabarrier:'eacontrol',eagate:'eacontrol',eafish:'eacontrol',eaoutlet:'eaoutlet',facility:'facility',outfall:'outfall',route:'route',wood:'wood',stream:'streams',brook:'streams',drain:'streams',centreline:'axis',connector:'axis',culvert:'culvert',
  foreshore:'foreshore',tideedge:'tideedge',river:'rivers',canal:'rivers',tidal:'rivers',pond:'ponds',bridge:'bridge',weir:'gates',lock:'gates',
  well:'supply',waterworks:'supply',pump:'pump',wastewater:'sewage',treatment:'sewage'};
const levels=[[-8,169,203,192],[8,186,210,183],[27,198,214,174],[56,212,218,175],[90,222,219,176],[130,226,211,171],[175,224,201,165],[240,226,210,194],[330,239,230,215]];
const tones=Array.from({length:721},(_,i)=>{
  const h=i/2-15;
  let n=1;while(n<levels.length-1&&h>levels[n][0])n++;
  const a=levels[n-1],b=levels[n],t=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0])));
  return [1,2,3].map(k=>a[k]+t*(b[k]-a[k]));
});
const kind=id=>id.slice(0,id.indexOf('_'));
const ref=id=>id.slice(id.indexOf('_')+1,id.lastIndexOf('_'));
const enabled=k=>document.querySelector('#layers [value="'+family[k]+'"]')?.checked!==false;
export function revealSourceLayer(kind){
  const box=document.querySelector('#layers [value="'+family[kind]+'"]');
  if(box&&!box.checked){
    box.checked=true;
    box.dispatchEvent(new Event('change',{bubbles:true}));
  }
}
const names={};
function visible(k){return names[k]??true}
let pondChecks={},compareLines=false;
function strokeMode(d,id){return lineMode(d,id,visible('river'),visible('brook'),compareLines)}
export function updateLayers(hydro){
  if(hydro?.pondChecks)pondChecks=hydro.pondChecks;
  for(const k in categories)names[k]=enabled(k);
  compareLines=document.querySelector('#layers [value="banklines"]')?.checked===true;
}
function pixels(d){
  const cn=document.createElement('canvas');
  cn.width=cn.height=501;
  const ctx=cn.getContext('2d'),im=ctx.createImageData(501,501),p=im.data;
  const z=d.z;
  const light=atob(d.edgeLight);
  if(light.length!==2004)throw Error('Invalid terrain border shading');
  for(let y=0,i=0;y<=500;y++) for(let x=0;x<=500;x++,i+=4){
    const k=(500-y)*501+x,h=z[k],a=tones[Math.min(720,Math.max(0,Math.round(h/10)+30))];
    const dx=(z[k+(x<500?1:0)]-z[k-(x?1:0)])/(x>0&&x<500?80:40);
    const dy=(z[k+(y?501:0)]-z[k-(y<500?501:0)])/(y>0&&y<500?80:40);
    // Adjacent tiles use the same centred derivative, even when loaded independently.
    const border=y===500?x:y===0?501+x:x===0?1002+500-y:x===500?1503+500-y:-1;
    const shade=border<0?Math.max(.55,Math.min(1.24,1+.52*(dx-dy)/Math.sqrt(.22+dx*dx+dy*dy))):light.charCodeAt(border)/200;
    p[i]=a[0]*shade;p[i+1]=a[1]*shade;p[i+2]=a[2]*shade;p[i+3]=255;
  }
  ctx.putImageData(im,0,0);
  return cn;
}
function render(canvas,d,window){
  const g=canvas.getContext('2d',{alpha:false}),size=canvas.width;
  g.setTransform(1,0,0,1,0,0);
  const ramp=pixels(d);
  const s=window?.density||size/1000;
  const left=window?.west??d.e,top=window?.north??(d.n+1000);
  g.drawImage(ramp,.5,.5,500,500,(d.e-left)*s,(top-d.n-1000)*s,1000*s,1000*s);
  ramp.width=ramp.height=0;

  const above=new Set([...d.decks.flatMap(([id,, ,other])=>[id,...other]),...(d.lifted||[])]);
  for(const id of d.crossingIDs||[])above.add(id);
  if(d.saltfordRaised){above.add('osm_w1286925466');above.add('osm_w1347093553')}
  if(d.nethamRaised){above.add('osm_w73895987');above.add('osm_w661118257')}
  if(d.nethamGates)for(const key of ['42682103','1538991938','1538991939','42682110','1527526518','1527526519'])above.add('osm_w'+key);
  const lifted=approachMasks(d);
  g.setTransform(s,0,0,-s,-left*s,top*s);
  g.lineCap='round';g.lineJoin='round';
  function trace(ring,close){
    for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i];if(i)g.lineTo(x,y);else g.moveTo(x,y);
    }
    if(close)g.closePath();
  }
  // Leave the approach visible right up to the edge of an installed strip.
  function excludeStrip(key){
    const lane=d.brook;
    const shape=lane?.approach?.includes(key)?lane.shape:lane?.roadKeys?.includes(key)?lane.carriageway:null;
    if(!shape)return false;
    g.save();g.beginPath();
    g.rect(d.e-2,d.n-2,1004,1004);
    trace(shape,true);g.clip('evenodd');
    return true;
  }
  function drawShape([id,ring,holes,col]){
    const k=kind(id);
    const key=ref(id),layer=family[k];
    if(!visible(k)||above.has(key)||key.startsWith('way_')&&above.has('osm_'+key.slice(4)))return;
    const strip=excludeStrip(key),mask=lifted.get(key);
    if(mask)cutApproach(g,d,mask);
    g.beginPath();trace(ring,true);for(const hole of holes)trace(hole,true);
    g.fillStyle=col;
    if(k==='canal'&&key==='osm_w177011614'){g.fillStyle='#749998';g.fill('evenodd');}else if(k==='weir'&&key==='osm_w48174917'){
      // Three interpreted lips clipped to the mapped Pulteney footprint.
      // The gate switch and the full source polygon remain the pick target.
      g.save();g.clip('evenodd');
      g.fillStyle='#559ca8';g.fill('evenodd');
      const lines=[[[-4767.178,-5134.983],[-4767.255,-5134.737],[-4767.411,-5134.246],[-4767.644,-5133.508],[-4767.955,-5132.526],[-4768.524,-5131.241],[-4769.352,-5129.654],[-4770.438,-5127.765],[-4771.781,-5125.575],[-4773.125,-5123.353],[-4774.469,-5121.101],[-4775.812,-5118.818],[-4777.155,-5116.504],[-4778.483,-5114.236],[-4779.795,-5112.013],[-4781.092,-5109.835],[-4782.373,-5107.703],[-4783.673,-5105.524],[-4784.992,-5103.298],[-4786.331,-5101.025],[-4787.688,-5098.706],[-4788.869,-5096.698],[-4789.875,-5095.002],[-4790.704,-5093.618],[-4791.357,-5092.547],[-4791.918,-5091.602],[-4792.387,-5090.784],[-4792.763,-5090.093],[-4793.047,-5089.529],[-4793.297,-5088.989],[-4793.513,-5088.474],[-4793.696,-5087.984],[-4793.844,-5087.519],[-4793.949,-5087.047],[-4794.01,-5086.567],[-4794.027,-5086.08],[-4794.001,-5085.586],[-4793.954,-5085.118],[-4793.887,-5084.677],[-4793.799,-5084.262],[-4793.692,-5083.873],[-4793.56,-5083.524],[-4793.405,-5083.215],[-4793.226,-5082.945],[-4793.023,-5082.715],[-4792.787,-5082.503],[-4792.519,-5082.308],[-4792.219,-5082.131],[-4791.886,-5081.972],[-4791.546,-5081.833],[-4791.2,-5081.715],[-4790.847,-5081.618],[-4790.487,-5081.542],[-4790.095,-5081.483],[-4789.669,-5081.441],[-4789.21,-5081.417],[-4788.719,-5081.41],[-4788.183,-5081.419],[-4787.603,-5081.445],[-4786.978,-5081.488],[-4786.31,-5081.547],[-4785.669,-5081.639],[-4785.057,-5081.765],[-4784.472,-5081.925],[-4783.915,-5082.118],[-4783.048,-5082.482],[-4781.869,-5083.015],[-4780.379,-5083.719],[-4778.578,-5084.594],[-4776.768,-5085.479],[-4774.947,-5086.373],[-4773.117,-5087.278],[-4771.277,-5088.193],[-4769.455,-5089.146],[-4767.651,-5090.135],[-4765.865,-5091.161],[-4764.096,-5092.224],[-4762.335,-5093.283],[-4760.581,-5094.339],[-4758.835,-5095.391],[-4757.096,-5096.44],[-4755.791,-5097.226],[-4754.922,-5097.751],[-4754.487,-5098.013]],[[-4766.171,-5134.949],[-4766.219,-5134.709],[-4766.316,-5134.229],[-4766.462,-5133.509],[-4766.655,-5132.549],[-4767.121,-5131.295],[-4767.858,-5129.746],[-4768.867,-5127.904],[-4770.148,-5125.767],[-4771.412,-5123.646],[-4772.658,-5121.541],[-4773.888,-5119.453],[-4775.1,-5117.38],[-4776.28,-5115.37],[-4777.427,-5113.423],[-4778.541,-5111.54],[-4779.623,-5109.72],[-4780.736,-5107.844],[-4781.878,-5105.914],[-4783.051,-5103.928],[-4784.254,-5101.888],[-4785.275,-5100.158],[-4786.112,-5098.738],[-4786.768,-5097.63],[-4787.24,-5096.832],[-4787.649,-5096.096],[-4787.993,-5095.423],[-4788.274,-5094.812],[-4788.49,-5094.264],[-4788.693,-5093.717],[-4788.883,-5093.172],[-4789.061,-5092.628],[-4789.226,-5092.085],[-4789.35,-5091.564],[-4789.431,-5091.066],[-4789.471,-5090.589],[-4789.47,-5090.134],[-4789.448,-5089.711],[-4789.407,-5089.318],[-4789.346,-5088.955],[-4789.266,-5088.624],[-4789.161,-5088.311],[-4789.033,-5088.017],[-4788.881,-5087.74],[-4788.705,-5087.483],[-4788.482,-5087.233],[-4788.212,-5086.991],[-4787.896,-5086.758],[-4787.533,-5086.532],[-4787.179,-5086.348],[-4786.834,-5086.206],[-4786.498,-5086.107],[-4786.171,-5086.048],[-4785.809,-5086.012],[-4785.412,-5085.996],[-4784.98,-5086.002],[-4784.513,-5086.029],[-4783.981,-5086.08],[-4783.384,-5086.155],[-4782.722,-5086.253],[-4781.995,-5086.376],[-4781.3,-5086.513],[-4780.639,-5086.664],[-4780.011,-5086.829],[-4779.417,-5087.008],[-4778.658,-5087.281],[-4777.735,-5087.65],[-4776.649,-5088.113],[-4775.399,-5088.671],[-4774.098,-5089.275],[-4772.747,-5089.926],[-4771.346,-5090.622],[-4769.894,-5091.365],[-4768.462,-5092.12],[-4767.051,-5092.886],[-4765.661,-5093.664],[-4764.29,-5094.453],[-4762.853,-5095.331],[-4761.348,-5096.299],[-4759.776,-5097.356],[-4758.137,-5098.503],[-4756.907,-5099.363],[-4756.088,-5099.936],[-4755.678,-5100.223]],[[-4765.164,-5134.915],[-4765.183,-5134.681],[-4765.222,-5134.212],[-4765.279,-5133.51],[-4765.355,-5132.572],[-4765.717,-5131.349],[-4766.364,-5129.839],[-4767.297,-5128.042],[-4768.514,-5125.96],[-4769.698,-5123.939],[-4770.848,-5121.982],[-4771.963,-5120.087],[-4773.045,-5118.255],[-4774.077,-5116.504],[-4775.059,-5114.833],[-4775.991,-5113.244],[-4776.874,-5111.736],[-4777.798,-5110.164],[-4778.764,-5108.529],[-4779.771,-5106.831],[-4780.82,-5105.07],[-4781.68,-5103.618],[-4782.35,-5102.475],[-4782.832,-5101.641],[-4783.124,-5101.117],[-4783.38,-5100.59],[-4783.6,-5100.062],[-4783.784,-5099.531],[-4783.932,-5098.999],[-4784.088,-5098.445],[-4784.253,-5097.869],[-4784.427,-5097.271],[-4784.609,-5096.651],[-4784.751,-5096.082],[-4784.853,-5095.564],[-4784.916,-5095.098],[-4784.939,-5094.683],[-4784.943,-5094.303],[-4784.927,-5093.959],[-4784.893,-5093.649],[-4784.84,-5093.375],[-4784.763,-5093.098],[-4784.661,-5092.818],[-4784.536,-5092.536],[-4784.387,-5092.25],[-4784.176,-5091.963],[-4783.905,-5091.675],[-4783.573,-5091.385],[-4783.179,-5091.093],[-4782.811,-5090.864],[-4782.467,-5090.698],[-4782.148,-5090.595],[-4781.854,-5090.555],[-4781.523,-5090.541],[-4781.155,-5090.551],[-4780.75,-5090.587],[-4780.308,-5090.648],[-4779.78,-5090.74],[-4779.166,-5090.864],[-4778.466,-5091.019],[-4777.68,-5091.205],[-4776.932,-5091.386],[-4776.222,-5091.562],[-4775.551,-5091.732],[-4774.918,-5091.897],[-4774.268,-5092.081],[-4773.602,-5092.284],[-4772.919,-5092.507],[-4772.219,-5092.748],[-4771.429,-5093.072],[-4770.547,-5093.478],[-4769.574,-5093.967],[-4768.51,-5094.537],[-4767.469,-5095.094],[-4766.451,-5095.637],[-4765.456,-5096.166],[-4764.484,-5096.682],[-4763.37,-5097.379],[-4762.115,-5098.259],[-4760.717,-5099.321],[-4759.178,-5100.566],[-4758.024,-5101.5],[-4757.254,-5102.122],[-4756.869,-5102.433]]];
      for(const path of lines){
        g.beginPath();trace(path,false);
        for(const [color,width] of [['#326b79',1.15],['#87babd',.89],['#dae9db',.46]]){
          g.lineWidth=width;g.strokeStyle=color;g.stroke();
        }
      }
      g.restore();
    }else if(k==='pond'&&Object.hasOwn(pondChecks,ref(id))){
      // World-anchored strokes continue across a kilometre boundary.
      // Keep relief visible where the mapped footprint and DTM disagree.
      g.save();g.clip('evenodd');g.fillStyle='#4a92a6';g.globalAlpha=.35;
      g.fillRect(d.e,d.n,1000,1000);
      g.globalAlpha=.75;g.strokeStyle='#25637a';g.lineWidth=1.45;
      g.beginPath();
      for(let q=Math.floor((d.e+d.n)/12)*12;q<=d.e+d.n+2012;q+=12){
        g.moveTo(d.e-1,q-d.e+1);g.lineTo(d.e+1001,q-d.e-1001);
      }
      g.stroke();g.restore();
    }else if(k==='pond'&&Object.hasOwn(intermittent,key)){
      paintIntermittent(g,ring);
    }else if(layer==='parcels'){
      g.globalAlpha=.68;g.fill('evenodd');g.globalAlpha=1;
    }else if(layer==='streets'||layer==='paths'||layer==='tracks'){
      g.globalAlpha=layer==='paths'?.86:.93;g.fill('evenodd');g.globalAlpha=1;
    }else if(k==='wood'){
      g.globalAlpha=.55;g.fill('evenodd');g.globalAlpha=1;
    }else if(['wastewater','waterworks','pump'].includes(k)) {
      g.globalAlpha=.48;g.fill('evenodd');g.globalAlpha=1;
      g.strokeStyle=col;g.lineWidth=Math.max(1.2,1.25/s);g.stroke();
    }else g.fill('evenodd');
    if(mask)g.restore();
    if(strip)g.restore();
  }
  const travel=[],other=[];
  for(const entry of d.shapes){
    const k=kind(entry[0]),layer=family[k];
    if(layer==='parcels')drawShape(entry);
    else if(layer==='streets'||layer==='paths'||layer==='tracks')travel.push(entry);
    else if(k!=='bridge')other.push(entry);
  }
  for(const entry of other)if(kind(entry[0])==='wood')drawShape(entry);
  paintSoil(g,d);
  // Clip polygons can end precisely on a tile edge. Stroke only genuine sides.
  if(visible('road')&&visible('walk')&&s>=1.02){
    g.strokeStyle='#d4c6b2';g.lineWidth=2.75;
    for(const [id,ring,holes]of travel){
      const key=ref(id);
      if(!d.sources[key]?.[4]||above.has(key)||above.has('osm_'+key.slice(4)))continue;
      const strip=excludeStrip(key),hidden=lifted.get(key);if(hidden)cutApproach(g,d,hidden);
      g.beginPath();
      for(const loop of [ring,...holes])for(let i=0;i<loop.length;i++){
        const [x,y]=loop[i],[X,Y]=loop[(i+1)%loop.length];
        if((x===X&&(x===d.e||x===d.e+1000))||(y===Y&&(y===d.n||y===d.n+1000)))continue;
        g.moveTo(x,y);g.lineTo(X,Y);
      }
      g.stroke();if(hidden)g.restore();if(strip)g.restore();
    }
  }
  for(const entry of travel)drawShape(entry);
  // Keep the draped approaches on each bank when a shorter bridge replaces
  // a longer plan. Use the same layer switch as the source road.
  if(visible('motorway'))for(const [,ring,col] of d.crossingApproaches||[]){
    g.beginPath();trace(ring,true);g.fillStyle=col;
    g.globalAlpha=.93;g.fill('evenodd');g.globalAlpha=1;
  }
  for(const entry of other)if(kind(entry[0])!=='wood')drawShape(entry);
  // Individual survey marks are drawn later, on top of the bank symbols.
  if(d.banks?.length&&showBanks())drawBanks(g,d.banks);
  // Some water polygons stop on either side of a mapped bridge deck.
  // Paint only the narrow inferred gaps, on the existing height field,
  // with the same layer switches as the neighbouring mapped water.
  for(const [layer,rings] of d.crossingFill||[]){
    if(!visible(layer))continue;
    g.beginPath();for(const ring of rings)trace(ring,true);
    g.fillStyle=layer==='river'?'#1c81aa':layer==='foreshore'?'#acac87':'#347e99';g.fill('evenodd');
  }
  if(d.brookBanks?.length&&showJoins())paintJoins(g,d.brookBanks,s);
  // The blue strip is the illustrative EA centre, including the unmapped
  // bank-to-bank break. Draw it on the active relief before the axes.
  if(d.brook&&visible('brook')){
    g.beginPath();trace(d.brook.line,false);
    g.strokeStyle='#247e9f';g.lineWidth=1.55;g.stroke();
  }
  if(d.camOutline){
    g.save();g.beginPath();trace(d.camOutline,true);
    g.strokeStyle='#ffe38a';g.lineWidth=Math.max(.18,1.75/s);
    g.setLineDash([Math.max(.67,4/s),Math.max(.38,2/s)]);g.stroke();g.restore();
  }
  function line([id,points]){
    const k=kind(id);
    // Only suppress the individual gap segment between the same two bank
    // polygons. The original line is still queryable and returns with the plan.
    if(!visible(k)||above.has(ref(id))||id===d.brook?.ignore)return;
    const values=d.sources[ref(id)];
    if(!values||!categories[k])throw Error('Uncatalogued layer '+id);
    const w=values[2];
    g.beginPath();trace(points,false);
    if(k==='brook'){
      const mode=strokeMode(d,id);
      if(mode==='off')return;
      if(mode==='compare'){paintAlignment(g,d.bankLines[id],s);return}
    }
    g.strokeStyle=categories[k][1];
    g.lineWidth=Math.max(k==='centreline' ? .8 : w||1.7,(k==='centreline'?1.25:1.45)/s);
    if(k==='trace'){g.lineWidth=Math.max(1.15,1.9/s);g.setLineDash([Math.max(8,6/s),Math.max(2,2.5/s)])}
    if(k==='tideedge'){
      const low=values[1]==='Low Water Mark';
      g.strokeStyle=low?'#14496a':'#634623';g.lineWidth=Math.max(.8,1.6/s);
      if(low)g.setLineDash([5,3]);
    }
    if(k==='culvert')g.setLineDash([5,4]);
    if(k==='eaculvert'){g.lineWidth=Math.max(2.5,2/s);g.setLineDash([Math.max(5,5/s),Math.max(3,3/s)])}
    if(k==='eachannel'){g.lineWidth=Math.max(.85,1.35/s);g.setLineDash([Math.max(7,5/s),Math.max(3,2/s)])}
    if(k==='eabarrier')g.lineWidth=Math.max(2.8,2.2/s);
    if(k==='route'){if(visible('centreline'))return;g.setLineDash([Math.max(3,4/s),Math.max(2,2.5/s)]);}
    if(k==='bridge'&&d.camYear&&ref(id)==='osm_w1082556578'){
      // Leave the ground visible. This is the mapped axis without a deck or surveyed width.
      g.save();g.lineCap='butt';
      g.lineWidth=Math.max(.84,3.5/s);g.strokeStyle='#644d39';g.stroke();
      g.lineWidth=Math.max(.42,1.9/s);g.strokeStyle='#fff0ce';
      g.setLineDash([Math.max(.9,5/s),Math.max(.55,2.5/s)]);g.stroke();g.restore();
      return;
    }
    if(k==='bridge'){
      g.strokeStyle='#7b6048';g.lineWidth+=1.2;g.stroke();g.lineWidth-=1.2;g.strokeStyle='#efd8ae';
    }
    if(k==='weir'||k==='lock')g.lineWidth=Math.max(2.6,2/s);
    g.stroke();g.setLineDash([]);
  }
  for(const entry of d.paths)if(!['bridge','centreline','connector','weir','lock'].includes(kind(entry[0])))line(entry);
  for(const entry of d.shapes)if(kind(entry[0])==='bridge')drawShape(entry);
  for(const k of ['bridge','centreline','connector','weir','lock'])for(const entry of d.paths)if(kind(entry[0])===k)line(entry);
  if(document.getElementById('borderLayer').checked){
    g.strokeStyle='rgba(27,91,72,.58)';g.lineWidth=1.05/s;
    for(const ln of d.borders){g.beginPath();trace(ln,false);g.stroke()}
  }
  if(document.getElementById('gridLayer').checked){
    g.strokeStyle='rgba(33,71,65,.43)';g.lineWidth=1.3/s;
    g.strokeRect(d.e,d.n,1000,1000);
  }
  for(const [id,x,y] of d.sites){
    const k=kind(id);if(!visible(k))continue;
    g.beginPath();
    if(k==='facility'||k==='outfall'){
      const r=Math.max(3.4,4.1/s);
      if(k==='facility')g.rect(x-r,y-r,2*r,2*r);
      else{g.moveTo(x,y+r*1.35);g.lineTo(x+r*1.35,y);g.lineTo(x,y-r*1.35);g.lineTo(x-r*1.35,y);g.closePath()}
    }else if(k==='eaoutlet'){
      const r=Math.max(3,3.5/s);
      g.moveTo(x,y+r);g.lineTo(x+r,y-r);g.lineTo(x-r,y-r);g.closePath();
    }else g.arc(x,y,Math.max(2.1,2.6/s),0,Math.PI*2);
    g.fillStyle=categories[k][1];g.fill();g.strokeStyle='#fffceb';g.lineWidth=.8/s;g.stroke();
  }
}
export function drapedMaterial(T,d){
  const el=document.createElement('canvas');
  el.width=el.height=d.spacing===2?2048:d.spacing===4?1024:d.spacing===10?512:256;
  render(el,d);
  const map=new T.CanvasTexture(el);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  // Common neutral normal preserves the field hillshade across LOD edges and
  // lets displaced roofs, trees and structures cast onto the same terrain.
  const m=new T.MeshLambertMaterial({map,color:0xeceff2,side:T.DoubleSide});
  m.userData.drape=d;
  if(d.spacing===2)setup(T,m);
  return m;
}
export function updateFocus(T,m,x,y,span){update(T,m,x,y,span,render)}
export function repaint(m){
  const focus=m?.userData?.focus;
  if(focus?.view){render(focus.close.value.image,m.userData.drape,focus.view);focus.close.value.needsUpdate=true}
  if(m?.userData?.drape){render(m.map.image,m.userData.drape);m.map.needsUpdate=true;}
}
export function freeDrape(m){
  if(m?.userData?.span){m.dispose();return}
  if(!m?.userData?.drape)return;
  clear(m);
  const image=m.map.image;m.map.dispose();image.width=image.height=0;
  delete m.userData.drape;m.dispose();
}
export function datum(d,x,y){
  const a=Math.min(499.999999,Math.max(0,(x-d.e)*.5)),b=Math.min(499.999999,Math.max(0,(y-d.n)*.5));
  const i=Math.floor(a),j=Math.floor(b),p=i+j*501,u=a-i,v=b-j,z=d.z;
  return .05*((z[p]*(1-u)+z[p+1]*u)*(1-v)+(z[p+501]*(1-u)+z[p+502]*u)*v);
}
function pointDistance(x,y,pts){
  let best=Infinity;
  for(let i=1;i<pts.length;i++){
    const [a,b]=pts[i-1],[u,v]=pts[i],dx=u-a,dy=v-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
    best=Math.min(best,Math.hypot(x-a-t*dx,y-b-t*dy));
  }
  return best;
}
function inside(x,y,p){
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[u,v]=p[j];
    if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)hit=!hit;
  }
  return hit;
}
function showJoins(){
  return visible('river')&&document.querySelector('#layers [value="banks"]')?.checked===true;
}
function showBanks(){
  return visible('foreshore')&&document.querySelector('#layers [value="banks"]')?.checked===true;
}
// A survey-mask pixel may also occur when the comparison stroke is hidden.
export function nearAlignment(d,x,y){
  if(!d.bankLines||!Object.keys(d.bankLines).length)return;
  for(const [id,pts]of d.paths){
    const row=d.bankLines[id];
    if(row&&pointDistance(x,y,pts)<=d.sources[ref(id)][2]*.5+Math.SQRT1_2)return row.key;
  }
}
export function identify(d,x,y,tolerance,span){
  const matches=new Set();
  for(const [id,a,b] of d.sites)if(visible(kind(id))&&Math.hypot(a-x,b-y)<=tolerance+(['facility','outfall'].includes(kind(id))?5:2.5))matches.add(id);
  for(const [id,pts] of d.paths)if(visible(kind(id))&&!(kind(id)==='brook'&&strokeMode(d,id)==='off')&&!(kind(id)==='route'&&visible('centreline'))&&pointDistance(x,y,pts)<=tolerance+d.sources[ref(id)][2]*.5)matches.add(id);
  for(const [id,ring,holes] of d.shapes)if(visible(kind(id))&&inside(x,y,ring)&&!holes.some(p=>inside(x,y,p)))matches.add(id);
  if(span&&visible('bridge')&&!Array.from(matches).some(id=>ref(id)===span))matches.add('bridge_'+span+'_pick');
  const candidates=(d.crossingFill||[]).filter(([layer,[outer,...holes]])=>
    visible(layer)&&inside(x,y,outer)&&!holes.some(p=>inside(x,y,p)));
  const inferred=candidates.slice(-1).map(([layer,,refs])=>({
    title:layer==='river'?'Inferred river under the viaduct':layer==='foreshore'?'Inferred intertidal ground':'Inferred tidal water',
    provider:(layer==='river'?'OS and OpenStreetMap · ':'Adjacent OS polygons · ')+refs.join(' · '),style:'Display under the bridge. No depth or stage measured.',code:'fit_crossing'
  }));
  if(d.brookBanks?.length&&showJoins())for(const row of d.brookBanks){
    if(inside(x,y,row.ring))inferred.push(joinRecord(row));
  }
  if(d.banks?.length&&showBanks())for(const p of d.banks){
    if(inside(x,y,p.ring))inferred.push(bankResult(p));
  }
  if(visible('motorway'))for(const [code,ring] of d.crossingApproaches||[]){
    if(inside(x,y,ring))inferred.push({title:'Fitted road approach',provider:'OpenStreetMap · '+code,
      style:'Mapped alignment with an inferred taper to the deck.',code:'fit_approach'});
  }
  return inferred.concat([...matches].map(id=>{
    const k=kind(id),code=ref(id),[name,style,width,v]=d.sources[code];
    const [source,raw]=code.split('_');
    const title=(name?name+' · ':'')+(code==='osm_w177011614'?'Glazed dry dock':categories[k][0]);
    const provider=source==='fit'?'Inferred from OS mapped banks · '+code:source==='ea'?'EA AIMS '+raw:source==='defra'?'Defra · '+code.slice(6):['osm','way','area'].includes(source)?'OSM '+raw+' v'+v:(source==='or'?'OS Open Rivers ':'OS OpenMap Local ')+raw.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5');
    const lineKey=k==='brook'?d.bankLines?.[id]?.key:null;
    if(lineKey)return {title:name+' · near-bank OSM line',provider,style,code,fragment:id,lineKey};
    return {title,provider,style,code,fragment:id};
  }));
}

// Crossing estimates. A separate narrow deck leaves the channel visible below it.
export function spanMesh(T,d){
  const positions=[],colors=[],ids=[];
  const top=new T.Color(0xe9d5ad),edge=new T.Color(0x85664f);
  function face(a,b,c,col,id){
    positions.push(...a,...b,...c);ids.push(id);
    for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b);
  }
  for(const [id,xyz,tri,,,edgeDepth,road] of d.decks){
    const paint=road?new T.Color(road[3]):top,fascia=road?paint.clone().multiplyScalar(.55):edge;
    const pt=i=>xyz.slice(3*i,3*i+3);
    const sides=new Map();
    for(let f=0;f<tri.length;f+=3){
      const a=tri[f],b=tri[f+1],c=tri[f+2];
      face(pt(a),pt(b),pt(c),paint,id);
      for(const [v,w] of [[a,b],[b,c],[c,a]]){
        const key=Math.min(v,w)+'_'+Math.max(v,w);
        if(!sides.delete(key))sides.set(key,[v,w]);
      }
    }
    for(const [u,v] of sides.values()){
      const a=pt(u),b=pt(v),c=pt(v),q=pt(u);
      if([0,1].some(k=>Math.abs(a[k])===500&&a[k]===b[k]))continue;
      if(!(edgeDepth>0&&edgeDepth<=.45))throw Error('Invalid illustrative edge');
      c[2]-=edgeDepth;q[2]-=edgeDepth;
      face(a,b,c,fascia,id);face(a,c,q,fascia,id);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  m.userData.span=true;
  const mesh=new T.Mesh(g,m);
  mesh.userData.ids=ids;mesh.visible=visible('bridge');
  return mesh;
}

// A row of eight lattice columns has a contiguous run of triangle indices.
// Intersect only runs crossed by the local ray. Every candidate uses the actual
// drawn vertices, including the extra half-metre centres on steep ground.
// A ray exactly on the edge between two faces can round outside both.
// Reconstruct the intersection in tile coordinates and allow 10 nm in plan.
// All relief triangles have positive, non-zero projected area.
function onTerrainEdge(ray,a,b,c,p){
  const x1=b.x-a.x,y1=b.y-a.y,z1=b.z-a.z;
  const x2=c.x-a.x,y2=c.y-a.y,z2=c.z-a.z;
  const nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;
  const d=ray.direction,u=ray.origin,den=nx*d.x+ny*d.y+nz*d.z;
  if(!nz||Math.abs(den)<1e-12)return false;
  const t=((a.x-u.x)*nx+(a.y-u.y)*ny+(a.z-u.z)*nz)/den;
  if(t<0)return false;
  ray.at(t,p);
  const x=p.x-a.x,y=p.y-a.y,sign=Math.sign(nz);
  return sign*(x*y2-y*x2)>=-1e-8*Math.hypot(x2,y2)&&
    sign*(x1*y-y1*x)>=-1e-8*Math.hypot(x1,y1)&&
    sign*((x2-x1)*(y-y1)-(y2-y1)*(x-x1))>=-1e-8*Math.hypot(x2-x1,y2-y1);
}
export function pickTerrain(T,scan,meshes){
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3();
  const inv=new T.Matrix4(),ray=new T.Ray();
  let best;
  for(const obj of meshes){
    const data=obj.material.userData.drape;
    if(!data?.runs){
      const h=scan.intersectObject(obj,false)[0];
      if(h&&(!best||h.distance<best.distance))best=h;
      continue;
    }
    inv.copy(obj.matrixWorld).invert();
    ray.copy(scan.ray).applyMatrix4(inv);
    const u=ray.origin,d=ray.direction;
    let lo=0,hi=Infinity;
    function clip(x,v,min,max){
      if(Math.abs(v)<1e-12)return x>=min&&x<=max;
      const t=(min-x)/v,w=(max-x)/v;
      lo=Math.max(lo,Math.min(t,w));hi=Math.min(hi,Math.max(t,w));
      return lo<=hi+1e-9;
    }
    if(!clip(u.z,d.z,data.minimum-.01,data.maximum+.01)||
       !clip(u.x,d.x,-500.000001,500.000001)||!clip(u.y,d.y,-500.000001,500.000001))continue;
    const s=data.spacing,n=1000/s,width=Math.ceil(n/8);
    const ys=500+u.y+lo*d.y,ye=500+u.y+hi*d.y;
    const start=Math.max(0,Math.floor((Math.min(ys,ye)-1e-6)/s));
    const stop=Math.min(n-1,Math.floor((Math.max(ys,ye)+1e-6)/s));
    const {index,attributes}=obj.geometry,vertices=attributes.position.array,tri=index.array;
    const initial=lo,finish=hi;
    for(let row=start;row<=stop;row++){
      lo=initial;hi=finish;
      if(!clip(u.y+500,d.y,row*s-1e-6,(row+1)*s+1e-6))continue;
      const xs=500+u.x+lo*d.x,xe=500+u.x+hi*d.x;
      const left=Math.max(0,Math.floor((Math.min(xs,xe)-1e-6)/(8*s)));
      const right=Math.min(width,1+Math.floor((Math.max(xs,xe)+1e-6)/(8*s)));
      const limit=data.runs[row*width+right];
      for(let i=data.runs[row*width+left];i<limit;i+=3){
        a.fromArray(vertices,tri[i]*3);b.fromArray(vertices,tri[i+1]*3);c.fromArray(vertices,tri[i+2]*3);
        if(!ray.intersectTriangle(a,b,c,false,p)&&!onTerrainEdge(ray,a,b,c,p))continue;
        p.applyMatrix4(obj.matrixWorld);
        const distance=p.distanceTo(scan.ray.origin);
        if(distance<scan.near||distance>scan.far||best&&distance>=best.distance)continue;
        best={point:p.clone(),object:obj,distance,faceIndex:i/3};
      }
    }
  }
  return best;
}
