// Intermittent water polygons identified from a dated OSM extract.
// Keys are the shipped area IDs. A second ID denotes an overlap with an OS footprint.
export const intermittent=Object.freeze({"os_0b33505990ae40119af4b025d49eeb80":["osm_w1184477842",2],"os_1af839bd43b24d27a7b67db98cd6ba02":["osm_w1020906117",1],"os_44edb3f3857c48a08bd4e715b3c4593f":["osm_w1123893874",2],"os_4c1f051a4b9b4f87ade2c16d6beed95c":["osm_w1202436134",1],"os_5a9e5f15314b48fc8ca906d34c9ce685":["osm_w1271563533",1],"os_61663cb6e8ec4bef9416c41de03e242c":["osm_w996507912",2],"os_94b4254c36184244bbb9213f5f048423":["osm_w1184477843",2],"os_a2dc0a5766e6408bbd0194be09186419":["osm_w1349993689",1],"os_a703818ac2624260b7dba470e9e7090d":["osm_w1202436135",1],"os_b6b6f9e4f53e49b6827cba3a81249cd8":["osm_w1202436133",2],"os_c6319ef8ba8240e99e22e96e27760b41":["osm_w1202436136",1],"os_c641369bde974dcf963412749061cc96":["osm_w996611470",1],"osm_w1020609119":["osm_w1020609119",1],"osm_w1020905532":["osm_w1020905532",1],"osm_w1020905533":["osm_w1020905533",1],"osm_w1035939230":["osm_w1035939230",1],"osm_w1102548657":["osm_w1102548657",4],"osm_w1103821352":["osm_w1103821352",2],"osm_w1131767545":["osm_w1131767545",1],"osm_w1160589061":["osm_w1160589061",1],"osm_w1161171633":["osm_w1161171633",1],"osm_w1161171634":["osm_w1161171634",1],"osm_w1161171635":["osm_w1161171635",1],"osm_w1173067033":["osm_w1173067033",1],"osm_w1202436137":["osm_w1202436137",2],"osm_w1219818411":["osm_w1219818411",1],"osm_w1221528146":["osm_w1221528146",1],"osm_w1242998649":["osm_w1242998649",1],"osm_w1287472407":["osm_w1287472407",1],"osm_w1287645464":["osm_w1287645464",1],"osm_w1289052285":["osm_w1289052285",1],"osm_w1289458007":["osm_w1289458007",1],"osm_w1330438016":["osm_w1330438016",1],"osm_w1336277145":["osm_w1336277145",1],"osm_w1340065722":["osm_w1340065722",1],"osm_w1341263348":["osm_w1341263348",1],"osm_w1341404110":["osm_w1341404110",1],"osm_w1341404111":["osm_w1341404111",1],"osm_w1341404114":["osm_w1341404114",1],"osm_w1347409718":["osm_w1347409718",1],"osm_w1349997753":["osm_w1349997753",2],"osm_w1426041960":["osm_w1426041960",2],"osm_w1491267114":["osm_w1491267114",1],"osm_w1491347712":["osm_w1491347712",1],"osm_w1491347724":["osm_w1491347724",1],"osm_w1550893772":["osm_w1550893772",1],"osm_w1564675459":["osm_w1564675459",2],"osm_w1564675460":["osm_w1564675460",2],"osm_w1577444891":["osm_w1577444891",1],"osm_w1579491558":["osm_w1579491558",1],"osm_w1590536724":["osm_w1590536724",1],"osm_w320096180":["osm_w320096180",3],"osm_w545711702":["osm_w545711702",3],"osm_w768798525":["osm_w768798525",3],"osm_w859275515":["osm_w859275515",5],"osm_w958385109":["osm_w958385109",1],"osm_w996611476":["osm_w996611476",2]});

export function paintIntermittent(g,ring){
  let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity;
  for(const [x,y] of ring){
    xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);
    ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
  }
  // The caller has traced the footprint and its holes in continuous EN coordinates.
  // Clipping individual marks keeps the one-kilometre cuts out of the symbol.
  g.save();
  g.clip('evenodd');
  g.fillStyle='#75aca5';g.globalAlpha=.61;
  g.fillRect(xmin-1,ymin-1,xmax-xmin+2,ymax-ymin+2);
  g.globalAlpha=.93;g.lineCap='round';g.lineWidth=1.22;g.strokeStyle='#205d6b';
  g.beginPath();
  for(let j=Math.floor((ymin-1)/5);j*5<=ymax+1;j++){
    const start=j&1?4:0;
    for(let x=Math.floor((xmin-start-4)/8)*8+start;x<=xmax+1;x+=8){
      g.moveTo(x,j*5);g.lineTo(x+2.8,j*5);
    }
  }
  g.stroke();g.restore();
}

// Use an inferred link only after the primary water index misses the source.
// Each of the twelve links has one unambiguous destination.
const mapped=new Map(Object.entries(intermittent)
  .filter(([id,[osm]])=>id!==osm).map(([id,[osm]])=>[osm,id]));
export function mappedWaterID(osm){return mapped.get(osm)}
