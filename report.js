import {verified} from './source.js?v=avon-atlas-e51129ece9-v02';
// These are dated reporting locations. The provider's coordinates stay independent of OSM site outlines.
function worksLink(panel){
  const link=document.createElement('a');
  link.dataset.works='bristol_works';
  link.href='#place-bristol_works';
  link.textContent='Explore the Avonmouth model · historic surveys';
  panel.append(link);
}
export function renderReport(parent,id,catalogue){
  const group=catalogue?.records;
  if(!group)return;
  if(!Object.hasOwn(group,id)){
    if(!Object.hasOwn(catalogue.byOutline,id))return;
    const key=catalogue.byOutline[id],report=group[key],panel=document.createElement('div');
    panel.className='reported-site';
    const back=document.createElement('a'),context=document.createElement('small');
    back.dataset.comparison=key;
    back.href='#source-'+key;
    back.textContent='Compare Defra point · '+report.plantName;
    context.textContent='Nearest outline comparison only. Site identity is unconfirmed.';
    panel.append(back,context);
    if(id==='osm_w333141828'&&report.plant==='UKENSW_WXW_TP000004')worksLink(panel);
    parent.append(panel);return;
  }
  const entry=group[id],plant=entry.type==='facility';
  const info=document.createElement('div');
  info.className='reported-site';
  const title=document.createElement('strong');
  info.dataset.record=entry.id;
  info.dataset.basin=entry.inCatchment?'inside':'outside';
  title.textContent=(plant?'Treatment works':'Discharge point')+' · 2022 and 2024';
  info.append(title);
  function line(text){
    const s=document.createElement('small');s.textContent=text;info.append(s);
  }
  line(entry.plantName+' · '+entry.id);
  line(entry.inCatchment?'Inside the catchment':'Outside the catchment · shown for context');
  if(!plant)line('Receiver as reported · '+entry.reported);
  if(entry.waterBody)line('Water body in 2022 · '+entry.waterBody);
  line('Reported position. No discharge event or pollutant load is implied.');
  if(entry.partnerAvailable){
    const anchor=document.createElement('a');
    anchor.href='#source-defra_'+entry.partner;
    anchor.textContent=plant?'Show reported discharge point':'Show associated works';
    anchor.dataset.partner=entry.partner;
    info.append(anchor);
  }else line('Linked record outside this stage · '+entry.partner);
  if(entry.plant==='UKENSW_WXW_TP000004')worksLink(info);
  if(plant&&entry.outline){
    const plan=entry.outline,list=document.createElement('details'),label=document.createElement('summary');
    const metres=plan.metres.toFixed(2)+' m';
    label.textContent=plan.inside?'Inside a mapped works outline':(plan.metres>25?'Review · ':'')+metres+' from nearest outline';
    list.className='outline-comparison';list.append(label);
    const hint=document.createElement('small');
    hint.textContent='Distance to the mapped area. The nearest outline may describe a different site.';
    list.append(hint);
    if(plan.sources.length>1){
      const tie=document.createElement('small');
      tie.textContent='Two overlapping outlines are equally near. Both source IDs are retained.';
      list.append(tie);
    }
    for(const uid of plan.sources){
      const link=document.createElement('a');
      link.href='#source-'+uid;link.dataset.outline=uid;
      link.textContent='Inspect OSM outline · '+uid;
      list.append(link,document.createElement('br'));
    }
    info.append(list);
  }
  if(!plant&&entry.nearby?.length){
    const list=document.createElement('details'),label=document.createElement('summary');
    label.textContent='Compare nearby OS links ('+entry.nearby.length+')';
    list.append(label);
    const help=document.createElement('small');
    help.textContent='Straight-line distances from the reported point. Proximity does not establish a receiving water or a discharge path.';
    list.append(help);
    for(const v of entry.nearby){
      const a=document.createElement(v.available?'a':'small');
      a.textContent=(v.name||'Unnamed OS watercourse')+' · '+v.metres.toFixed(1)+' m · '+v.id.slice(-6)+(v.available?'':' · outside view');
      if(v.available){a.href='#source-'+v.id;a.dataset.waterLink=v.id}
      list.append(a);
    }
    info.append(list);
  }
  const detail=document.createElement('a');
  detail.textContent='Compare report dates and sources';
  detail.href='./sources.html#defra';detail.target='_blank';detail.rel='noopener';
  info.append(detail);parent.append(info);
}

export function pondNotice(parent,id,hydro){
  const entry=hydro?.pondChecks?.[id];
  if(!Array.isArray(entry))return;
  const [count,low,median,high]=entry;
  const info=document.createElement('div');
  info.className='reported-site';
  const title=document.createElement('strong');
  title.textContent='Hatched water · terrain varies';
  const range=document.createElement('small');
  range.textContent='Terrain P05–P95 '+low.toFixed(2)+' to '+high.toFixed(2)+' m ODN · '+count.toLocaleString('en-GB')+' interior pixels.';
  const detail=document.createElement('a');
  detail.href='./sources.html#ponds';detail.target='_blank';detail.rel='noopener';
  detail.textContent='Mapped extent only · water level unknown';
  info.append(title,range,detail);parent.append(info);
}

// Auxiliary alignment, never a replacement for the published OS topology.
export function traceNotice(parent,id,hydro){
  const key=id.startsWith('or_')?'fit_'+id.slice(3):id;
  const row=hydro?.traces?.[key];
  if(!row)return;
  const box=document.createElement('div');
  box.className='reported-site';
  const small=document.createElement('small');
  small.textContent='Estimated from mapped banks · median lateral shift '+row.medianChange.toFixed(2)+' m over the source link. No measured bed or water level.';
  box.append(small);
  if(id!==key||row.originalAvailable){
    const pair=document.createElement('a');
    pair.href='#source-'+(id===key?row.original:key);
    pair.textContent=id===key?'Compare OS flow line':'Compare inferred brook centre';
    pair.dataset.tracePartner=id===key?row.original:key;box.append(pair);
  }
  const detail=document.createElement('a');
  detail.href='./sources.html#brook-centres';detail.target='_blank';detail.rel='noopener';
  detail.textContent='Methods and limits';box.append(detail);parent.append(box);
}

// Offer the adjacent source links only where both contributing endpoints are actually in the release.
let flowPromise;
export function flowNotice(parent,id,hydro){
  if(!hydro?.flow||!(id.startsWith('or_')||id==='osm_w1256344484'))return;
  const box=document.createElement('details'),title=document.createElement('summary');
  box.className='reported-site flow';
  title.textContent='Connected water links';box.append(title);parent.append(box);
  let loaded=false;
  box.addEventListener('toggle',async()=>{
    if(!box.open||loaded)return;
    loaded=true;
    const message=document.createElement('small');message.textContent='Reading water network…';
    box.replaceChildren(title,message);
    try{
      const ref=hydro.flow;
      if(!flowPromise)flowPromise=verified(ref,ref.sha).then(JSON.parse);
      const graph=await flowPromise;
      const current=graph[id];
      if(!current)throw Error();
      message.textContent='Source length '+current.lengthMetres.toLocaleString('en-GB',{maximumFractionDigits:1})+' m'+(current.complete?'':' · partial view')+'. Map direction only. This is not a flow simulation.';
      for(const [which,at,node,opposite,other]of [['Downstream','end','tail','head','start'],['Upstream','start','head','tail','end']]){
        const adjacent=Object.entries(graph).filter(([key,x])=>key!==id&&x[opposite]===current[node]&&x[other]&&current[at]);
        if(!adjacent.length){
          const label=document.createElement('small');
          label.textContent=which+(current[at]?' · no adjoining link in view':' · endpoint outside view');
          box.append(label);continue;
        }
        for(const [key,x] of adjacent){
          const link=document.createElement('a');link.href='#source-'+key;
          link.textContent=which+' · '+(x.name||x.form)+' · '+key.slice(-6)+(x.role?' · inferred join':'');
          link.dataset.neighbour=key;link.dataset.direction=which;box.append(link);
        }
      }
      if(current.role){
        const caution=document.createElement('small');
        caution.textContent='Inferred connection using a mapped OSM way at Netham Weir.';
        box.append(caution);
      }
      box.dataset.state='ready';
    }catch{
      loaded=false;flowPromise=null;box.dataset.state='error';
      message.textContent='Could not verify the link table. Close and reopen to retry.';
    }
  });
}
