// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_-17_-17",[
box("site",1000,1000,0.5,"#dfddc4").at(-20500,-20500,-0.5),
group("field",[
extrude("field_area_w1135587185_0",[[-20880.56,-20956.49],[-20864.77,-20939.64],[-20850.29,-20949.07],[-20843.43,-20949.12],[-20804.66,-20906.71],[-20805.85,-20884.79],[-20792.13,-20884.9],[-20778.47,-20893.51],[-20826.35,-21000],[-20889.43,-21000],[-20925.71,-20972.83],[-20905.99,-20944.79]],0.01,[],"#d2c48c"),
extrude("field_area_w1135587186_0",[[-20778.47,-20893.51],[-20749.91,-20899.41],[-20736.08,-20903.23],[-20614.86,-21000],[-20826.35,-21000]],0.01,[],"#d8cc99"),
extrude("field_area_w1135587193_0",[[-20959.75,-20876.24],[-21000,-20935.58],[-21000,-20848.1]],0.01,[],"#d1ca91"),
extrude("field_area_w1144558541_0",[[-20925.2,-20003.71],[-20991.43,-20151.02],[-21000,-20159.36],[-21000,-20000],[-20924.12,-20000]],0.01,[],"#d2c48c"),
extrude("field_area_w1144558542_0",[[-20902.04,-20000],[-20606.27,-20000],[-20602.96,-20031.68],[-20555.87,-20025.2],[-20543.5,-20081.7],[-20647.45,-20100.37],[-20991.43,-20151.02],[-20925.2,-20003.71]],0.01,[],"#d8cc99"),
extrude("field_area_w1417576833_0",[[-20692.22,-20116.25],[-20678.55,-20118.78],[-20930.45,-20463.36],[-20942.53,-20475.22],[-20965.49,-20475.03],[-20989.66,-20438.98],[-21000,-20433.4],[-21000,-20174.22],[-20993.49,-20169.05]],0.01,[],"#d4c996"),
extrude("field_area_w1417576834_0",[[-20990.29,-20454.92],[-20972.51,-20478.96],[-21000,-20528.5],[-21000,-20448.41]],0.01,[],"#cbc692"),
extrude("field_area_w1417576835_0",[[-20944.62,-20487.75],[-20665.19,-20509.89],[-20644.27,-20516.03],[-20782.04,-20761.44],[-20816.42,-20814.96],[-21000,-20676.82],[-21000,-20554.27],[-20964.1,-20488.09]],0.01,[],"#d2c48c"),
extrude("field_area_w1553858207_0",[[-20362.6,-20066.77],[-20631.99,-20512.06],[-20673.1,-20501.28],[-20938.07,-20481.24],[-20661.04,-20115.19]],0.01,[],"#d2c48c"),
extrude("field_area_w887941332_0",[[-20216.28,-20679.19],[-20158.31,-20423.35],[-20000,-20458.64],[-20000,-20912],[-20029.67,-20968.38],[-20052.55,-21000],[-20457.46,-21000]],0.01,[],"#d8cc99"),
]),
group("grass",[
extrude("grass_area_w891046665_0",[[-20000,-20958.44],[-20000,-21000],[-20023.13,-21000],[-20012.19,-20982.34]],0.01,[],"#a6bf89"),
extrude("grass_area_w913128800_0",[[-20000,-20180.83],[-20000,-20458.64],[-20158.31,-20423.35],[-20065.29,-20161.02]],0.01,[],"#abc486"),
]),
group("pasture",[
extrude("pasture_area_w1135587194_0",[[-20929.84,-20832.13],[-20959.75,-20876.24],[-21000,-20848.1],[-21000,-20782.24]],0.01,[],"#aac18c"),
extrude("pasture_area_w1135587195_0",[[-20908.18,-20800.19],[-20929.84,-20832.13],[-21000,-20782.24],[-21000,-20732.61]],0.01,[],"#b1c085"),
extrude("pasture_area_w1135587196_0",[[-20895.07,-20780.86],[-20908.18,-20800.19],[-21000,-20732.61],[-21000,-20702.75]],0.01,[],"#b4c68e"),
extrude("pasture_area_w1144558543_0",[[-20350.98,-20047.15],[-20543.5,-20081.7],[-20555.87,-20025.2],[-20545.58,-20000],[-20323.12,-20000]],0.01,[],"#b1c085"),
]),
group("bush",[
extrude("bush_area_w1417593980_0",[[-20794.97,-20612.39],[-20784.56,-20591.19],[-20770.87,-20610.97],[-20764.18,-20625.84],[-20769.7,-20644.22],[-20781.03,-20640.88],[-20798.44,-20640.69],[-20798.34,-20627.92]],0.01,[],"#92ab74"),
]),
group("yard",[
extrude("yard_area_w1135587183_0",[[-20769.28,-20877.42],[-20778.47,-20893.51],[-20792.13,-20884.9],[-20805.85,-20884.79],[-20804.66,-20906.71],[-20843.43,-20949.12],[-20850.29,-20949.07],[-20864.77,-20939.64],[-20880.56,-20956.49],[-20905.99,-20944.79],[-20925.71,-20972.83],[-20889.43,-21000],[-21000,-21000],[-21000,-20935.58],[-20895.07,-20780.86]],0.01,[],"#cfc2ab"),
]),
group("trail",[
extrude("trail_way_w891044547_0",[[-20901.91,-20874.89],[-20899.58,-20865.64],[-20876.5,-20832.29],[-20885.57,-20824.41],[-20873.68,-20792.35],[-20873.3,-20791.82],[-20872.72,-20791.55],[-20872.07,-20791.62],[-20871.54,-20791.99],[-20871.28,-20792.58],[-20871.34,-20793.22],[-20882.63,-20823.66],[-20873.17,-20831.87],[-20897.27,-20866.69],[-20899.65,-20876.12],[-20925.19,-20903.9],[-20997.79,-20993.17],[-20987.63,-21000],[-20992.1,-21000],[-21000,-20994.69],[-21000,-20991.91],[-20927.09,-20902.27]],0.01,[],"#baaa8d"),
]),
group("walk",[
extrude("walk_way_w484709587_0",[[-20072.6,-20170.91],[-20084.77,-20166.32],[-20359.76,-20060.95],[-20370.97,-20061.41],[-20543.95,-20089.16],[-20654.55,-20109.01],[-20756.74,-20130.79],[-20863.84,-20155.14],[-20979.01,-20179.06],[-21000,-20182.38],[-21000,-20180.81],[-20979.29,-20177.54],[-20864.17,-20153.63],[-20757.07,-20129.28],[-20654.85,-20107.49],[-20544.21,-20087.63],[-20371.13,-20059.86],[-20359.5,-20059.39],[-20084.22,-20164.87],[-20072.11,-20169.44],[-20000,-20190.53],[-20000,-20192.14]],0.01,[],"#c4b8a7"),
]),
group("access",[
extrude("access_way_w860963827_0",[[-20708.04,-20696.88],[-20718.6,-20700.64],[-20727.3,-20707.62],[-20737.98,-20723.88],[-20797.37,-20831.45],[-20805.77,-20844.56],[-20806.47,-20845.2],[-20807.39,-20845.4],[-20808.29,-20845.11],[-20808.93,-20844.42],[-20809.13,-20843.49],[-20808.84,-20842.59],[-20800.51,-20829.59],[-20741.1,-20721.99],[-20730.04,-20705.13],[-20720.4,-20697.41],[-20709.5,-20693.52],[-20702.18,-20689.76],[-20696.86,-20683.75],[-20677.73,-20654.67],[-20677.03,-20654.04],[-20676.1,-20653.85],[-20675.21,-20654.15],[-20674.58,-20654.86],[-20674.39,-20655.78],[-20674.69,-20656.68],[-20693.96,-20685.97],[-20699.91,-20692.69]],0.01,[],"#b3aaa0"),
]),
group("artery",[
extrude("artery_way_w493702494_0",[[-20806.52,-20839.54],[-20805.04,-20840.81],[-20600.03,-21000],[-20611.68,-21000],[-20809.57,-20846.35],[-20811.05,-20845.08],[-21000,-20698.23],[-21000,-20689.17]],0.01,[],"#827f7a"),
extrude("artery_way_w951265352_0",[[-20001.83,-20944.4],[-20022.6,-20979.74],[-20035.41,-21000],[-20043.04,-21000],[-20028.11,-20976.38],[-20007.45,-20941.22],[-20000,-20927.53],[-20000,-20941.04]],0.01,[],"#827f7a"),
]),
group("pond",[
extrude("pond_osm_w1417593979_0",[[-20788.63,-20607.21],[-20779.57,-20606.47],[-20775.24,-20611.49],[-20770.91,-20616.38],[-20767.22,-20623.57],[-20768.56,-20627.41],[-20774.2,-20629.36],[-20779.49,-20626.89],[-20782.04,-20627.31],[-20784.32,-20630.4],[-20786.77,-20633.06],[-20790.52,-20633.53],[-20793.63,-20632.01],[-20792.45,-20616.84]],0.01,[],"#398cae"),
]),
])
}
export const paths=[];
export const sites=[];
export const sources={"osm_w1417593979":["","pond",0.0,1]};
export const routes=[];
export const borders=[];
export const decks=[];
export const edgeLight="ztDOzs7LxcjVz9DQ4Pjt09DQy87Ly8vQztDTw7W9xcLI0MvIwsXIyMjFxcXF0M7OztDQ09bY2NjY29jZ2dnW2dvb29nW29vZ3t7Y2dPW1tbb29nW09bo2MvO1tvT2dve3tvW09PT1tnT09bZ2dbW09PZ2dbZ1tnW09bW09bW2dbT09PQ0NPT0NPW2dbW1s7Q0NDQztDW09DQ0M7Ozs7QzsvLzs7Ozs7OztPTzsvQztDO0M7OzsjLyMjOzs7Ozs7LyMvIyMjO0M3QzdDLy8jLyMvIyMjIyMjIwsXIwsLFyMLFyMjIxcLFyMXCyMvIwsjIxcXFyMXFyMjIyMjCwsXFwsDAwMLO0NPWwqqotb29wMK9wMDFwsPDwsDFxcPCwsXCxcDFxcXCyM7Ly8jLy8vO0M7Q0NDQztPO0M7I0M7O0M7Q0NPT09DQ1tbW1tDTzdPT0NDO0NPQztDQ0M7N0NDQztDT09DOztPQy8vOzsvFyM3LyMvLzsvO0NPW09bQ0NPO0M7Ly8jCwMLAvb3FxcXFyMjIy8vOyMXIxcXIwsLCxcLCwMXCvcDAvbqysrW3t7e3urq9urq6tbe3tbKyt7Wysre6t729usDFvcLAwLq6vbq6vcK9ur3AyMjFxdDb4dPOyMiykpeOkr3IxcLAwMC9wsLAusC9wsLAwL29wMDAxcXFwsjFwsLCwL29vcDCxcLCyMjIyMXFwsjFxcjIy8K6t6+1wL29wMDCvbq9wMDAwMC9wMDCxcXFxcXIxcXFwsDAwMXCxcXFyMLCwsXFxcvFyMjIxcjIy8jCwsLIyMXCxcjCvcDCvcDCwMLIxbq6vcDIyMjAt73CxcjIwsLFwMXFwL3FwsDFxcjCwsXAwMLFxcXIzsXCwsXIxcLAxcDCwMDCwsXCwsDAvcDCwsLCvcXFyMjFwsLIxcjLy8vIyMLAwsvOyMXLyMjLyMjIxcjFxcjIyMjFvb3AwMC9t8jFvcDAwsXFwsDAvcLCvbrAwMLFwsLAwMC9wsK6usLAvcDCvcC9wMK9wr3AwL29wL26vbq9vb29wMC6t7q9tbW3sq+yra2tra2vrbK4ur26vb29wMLAvcDCwL3Awr3FxcXIy8vLztDQztDZ2dDFy+PWzsjC0O3t6OPe3t7e4ePj3ubh4+bj6OPh3tnZ2dPT0M7T0NDT0NPQ0NPT09DQ087O087Q0M7OztDQzs7Qzs7Oy87OzsjIzsvOzsvLyMvOy87Oy87OztDOyMvOy87Oy87O0NDOy87Oy8vOzs7Ozs7LyMjIyMjIyMXCxcjIyMvOzsjOzsjLyMjIy8XIzsjCtcXe1svOuq3IztDLy87Ozs7LzsvOy8jIy8vCxcvNwsC9xc7O0M7Oy8jLyMLCxcjAyNnWzsvIyMvL09PW29vY1tPT087Oy8jIyMXIy8jLyMjIyMXFy8vIyMjIyMXIyMXLy8LIxcjOy8jLy8XCwsjCwMDFyMLCxcXFxcjFwsLCxcXCwsXIyMjIxcjFwsjIxcjIyMjFyMjLyMjLy8jFyMvLyMjIy8vIzsvFwsO9xcjLyMPLy8jFyMvIy8jLyMjLyMXFyMjIy8vLy8jLy8jIyMvIyMvIy8jCwsLFyMXIxcjCyMjIy8jLy87Ly8vLyMXFyMXIyLqopa3I2dbQy8vOyMLAxcXFwsXIyMLCwMLFwMLCwsXIyMjAvb29xcvLy8XCyM7OzsvLyMXO09POzsvIwsDCxcvQzsvOzsjQy8vQ08vIxcXIy8vT08vIxcLAyM7OztPT0MjFy8vQy87TztDQzsjIy87Oy8vIy87Ly8vIxcjIxcXIyMjIyMjIyMjIzs7Qy8jFxcvO0M7O0MvLxcXLzsvCyM7T09Pe3tjb1tPZ09bZ09PT087Oy87LxcXCwsXLwr24uMXg0LW3uMPT1svI0NbQxcLIyMDCwr3AwsLAur21tbq3t729urq9wMDCwsLCurW3tbK1t7i1vb3AwsLFwMLAwMLAwsK9wsDAwsLAwsC9wMLCvcLCwMDCvcDAvb3CxcLAwsvIwMC9vcDFxcLIwrCgl5menqOlssDAwsvIyM7W29vTy8vFwsXCwMLCwr29vb29wMDAurq9wMC6vb3AwL29vcDAvb3AwsXCwMLCwsjFwMXCvcDFyMXCwsXFxcLCwsLFxcLCxcLFwsLCxcXFwsLCwsLCwsDAxcvOy87LyNDT0M7T0MvOxcXFxcXCwsLCwsLCwsXIy8jLyMvIyMjFwsjIxcXFy87Ly8vOy8vLy8jNzcvLyMvIy8jLyMjIyMvLy8vLy8vLy8vIy8jOyMjIy8jIzsvIyM7OyMvLyMjIyMvLyMjLy8vOzsvLy8vLyMjIyMLIxcLIwsLCxcXAwsjIyMjIyMjIxcvFuLLCzc3CxcjIyMvIwsXIxcXFyMvIy87LztDOzsvLzcvDw8C9urq9wL29vcC9ur29vb3AwsLAwsjFxcjFwsjFxcXIyMjIxcvLyMvIxcjIxcXFxcjIyMjIy8vLyMjIyMjIyMjIy8vFyMvLyMjIy8jIyMvIyMjIyMjFy8jFy8XIyMjFyMXFyMjLy8XIyMjFwsjLxcXFwsXFxcXFxcjLxcXIyMvIyMjIyMjFxcLFxcLCwsjFxcXFyMjIxcLIxcLCxcLCwsLCyMXFzsvOzs7O0M7O0MvIxcLAwMDCwsLCy8jIy8vLzsvIzs7L";
export const parcels={"area_w1135587185":["","farmland · mapped area",0.0,3,0,0],"area_w1135587186":["","farmland · mapped area",0.0,2,0,0],"area_w1135587193":["","farmland · mapped area",0.0,1,0,0],"area_w1144558541":["","farmland · mapped area",0.0,2,0,0],"area_w1144558542":["","farmland · mapped area",0.0,2,0,0],"area_w1417576833":["","farmland · mapped area",0.0,1,0,0],"area_w1417576834":["","farmland · mapped area",0.0,1,0,0],"area_w1417576835":["","farmland · mapped area",0.0,1,0,0],"area_w1553858207":["","farmland · mapped area",0.0,1,0,0],"area_w887941332":["","farmland · mapped area",0.0,4,0,0],"area_w891046665":["","grass · mapped area",0.0,4,0,0],"area_w913128800":["","grass · mapped area",0.0,1,0,0],"area_w1135587194":["","meadow · mapped area",0.0,1,0,0],"area_w1135587195":["","meadow · mapped area",0.0,1,0,0],"area_w1135587196":["","meadow · mapped area",0.0,1,0,0],"area_w1144558543":["","meadow · mapped area",0.0,1,0,0],"area_w1417593980":["","scrub · mapped area",0.0,1,0,0],"area_w1135587183":["","farmyard · mapped area",0.0,2,0,0],"way_w891044547":["","track · 2.5 m inferred",2.5,3,0,0],"way_w484709587":["","footway · 1.55 m inferred",1.55,2,0,0],"way_w860963827":["","service · 3.65 m inferred",3.65,2,0,0],"way_w493702494":["","secondary · 7.15 m inferred",7.15,9,0,0],"way_w951265352":["","secondary · 6.45 m from lanes",6.45,3,0,0]};
