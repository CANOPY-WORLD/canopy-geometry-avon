// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_3_8",[
box("site",1000,1000,0.5,"#dfddc4").at(-500,4500,-0.5),
group("field",[
extrude("field_area_w1218880785_0",[[0,4029.51],[0,4000],[-97.58,4000]],0.01,[],"#d4c996"),
extrude("field_area_w933873231_0",[[-695.25,4263.31],[-621.82,4451.96],[-613.34,4462.93],[-524.18,4690.98],[-472.74,4819.21],[-429.98,4885.69],[-402.94,4915.02],[-364.55,4944.3],[-301.83,5000],[0,5000],[0,4674.62],[-11.18,4652.04],[0,4640.44],[0,4595.98],[-1.02,4595.05],[0,4593.67],[0,4469.67],[-46.42,4435.41],[0,4373.27],[0,4051.76],[-21.04,4045.11],[-113.28,4017.32],[-173.79,4000],[-368.83,4000],[-365.98,4104.07],[-370.75,4230],[-438.87,4239.04],[-466.62,4245.23],[-485.91,4128.18],[-496.66,4000],[-799.95,4000],[-788.33,4031.7]],0.01,[],"#d4c996"),
extrude("field_area_w933873251_0",[[-418.83,4922.65],[-473.93,4846.04],[-508.03,4775.31],[-553.38,4654.77],[-617.87,4497.85],[-736.46,4198.65],[-785.27,4069.9],[-962.52,4062.09],[-974.01,4080.5],[-976.39,4124.48],[-972.45,4146.23],[-971.54,4159.48],[-974.93,4167.6],[-1000,4166.03],[-1000,5000],[-445.37,5000]],0.01,[],"#d2c48c"),
]),
group("neighbourhood",[
extrude("neighbourhood_area_w933855015_0",[[-7.71,4458.93],[0,4464.45],[0,4452.4]],0.01,[],"#d6d1bd"),
]),
group("industrial",[
extrude("industrial_area_w913627657_0",[[-438.87,4239.04],[-370.75,4230],[-371.65,4000],[-401.98,4000],[-401.29,4009.87],[-380.98,4011.56],[-382.1,4026.26],[-390.87,4036.55],[-418.62,4037.99],[-419.49,4067.86],[-462.1,4070.02],[-462.92,4125.78],[-483.62,4131.34],[-464.82,4243.18]],0.01,[],"#c5c1b9"),
]),
group("yard",[
extrude("yard_area_w930936977_0",[[-811.4,4000],[-975.55,4000],[-976.1,4012.81],[-802.49,4024.06]],0.01,[],"#cfc2ab"),
]),
group("trail",[
extrude("trail_way_w1502345948_0",[[-397.58,4054.81],[-397.53,4055.45],[-397.16,4055.98],[-396.57,4056.26],[-395.93,4056.2],[-395.4,4055.83],[-382.84,4040.9],[-374.39,4019.99],[-374.31,4019.35],[-374.57,4018.75],[-375.08,4018.36],[-375.72,4018.28],[-376.32,4018.54],[-376.71,4019.05],[-385.01,4039.6],[-397.31,4054.22]],0.01,[],"#baaa8d"),
extrude("trail_way_w913627658_0",[[-387.28,4214.86],[-387.16,4215.5],[-386.75,4215.99],[-386.14,4216.21],[-385.5,4216.1],[-385.01,4215.68],[-384.79,4215.08],[-379.82,4158.1],[-371.65,4144.26],[-374.72,4000],[-377.22,4000],[-374.16,4143.6],[-382.27,4157.31]],0.01,[],"#baaa8d"),
]),
group("walk",[
extrude("walk_way_w95128692_0",[[-651.45,4617.84],[-710.43,4580.94],[-779.21,4548.49],[-868.06,4517.62],[-994.71,4476.58],[-1000,4470.1],[-1000,4472.55],[-995.62,4477.92],[-868.55,4519.09],[-779.79,4549.92],[-711.17,4582.3],[-652.12,4619.25],[-608.76,4633.97],[-553.55,4655.53],[-548.15,4655.93],[-547.75,4655.86],[-547.45,4655.59],[-547.32,4655.22],[-547.39,4654.82],[-547.65,4654.52],[-548.03,4654.39],[-553.2,4654],[-608.23,4632.51]],0.01,[],"#c4b8a7"),
]),
group("access",[
extrude("access_way_w871450892_0",[[-980.28,4051.92],[-979.35,4051.73],[-978.65,4051.1],[-978.35,4050.2],[-978.55,4049.27],[-979.18,4048.57],[-980.07,4048.27],[-1000,4047.16],[-1000,4050.82]],0.01,[],"#b3aaa0"),
]),
group("road",[
extrude("road_way_w195189176_0",[[-331.8,4991.56],[-383.83,4943.03],[-418.42,4909.99],[-448.3,4868.62],[-478.16,4826.09],[-494.35,4785.92],[-546.53,4654.54],[-584.7,4557.95],[-752.17,4133.46],[-804.65,4000],[-808.26,4000],[-755.29,4134.69],[-587.81,4559.18],[-549.65,4655.78],[-497.46,4787.16],[-481.13,4827.7],[-451.03,4870.57],[-420.96,4912.2],[-386.13,4945.47],[-334.05,4994.04],[-327.31,5000],[-322.26,5000]],0.01,[],"#918e89"),
]),
group("artery",[
extrude("artery_way_w243713149_0",[[-125.77,4000],[-148.22,4000],[0,4044.49],[0,4037.75]],0.01,[],"#827f7a"),
]),
group("wood",[
extrude("wood_os_03ae1f72dae54aac91f458973961bfc4_0",[[-718.76,4917.37],[-720.27,4928.97],[-411.57,4933.02],[-417.99,4924.4]],0.01,[],"#75a680"),
extrude("wood_os_1d81ba1ad36c4dffbd36b9273e1807e9_0",[[0,4465.79],[0,4454.87],[-6.7,4461.06]],0.01,[],"#75a680"),
]),
])
}
export const paths=[];
export const sites=[];
export const sources={"os_03ae1f72dae54aac91f458973961bfc4":["","Woodland",0.0,0],"os_1d81ba1ad36c4dffbd36b9273e1807e9":["","Woodland",0.0,0]};
export const routes=[];
export const borders=[[[-1000,4031.36],[-817,4035],[-775,4077],[-751,4077],[-691,4059],[-665,4014],[-643.67,4000]]];
export const decks=[];
export const edgeLight="vcDAwsLCwsXCwsXLxb3CyMW9wMLAwsXFxcLFurK3ur26vb26t7Krurquoai1vb29wMXIxcK9wMLCwsK9wMvFwL23urrFxcjCvb29vb23tbWysri9uLq6wMXOy8jW09DLwMLAt7iyuMXFwsDAwsXAwsLAwsXAwsLCyMLFwsLCwsjFxcjCwMLIwr3CwsXFxcXCwr3CyMjCwsLIyMLFyMLFxcjFxcXFyMXFxcjFxcXCyMXIxcXCyMjIyMLAyMK9wsjIyMLFxcXIxcjFyMXIxcLCwsjFwsjFxcXCxcXCwsXIwsLFxcLCxcjFxcjFwsLFxcXCwsLCxcLCxcXIxcLFzsjAwsXFyLrI0MXAxcXFwMDOyMLIy8vLwMXLy8XFy8XFxcLCwsK9wMLFxcXFy+/mwLC9xcXIy87OyMXLy8LCwLW9xcXCyMjFxcXFwsjCxcLFyMXCxcXCwsjCwsLCwsLAwsC9wsjCwMXCwMXFyMXFxcXFy8vIyMjIyMXFwsXIyMXFxcjIyMXLxcXCwsLFyMXIzsjIzsvIyMjIyMjIy8jL09jj6O3r5e3t7eve087Fuq+qqrfCyMvIwsXFyMvT1tOwjm5udomLiZGhrbe9wMjIyMjLyMjIxcvLy8jLzs7L0NbT09bW2NjY297b3t7b29jW1tjW1tDT1tPTvcLCwMLFwMDAwMDCwsK9wMLCxcLAxcDCwMXCwsLCwsDFwsDAwMLAwL3AvcC9wMjAvcLAwsDCwMC9wsXAwsLCvcLFwMDCwMDFvb29vcC9vbq9wL29vb3AvcDAusLAvb29vb3Avb3AwL26wMLAvb29wsDAwL3AwMDAvcK9vb3AusDAwr29xcvOyMC6vcC6urW9wsDAwsC9vcLCvcC9usDCvb3AwMK9wMLAwsLCwMC9xcXAwL3AvcDCwL3AvcC9wL3CwL29vcLCwL3Cwr3CxcLCwsLCwsDCwsDCxcjCwsLCwMLFxcXFxcXFxcXFxcLCxcLCwMXFwsXFxcjIxcjIwsjIxcjIyMXFxcXFwsLFyMLCwsXAwMXIxcXIyMXFxcK9wMXFwsDCwMDAwsLFxcLCwsLCy8vCyMjIy8jCwsXFwsjCxcLCxcXAwMLIyMjFws7W29bIwsjCwLevtbfAwMDCyMjIwMLLyMjIyMjFxcjIyMXCwMC9wsDCxcDAwL29vb26vcDAvb3AwsDFyMjIyMvIyMjIyMLFyMLFxcXIy8vFxcXFxcjLyMjCxc7Q0MvAt7rFy8vY3rO90LKsnq/FwsjFwsLCwMXIwMLIxcLFyMjIyMjIyMjIxcjFyMXIyMLCxcjFxcXIyMjFyMjIyMXIyMLFyMjIxcjIyMjIvcC9wMDAvcLAwMC9vcDAwLqyusDL08vFxb3AwLrIzc7IxcLAxcvOy8XI0NDIy8jFyMvLyM7OzsjL087Ly8vIy87Oy8vFwsjFyND197Wfk774+Pjj0M7LxcLFyMve6NDI0NPLy8jCwsjLy87QztDQ0NDQ0M7T0NDOzs7QzsvOzsjIyMjIxcjCxcjAwL29wMC9vbq6wsC6vcC9ur26ur26urq9vbq6vb26vbrAwLq9wMDAwMDAwsDCwsDAwsLAwsLFwsXFyMXCwsXIwsXIwMLFxcXCxcXLxcXIwMLIxcXIy8vIxb29wtjWxcDFxcjLurfQ6ODOy87IyMvT0M7Q0NDOzs7Ozs7Q0NDT0NPW1tbT2NbW1tjW09bT1tPT09DLy87LzsXFyMXIxcXAwL29vb29urq6t7W1tbW1srW3srKytbWytbe3tbW6urq3urq9vbq3urq9vb26vcDAwL29wL26vcLCvb29vcK9wL29wMDCwsC9wMDCvcC9vcC9wMC9wMDAwLq9wL3AvcDAvb3CwMDAwMC9wMK9wMLAwL3Avb26wMC6vcC3urrAvb29vb29ur29vcC9wL29vb29wsK9wMC6vb29vb29vb29vcDAvb3AvcDCvb26wMDAwMC9usC9wsK9wLq6vcLAwMK9vcDAwr29wMDCwr2909bY1tbY2NPOzsvOy8itg4it1s7Qwq/I5vfWyMXFyMvIztDLyMjFvcO9u8XFy8jFy8vLy87OzsjL0MvLy8vOzsvLy87OztDOzs7O0M7Q08vL09DLzs7Qzs7Oy87Ty8vQ0NDQ0NPT0NDQzs7LyMjIyMjFzsjFxcjIxcXFxcLCyMLCwsXCxcLAwsLCxcLAwsLCwsXIwsLCxcXCwsLFxcXIwsLCyMXCwMXFwsLFxcXFwsjFwsjLxcLFy8vLy8W9yM2+w8LCyMXFy8vLy8jOyMjLy8jOy87Ly8vLy87Ly9DLy87Ly8vFyMK9zvLo1tPO09DOzs7Ly9DQy8jLyM7OyMXIyMjIwsDCwsDAwMLAvb3Avb29vbq9wMDAvb3AwsDCwsLCwsLCwsXCwsC9xc7Ly87IwsjFwsXCwsLFwsXFwsjIyMXFxcLBzd/MuKt3bm6YrdDw9eve08vFwsjFyMjLyMXIyMjIxcjIxcjIxcXFxcjFxcXFwMXIw8DFxcXDw8PFwMPFw8PDxcXFxcXFxcPFyMXCw8DDxcPDwsLIwMPCwsLFwsK9wLa1xcjIxcXFwsDCxcLAwMDAwMLFvcDCwMDFwMLCwMLCwsDCxcDAwMLCwsXFwsXFwsXIwsXFwsXIxcXFxcjFyMvFwsjFwsXFxcLCyMXFyMjFxcjI";
export const parcels={"area_w1218880785":["","farmland · mapped area",0.0,1,0,0],"area_w933873231":["","farmland · mapped area",0.0,3,0,0],"area_w933873251":["","farmland · mapped area",0.0,1,0,0],"area_w933855015":["","residential · mapped area",0.0,4,0,0],"area_w913627657":["","industrial · mapped area",0.0,4,0,0],"area_w930936977":["","farmyard · mapped area",0.0,2,0,0],"way_w1502345948":["","track · 2.5 m inferred",2.5,1,0,0],"way_w913627658":["","track · 2.5 m inferred",2.5,2,0,0],"way_w95128692":["","footway · 1.55 m inferred",1.55,6,0,0],"way_w871450892":["","service · 3.65 m inferred",3.65,1,0,0],"way_w195189176":["Down Road","unclassified · 3.35 m from lanes",3.35,5,0,0],"way_w243713149":["","primary · 6.45 m from lanes",6.45,5,0,0]};
