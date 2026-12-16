// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_-23_-12",[
box("site",1000,1000,0.5,"#dfddc4").at(-26500,-15500,-0.5),
group("grass",[
extrude("grass_area_w892670720_0",[[-26075.04,-15005.43],[-26090.9,-15022.46],[-26022.88,-15119.96],[-26041.36,-15177.51],[-26004.91,-15193.1],[-26007.89,-15232.22],[-26000,-15239.54],[-26000,-16000],[-26435.06,-16000],[-26715.44,-15655.63],[-26621.52,-15568.92],[-26670.81,-15505.44],[-26773.29,-15584.1],[-26964.57,-15343.57],[-27000,-15310.67],[-27000,-15000],[-26000,-15000],[-26000,-15008.36]],0.01,[],"#abc486"),
extrude("grass_area_w892806215_0",[[-26747.52,-15981.19],[-26561.06,-15864.5],[-26455.09,-16000],[-26745.22,-16000]],0.01,[],"#abc486"),
extrude("grass_area_w913214041_0",[[-26977.74,-15355.83],[-26862.65,-15497.51],[-26591.04,-15834.34],[-26589.42,-15846.61],[-26594.05,-15861.31],[-26598.53,-15870.98],[-26742.67,-15962.67],[-26752.08,-15969.39],[-27000,-15744.74],[-27000,-15335.43]],0.01,[],"#aabe92"),
]),
group("pasture",[
extrude("pasture_area_w1134282095_0",[[-26000,-15008.36],[-26000,-15117.94],[-26022.88,-15119.96],[-26090.9,-15022.46],[-26075.04,-15005.43]],0.01,[],"#b1c085"),
]),
group("bush",[
extrude("bush_area_w892672264_0",[[-26754.9,-15965.71],[-26748.04,-16000],[-27000,-16000],[-27000,-15744.64]],0.01,[],"#92ab74"),
]),
group("neighbourhood",[
extrude("neighbourhood_area_w1134286184_0",[[-26727.06,-15587.3],[-26688.03,-15630.34],[-26715.44,-15655.63],[-26773.29,-15584.1],[-26721.71,-15544.51]],0.01,[],"#d6d1bd"),
]),
group("yard",[
extrude("yard_area_w1134282094_0",[[-26000,-15117.94],[-26000,-15239.54],[-26007.89,-15232.22],[-26004.91,-15193.1],[-26041.36,-15177.51],[-26022.88,-15119.96]],0.01,[],"#cfc2ab"),
extrude("yard_area_w1134286183_0",[[-26670.81,-15505.44],[-26621.52,-15568.92],[-26688.03,-15630.34],[-26727.06,-15587.3],[-26721.71,-15544.51]],0.01,[],"#cfc2ab"),
]),
group("trail",[
extrude("trail_way_w133547784_0",[[-26046.45,-15073.11],[-26002.45,-15134.74],[-26002.23,-15135.35],[-26002.33,-15135.98],[-26002.74,-15136.48],[-26003.35,-15136.71],[-26003.99,-15136.6],[-26004.49,-15136.19],[-26048.42,-15074.64],[-26111.51,-15000],[-26108.24,-15000]],0.01,[],"#baaa8d"),
extrude("trail_way_w258848026_0",[[-26756.82,-15993.47],[-26754.4,-15979.68],[-26657.76,-15917.74],[-26563.56,-15855.51],[-26562.95,-15855.31],[-26562.31,-15855.44],[-26561.83,-15855.86],[-26561.63,-15856.48],[-26561.75,-15857.11],[-26562.18,-15857.6],[-26656.39,-15919.84],[-26752.13,-15981.19],[-26754.38,-15994.01],[-26756.01,-16000],[-26758.6,-16000]],0.01,[],"#baaa8d"),
]),
group("walk",[
extrude("walk_way_w133548100_0",[[-26974.97,-15336.89],[-26979.67,-15342.01],[-26983.8,-15347.04],[-27000,-15363.63],[-27000,-15361.42],[-26984.95,-15346.01],[-26980.84,-15341],[-26976.09,-15335.82],[-26637.79,-15000],[-26635.59,-15000]],0.01,[],"#c4b8a7"),
extrude("walk_way_w459800326_0",[[-26065.92,-15977.61],[-26090.72,-15978.5],[-26097.53,-15985.17],[-26118.64,-15984.98],[-26123.82,-15987.24],[-26124.22,-15987.3],[-26124.59,-15987.16],[-26124.84,-15986.84],[-26124.9,-15986.45],[-26124.75,-15986.07],[-26124.44,-15985.82],[-26118.95,-15983.43],[-26098.16,-15983.61],[-26091.37,-15976.97],[-26066.03,-15976.06],[-26000,-15969.17],[-26000,-15970.73]],0.01,[],"#c4b8a7"),
]),
group("access",[
extrude("access_way_w133545112_0",[[-26860.35,-15486.39],[-26859.64,-15486.19],[-26858.92,-15486.38],[-26858.39,-15486.89],[-26858.19,-15487.6],[-26858.38,-15488.32],[-26858.89,-15488.84],[-27000,-15572.53],[-27000,-15569.22]],0.01,[],"#b3aaa0"),
extrude("access_way_w133545882_0",[[-26708.2,-15617.88],[-26707.86,-15618.54],[-26707.9,-15619.27],[-26708.29,-15619.89],[-26708.95,-15620.24],[-26709.68,-15620.2],[-26710.3,-15619.81],[-26737.67,-15589.97],[-26764.35,-15592.25],[-26772.96,-15597.32],[-26773.67,-15597.51],[-26774.38,-15597.33],[-26774.91,-15596.81],[-26775.11,-15596.1],[-26774.92,-15595.39],[-26774.41,-15594.86],[-26765.24,-15589.46],[-26736.51,-15587.01]],0.01,[],"#b3aaa0"),
extrude("access_way_w133545883_0",[[-26181.56,-15982.24],[-26167.5,-15981.31],[-26124.01,-15985.11],[-26123.31,-15985.37],[-26122.84,-15985.93],[-26122.71,-15986.66],[-26122.96,-15987.35],[-26123.53,-15987.83],[-26124.25,-15987.95],[-26167.53,-15984.17],[-26181.02,-15985.06],[-26228.14,-16000],[-26237.57,-16000]],0.01,[],"#b3aaa0"),
extrude("access_way_w133547719_0",[[-26002.77,-15137.15],[-26003.71,-15137.27],[-26004.58,-15136.91],[-26005.16,-15136.16],[-26005.28,-15135.23],[-26004.92,-15134.35],[-26004.17,-15133.78],[-26000,-15132.06],[-26000,-15136.01]],0.01,[],"#b3aaa0"),
]),
group("artery",[
extrude("artery_way_w8478458_0",[[-26565.39,-15858.57],[-26597.01,-15818.55],[-26841.52,-15517.75],[-26862.17,-15489.59],[-26929.74,-15406.81],[-26975.17,-15350.94],[-26982.48,-15343.84],[-27000,-15327.63],[-27000,-15318.84],[-26978.04,-15339.16],[-26970.4,-15346.58],[-26924.74,-15402.74],[-26857.07,-15485.64],[-26836.41,-15513.81],[-26591.98,-15814.52],[-26560.36,-15854.53],[-26441.73,-16000],[-26450.05,-16000]],0.01,[],"#827f7a"),
]),
group("wood",[
extrude("wood_os_2c7e4868449e4947b9af6436cbad290c_0",[[-26987.41,-15345.04],[-26983.95,-15348.83],[-27000,-15364.44],[-27000,-15357.39]],0.01,[],"#75a680"),
extrude("wood_os_382f898551794d74904c1e07786fe2cf_0",[[-26482.2,-15823.98],[-26471.92,-15824.53],[-26460.46,-15826.83],[-26455.04,-15830.23],[-26451.49,-15834.59],[-26449.97,-15838.12],[-26449.69,-15842],[-26450.97,-15845.93],[-26454.7,-15849.62],[-26467.82,-15855.04],[-26500.43,-15857.66],[-26507.48,-15855.37],[-26512.19,-15850.57],[-26514.31,-15844.59],[-26514.63,-15839.34],[-26490.46,-15824]],0.01,[],"#75a680"),
extrude("wood_os_7e3995a483494c3d9a4ea7966dab7c5d_0",[[-26762.39,-15985.37],[-26768.35,-16000],[-26784.91,-16000]],0.01,[],"#75a680"),
]),
group("pond",[
extrude("pond_os_43630ad6fd744efe9f627b4055cef84d_0",[[-26861.34,-15500.12],[-26859.24,-15498.53],[-26738.55,-15649.06],[-26630,-15782.29],[-26631.7,-15783.41]],0.01,[],"#398cae"),
extrude("pond_os_b804cf2c31a940778c3d92ff35b1ac62_0",[[-26961.19,-15371.48],[-26867.62,-15488.68],[-26869.75,-15490.47],[-26962.71,-15372.46]],0.01,[],"#398cae"),
]),
])
}
export const paths=[];
export const sites=[];
export const sources={"os_43630ad6fd744efe9f627b4055cef84d":["","SurfaceWater_Area",0.0,0],"os_b804cf2c31a940778c3d92ff35b1ac62":["","SurfaceWater_Area",0.0,0],"os_2c7e4868449e4947b9af6436cbad290c":["","Woodland",0.0,0],"os_382f898551794d74904c1e07786fe2cf":["","Woodland",0.0,0],"os_7e3995a483494c3d9a4ea7966dab7c5d":["","Woodland",0.0,0]};
export const routes=[];
export const borders=[[[-27000,-15163.14],[-26865,-15243],[-26867,-15269],[-26805,-15309],[-26805,-15354],[-26786,-15375],[-26725,-15363],[-26615,-15439],[-26339,-15533],[-26321,-15568],[-26314,-15662],[-26324,-15785],[-26265,-15843],[-26267,-15941],[-26250.14,-16000]]];
export const decks=[];
export const edgeLight="08jIztDOy87Qzs7Ozs7LxcLF0M7IyMvOyMvQ0M7IyMvQzsvIwsjIyMjIy8vLyMvOy8vQ0MvLzsvOy8vLztPW1s7Iy87T08vIyMvFws7Q0NnZzs7W0MjT087LxcC1wsvLztPT09PW0MvL0+b4+OHe29PQwr3AyNPQ09DOxcXQ2dbQy9DOztPT09PQ09DT0NPW09PT09DT09PT1tbT09PTzs7Qzs7Q0NDQztPTztDQ09PTzs7O0M7LztPY29jW09PT09DOztPT09PW09bT0NPOy87Q09PT087O09PT0M7Q0NPW1tbT0NPO09bT1tbT2dbW09DT1tPQ0NPT09DQ1tnT09PW1tPT09PT2dPZ1tPWzs7O0NbT09PW1tPW09DT0NPW29vZ2dvZ09PW09bW09bW1tPT1tPQ0NPOztDQ09PTztPT0NDT0NPO0NDT09DT09PQ09DTzsvIzs7OztPO09nTztDO0M7LztDQ0M7Tzs7LzsjLy8jIy8jLztbW1tnb1svIxb3AvcLFyMXIzsvIy8vOyMvOzsvQzs7T2NPIxc7jzb3I0MvL0M7Durq4vdPY2NbY2NbW4ebe087IyMjLyMLFxcXFxcLAtcjT1sjW+OjQyMvL0NDLyMjIztDOy8vIyMjLy87Iy8vL0M3Izc3Ny83IyMvLyMjFyMjOy8vQzsvLy8jFyMjIyMjFxc7Ly8jIyMjIxcjIxcXFy8XFxcjIyM3OzsjFxcXIyMvIwMLIzsjFwsjCwsXFyMjIxcXFxcXIyMjCyMjCwsXFyMXFwsXIwsLIyMvOzsvOy8vIyMvIwsLFwsLFxcjFxcvLy8vLxcLFy8vLy8vLy8jFxcXI0M7L0NDLztPQy8jLztDT0M7Oy8jLyMjIyMW9ure1usXIyM3Qzs7Ar7DAwMDO1si3vdbt5s7Avb29ur3Fy87QzsjCwtDQzsvIxcjQ2dnQy8jCwMC6vcLFw8W6uL3Iy8K9vcjLyMXCyMjIxcDAwLWoqK2tqq23ws7Z29vj497b08vCwMjLyMXAvbe6xcjIwsLCwsXCwL3CyMvQzs7Lvb23vcXCyMvFyMK6r7XCwsLAyMXAws7LwsC9t8LFwLe9wsjLzsvIyMvOy8jIxcjIztPQzsvIxcLFyMjIxcLFxcXAvcLCxcXAvcDAwMLCwsK9wsXFxcLAwsLAwsDCxcLAwsLCyMjIwsDAwL29wr26vcLCwsLAxcLAwsXAvcLCwsDFxcXCyMvFwsLCvbfAxcK9urq9vb29urq9wMjIvb3AvcLCvcDAvcDAvb29vbq6vb3CwsLAwMDAwsXCvcDCwsLAxcLCwMDAwMDCxcXIy8vIy8jIyMLF09DOy8vL087Oy8vLy87Oy8vLy9POy8jL0MvLy8vLy87LyMjOyMjQzs7IyM7OyMLIzsvOzs7Q09DO0M7TzsjIy8jIztPT0NDQy9DT1s7Lzs7Q0NDTy8DIzs7OzsjLy87Q09DT1s7LzsvIy8vL1tjm8vj4+Pjy1sW0pqGYl6XAwMDFwMjT2+bv8e/p6enc0M3Fw8PFy8jL0MvIwsLCxcXAxcjFzsvFwsjCwsDFy8jFwMXOyMjIxcjIyMjIyMDCyMjCxcjIy8vIxcXLyMjIyMLCwr3Fy8XIy8XFyMDAwsLAwsLCwsDCwsjIyMvIyMvIxcLIwsLFxcjIyMjFxcjFwMLIwsLCwsXFxcXIwMLFwsXFxcjIy8jFxcLFxcXFxcXFxcvOy8LCyMXFyMvIxcLFxcjFyMjIy8jIyMjO0MjCwL3C2NjIwsjLy8jI0NPQxcW9yNPLy8vIy8XIyMvOy8vL0M7Oy8jIy8vIyMvQy8jQzs7LyMXCxcLFyMvQ0MvFxcjTyMDIyMvOy8jIyMjIwMDFyMjIy87FyM7Qy8XFy87Ly8XCxdDQzs7FwsjLzsvLzs7T087IyMvLy8vIyMjFyMvOy87QyMjIyMvLyMjIyMvOyMXLztPQyM7OzsvIxcjLzsvFxdDT0NDQzsvLyMXLzsjFy87O0M7LzsvIxcvLzsvIyMvOyMvLyL3AxcjLzcvIxcDFyMPAwsLCwsXIyMjAwMLFwsLFwL29wMC9wsDCxcLFxcXIyMjFyMDAxcjLyMvLyMXIyMvIyMjFwMLCwsDCwsXIyMXFwsXI0M7IyMvL09vb4ODY1tDQy8K6t73AwL3CwsLCwsvIyMXFyMvIyMjL0M7Iy8jLyMXLzsvOzsvOy8vOy8jLy8vOzs7LyMjIwsjLwsXFyMjIxcjLyMvQzs7Ly9POy8XCxcLCwsC9usDCwsC9tb3Fy8vFxcXCxcXCvcO9tb29vcK9wtvQvb3CyMXFyM7T09bWzsvIxcLCwsLFyM3Tzs7LwL3FyLq4wMLL0M3Oy8jAwMC6t7WytbrAwMPDy8W6srW1t7rAurrCxb21srrAyNDT09bZ3uHWy8vO1tnFwLqyrbfFy8vOy8jIyM7TzsjCurrCwsLAws3NxcvQzs7W1tbZ3tvTy8jOy87TztPT09bZ0MvQzcLAyNPQ0NDQ2dnb1tDW2dnb2dPT09PO0M7Q2fLvw6iqrbrCztDT3uHh29ne3tvW0NDLyMjFxcjLy87OzsvQ0MvO087OzsjL29nW1tPQzsvOztDT09DQzsvQ0M7O09vl5uHh4d7W087At6+vraqoqq2yur29vb26uLi4uLi6vb26vcDCyNDLyMjF";
export const parcels={"area_w892670720":["","grass · mapped area",0.0,5,0,0],"area_w892806215":["","grass · mapped area",0.0,2,0,0],"area_w913214041":["","grass · mapped area",0.0,2,0,0],"area_w1134282095":["","meadow · mapped area",0.0,1,0,0],"area_w892672264":["","heath · mapped area",0.0,4,0,0],"area_w1134286184":["","residential · mapped area",0.0,1,0,0],"area_w1134282094":["","farmyard · mapped area",0.0,1,0,0],"area_w1134286183":["","farmyard · mapped area",0.0,1,0,0],"way_w133547784":["","track · 2.5 m inferred",2.5,3,0,0],"way_w258848026":["","track · 2.5 m inferred",2.5,2,0,0],"way_w133548100":["","footway · 1.55 m inferred",1.55,3,0,0],"way_w459800326":["","footway · 1.55 m inferred",1.55,1,0,0],"way_w133545112":["","service · 2.85 m inferred",2.85,3,0,0],"way_w133545882":["","service · 2.85 m inferred",2.85,1,0,0],"way_w133545883":["","service · 2.85 m inferred",2.85,2,0,0],"way_w133547719":["","service · 3.65 m inferred",3.65,4,0,0],"way_w8478458":["","secondary · 6.45 m from lanes",6.45,26,0,0]};
