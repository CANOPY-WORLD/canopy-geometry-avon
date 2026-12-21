// National Soil Map for England and Wales. Public Data. See sources.html#soils.
// These are labels at cell centres, never a numerical interpolation of soil types.
export const soilIndex={"path":"soil/index.json.gz","sha":"3b54b58ebba84f38ccbd75f5eb9974e17bcccb20f812f5f32352cd5b3940d05d","bytes":347440,"packed":111547,"gzip":true};
export const groups={
  0:['No classification','#a2a6a7'],
  3:['Lithomorphic','#ebbe6e'],
  4:['Pelosols','#bd7758'],
  5:['Brown soils','#da9d77'],
  6:['Podzolic','#c099bd'],
  7:['Surface-water gleys','#6bada0'],
  8:['Groundwater gleys','#759bcb'],
  9:['Mapped lake','#305773']
};
export function origin(id){
  const [,x,y]=id.split('_');
  return [376000+1000*Number(x),166000+1000*Number(y)];
}
export function atGrid(e,n,step){
  if(![1,10,50].includes(step)||!Number.isFinite(e)||!Number.isFinite(n))throw Error('Invalid Avon soil point');
  const id='b_'+(Math.floor(e/1000)-376)+'_'+(Math.floor(n/1000)-166),[w,s]=origin(id);
  // Cells include their west and south edges. Files run from north to south.
  const size=1000/step,x=Math.floor((e-w)/step),y=Math.floor((n-s)/step);
  return {id,offset:(size-y-1)*size+x,e:w+(x+.5)*step,n:s+(y+.5)*step};
}
export function catalogue(value){
  const {tiles,units,files,format,crs}=value;
  if(format!=='AS1'||crs!==27700||Object.keys(tiles).length!==2383||units.length!==76||
     new Set(units.slice(1).map(u=>u[0])).size!==52||new Set(units.slice(1).map(u=>u[1])).size!==75)
    throw Error('Unrecognised Avon soil release');
  const positions=files.map(()=>0);
  for(const f of files){
    if(!/^soil\/(?:50m|10m|1m-[0-3]-[0-3])\.runs\.gz$/.test(f.path)||!f.binary||!f.gzip||
      !Number.isInteger(f.bytes)||f.bytes<=0||f.bytes%4||!(/^[0-9a-f]{64}$/).test(f.sha))throw Error('Soil descriptor');
  }
  for(const [id,tile]of Object.entries(tiles)){
    if(!/^b_-?\d+_-?\d+$/.test(id)||!(tile.area>0&&tile.area<=1e6)||
       Math.abs(tile.parts.reduce((sum,p)=>sum+p[1],0)-tile.area)>.001)throw Error('Soil boundary');
    for(const step of [50,10,1]){
      const [f,a,n]=tile[step];
      if(!files[f]?.path.startsWith('soil/'+step+'m')||a!==positions[f]||!Number.isInteger(n)||n<1)throw Error('Soil tile address');
      positions[f]+=n;
    }
  }
  if(files.some((f,i)=>positions[i]*4!==f.bytes))throw Error('Incomplete soil file');
  return value;
}
export function readRuns(meta,id,step,binary){
  const [file,start,n]=meta.tiles[id][step];
  if(binary.byteLength!==meta.files[file].bytes)throw Error('Truncated soil grid');
  const view=new DataView(binary,4*start,4*n),runs=new Uint32Array(n);
  let end=0,quarters=0;
  for(let i=0;i<n;i++){
    const word=view.getUint32(i*4,true),code=word&127,cover=(word>>7)&7,stop=word>>>10;
    if(stop<=end||stop>(1000/step)**2||code>=meta.units.length||cover>4||
       (!cover&&code)||(step===1&&cover&&cover!==4))throw Error('Malformed classification');
    quarters+=(stop-end)*cover;
    runs[i]=word;end=stop;
  }
  if(end!==(1000/step)**2||quarters*step*step!==4*meta.tiles[id].area)throw Error('Invalid soil coverage');
  return runs;
}
export function classify(runs,index){
  if(!Number.isInteger(index)||index<0||index>=(runs[runs.length-1]>>>10))throw Error('Point outside soil tile');
  let left=0,right=runs.length-1;
  while(left<right){
    const mid=(left+right)>>>1;
    if((runs[mid]>>>10)<=index)left=mid+1;
    else right=mid;
  }
  return {code:runs[left]&127,pct:((runs[left]>>7)&7)*25};
}
export function raster(meta,runs,step,band){
  if(!['musid','symbol','cover'].includes(band))throw Error('Soil field');
  const result=new Uint32Array((1000/step)**2);
  let start=0;
  for(const r of runs){
    const i=r&127,value=band==='cover'?25*((r>>7)&7):band==='symbol'?i:i===0?0:meta.units[i][0];
    result.fill(value,start,r>>>10);start=r>>>10;
  }
  if(start!==result.length)throw Error('Soil tile is incomplete');
  return result;
}
export function ascii(meta,id,runs,step,band){
  const values=raster(meta,runs,step,band),[w,s]=origin(id),size=1000/step;
  const result=['ncols '+size,'nrows '+size,'xllcorner '+w,'yllcorner '+s,'cellsize '+step,
    'NODATA_value '+(band==='cover'?-1:0)];
  for(let i=0;i<values.length;i+=size)result.push(values.subarray(i,i+size).join(' '));
  return result.join('\n')+'\n';
}
