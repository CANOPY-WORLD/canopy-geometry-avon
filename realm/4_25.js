// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_4_25",[
box("site",1000,1000,0.5,"#dfddc4").at(500,21500,-0.5),
group("field",[
extrude("field_area_w1010949640_0",[[989.87,21635],[1000,21641.85],[1000,21622.91]],0.01,[],"#cbc692"),
extrude("field_area_w1010949642_0",[[871.88,21468.75],[976.5,21519.3],[1000,21533.53],[1000,21021.27],[990.61,21061.33],[975.85,21092.02],[952.06,21127.58],[937.35,21169.89],[920.38,21214.13],[890.81,21259.71],[828.6,21309.29],[848.08,21332.43],[737.71,21384.12],[766.62,21418.84]],0.01,[],"#d8cc99"),
extrude("field_area_w913598223_0",[[70.15,21486.61],[164.27,21515.99],[201.51,21395.98],[240.69,21268.09],[382.51,21258.83],[382.17,21241.15],[370.12,21183.65],[313.88,21000],[0,21000],[0,21471.6]],0.01,[],"#d4c996"),
extrude("field_area_w913616288_0",[[452.99,21782.38],[472.63,21746.43],[489.56,21708.4],[498.72,21676.32],[504.77,21657.04],[494.38,21657.63],[507.21,21615.18],[512.9,21597.18],[524.87,21573.07],[543.17,21551.14],[560.95,21537.36],[552.9,21523.5],[601.61,21490.35],[626.79,21471.18],[642.36,21462.41],[659.63,21456.41],[617.72,21341.22],[565.64,21355.53],[537.5,21238.36],[382.51,21258.83],[240.69,21268.09],[201.51,21395.98],[164.27,21515.99],[70.15,21486.61],[0,21471.6],[0,21707.71]],0.01,[],"#c7cb92"),
]),
group("bush",[
extrude("bush_area_w913616289_0",[[757.49,21417.67],[744.2,21402.57],[730.16,21381.85],[839.49,21333.04],[826.17,21314.62],[823.34,21310.08],[814.24,21294.33],[808.18,21279.4],[796.44,21287.26],[617.72,21341.22],[659.63,21456.41]],0.01,[],"#92ab74"),
]),
group("trail",[
extrude("trail_way_w912534171_0",[[672.51,21925.22],[662.76,21907.22],[662.32,21906.75],[661.69,21906.57],[661.07,21906.72],[660.6,21907.16],[660.41,21907.78],[660.56,21908.41],[670.58,21926.91],[771.83,22000],[776.1,22000]],0.01,[],"#baaa8d"),
]),
group("walk",[
extrude("walk_way_w1187535959_0",[[937.69,21275.18],[826.25,21313.76],[825.92,21313.99],[825.74,21314.35],[825.77,21314.75],[826,21315.08],[826.36,21315.25],[826.76,21315.23],[938.26,21276.62],[1000,21248.32],[1000,21246.62]],0.01,[],"#c4b8a7"),
extrude("walk_way_w28934937_0",[[618.69,21344.24],[826.35,21315.37],[826.77,21315.22],[827.1,21314.99],[827.27,21314.63],[827.23,21314.23],[827,21313.9],[826.64,21313.73],[826.24,21313.77],[825.98,21313.86],[618.38,21342.71],[561.02,21358.25],[201.55,21395.2],[0,21355.02],[0,21356.6],[201.48,21396.77],[561.31,21359.78]],0.01,[],"#c4b8a7"),
]),
group("access",[
extrude("access_way_w911750262_0",[[2.82,21990.79],[19.59,22000],[27.16,22000],[4.56,21987.59],[0,21985.13],[0,21989.27]],0.01,[],"#b3aaa0"),
]),
group("wood",[
extrude("wood_os_38b62fb0342f4f47b78023666384f1ca_0",[[923.91,21096.11],[893.61,21156.61],[873.61,21213.71],[858.51,21244.61],[856.11,21248.51],[815.51,21292.61],[823.81,21304.91],[902.11,21234.41],[903.41,21229.41],[910.01,21214.21],[922.31,21189.31],[926.31,21175.21],[935.21,21154.71],[949.11,21070.91],[953.9,21050.46],[933.41,21059.91]],0.01,[],"#75a680"),
]),
])
}
export const paths=[];
export const sites=[];
export const sources={"os_38b62fb0342f4f47b78023666384f1ca":["","Woodland",0.0,0]};
export const routes=[];
export const borders=[[[1000,21958.84],[897,21953],[807,21987],[755,21987],[719,21963],[676,21987],[609,21983],[587.36,22000]],[[0,21650.58],[37,21615],[23,21518],[51,21439],[189,21279],[221,21059],[256.03,21000]]];
export const decks=[];
export const edgeLight="y9DOyMXFxcvQy8jIwsDFxcLCxcjCxcXFyMLFyMvFwsXCwsjFxcLCxcjFwsLCwsLCwsLCwsLFxcLCwsLCyMjFxcXCxcLFxcXFwsjIwsLFxcLAyMLCwsLCwsLCwMLCwsK9vcLCwsXCwMDCwMDFxcLCwMXFwMLCwMLFxcLAxcLIwsXFxcLAwsDCwMDAwMjFvcvLwMC9vcXAwMLFvbe6zsCjtcjCwMLCyMXAwMjAwMXIwrq3usLAvcC9usDAwsK9wL3CwsDCwr3CyMK9wsDAwMDAvcDCvb29wMC9wMDAwL29vb26vcDCwLq9vcDAvcDCwMC9vb3Awrq3vbq9urrAvb29urrAurq6urq6vb29vb3AwMC9usDAurrAvb29vbq3ur26vcDAvcDAvcDAvb26urrAvbe9wr29wLq6vb26usC9ure9vb29vcC9xcLAwsjCvcLCwMK6vcXCxcLCwMLCwsDAvbq6vbq1t7e1t7q6ur26vbq6ur29wLq6wL29wMK3vcC9wMLCvcDAwMDAwLq9vb3Cvbe9wsK9vb3Avb3AwLe9wr29vbq6vcC9vbq6ur26vb29usC9vbq6vb26vbq9vbq6ur26t7q3t7q4ur26uLq6uLW1tbKyra2tq6urpqWkqauytbK1wMLFwsXIyMjN0NXb2t3a2NXYwsXIyMjIxcjFxcjAwMXIy8vOy8C6wL26usDCwsLIyMjFwsC9wsXCwsLFxcjIwsXCwsLCxcXFwsDFyMLFwsXIyMLCwsLCwsLCwsLCwsLCwMLCwsDAwMXFwsLFwMXAwMjFwsXIxcXCwsXCwsXAwsLCxcXCwsLCxb3CwMLFwsXCwsLFwsLAwsLCxcLFwsLFxcLCxcDCwMXFwsXFwsXFwsXCxcLFxcXFwsXAwsXCxcXCxcXFwsjIyLq9vcLAwsDAwsjCwsLCwsLCxcXCwsLCxcLCxcXCwsXCwsLIxcLCxcLAwsLFyMLCwsDCxcjIwsLIyMXIyMvIyMvLyMvIy8jLyMjLyMjLyMjIyMXIyMjIyMjLy8jIy8vIy8jIyMXFyMjCxcjFxcjIy8jFy8vIyMjLy8jLy8jIy8vLyMjFy8jIyMjOy8vOyMjIyMjIyMjIyMjIxcXCwsjIyMLCwsLIwsLCyMjIyMXFxcXFyMjFxcjFwsjFyMXFy8jIyMjIyMjIyMjIyMjQ2cu1usDCwsLCxcLCwsi9usLLxcXFwMLFwsXCwsjCxcLAwMXIxcLCxcjFxcjCwsLFxcXFwL29xcjLxcXFxcjFwsLCwsXFxcLFwL26xcvCwMXCxcXFxcLFyMXCwsLAwL3Cy8vFwsLCxcjFxcXCyMvCyMvOxcXFy87Q0M7LyMvLyMvLzsjLzsjIzsvFy8vIyMvO0MjIy8vOyMvLyMvOy8jOzsjOy8XIyMLIzsvLy8jFxcvIyMvIy87OyMjIxcvOyM7LztDOyMjIyMjIyMjIy8jIy8vIyMvIyMjIyMjOy8vIyMXIy8jFyMXFwsLFwsXFxcvIxcXIxcjIyMXFyMLIxcjLxcjFxcjFwsLCwsjFxcXCxcLAwMLIyMXFxcXFxcXCwsLFxcLFxcXLy8jCwsLIxcLFwsDFwsLFxcXAwsXCwsjFwsLFxcLFyMXFxcDCxcLFxcLCvcLFyMvFwMLCxcXIztvFo7K1qMPT0MvIwsLCxcLFyMjIwsXLy8XFy8jFy8vIwMXIwsXIxcvLxcvIwMXIyMW9wsjCxcXCxcjFyMjFyMjOyMXCxcjFwMLCwsXIyMjFwsLFxcXIyMLFyMDAxcDFy8LFyMXCwsXCwMXCwsLFyMjIy8XAxcXCwLXAzs7IyMjIyMLAwsXCwMXFxcLCxcXFwsLIxcK9wsjFwMDCxcXAwsLCwMDIwsDCwsXCwsDCwMDCwsXFxcXIyMXFyMvFxcjLyMXIzsjCyMvIyMjIyMXIxcjFxcXIxcLCwMDFwsLAwMLCxcXFwsDFxcXCwsLIxcDFwsXCxcXCwsDFxcDCxcjCyL23usLTzsvLzsK6wMXC2NjY09PV1dXQ0NPQ09bT09PT0MvO0NDQztDN0NPQ09bTzc3QzsvLzsvOy8vNzs7OyMjLzsvOzs7LzsvLy87LyMjLzsvLzsjIyMvIyMXFyMvIxcjLyMjIyMjIwsjIxcLFxcXIxcjIxcXIyMXCyMjIwsjFyMjFwsjFxcXFyMXFyMjFwsjIxcjFwMLCwMLFwsDCxcLAwsXCwsLCwMLAvcLCxcK9wsLCvcDCwsDCwMDAwMLAwMDCwMDAwMDAwL29vcDCvcDCwMC9wL29vb29ur29wMDAwsLFwMDCwL29vb3Avb29vb3Cvb29vb29wL26vb29wL26wL29t723urq6urq6ure6urq6wsW6urWgkMXQwMC9wL3Avbq9urq9urCzyOjj1tvYxbK1tbW4tbWytb29usC9raOgqLi6vbrAvcLAwsLCr5KgwMW9yMXAxcvCvb29wL3AwsDAur29vcDAvcDAwsDCwMXAtbrCwr3Awrq9wMDAyMW3ur3AwMLAvcDAwsLCyMK1vb29vb3CwMXAwMXIyLq6wsjCwsXCvcXAwsXCvcDAwMLAvcDFxcXCyMLCxb3AyMLAwsXAwsLCxcjFwMXFvcDFyMjCwsXIyMW9wsXCwsLFxcLIyMXLyMDCwsXFxcjFyMjIyMjLxcLAwsvIxcXIyMXFxcvF";
export const parcels={"area_w1010949640":["","farmland · mapped area",0.0,1,0,0],"area_w1010949642":["","farmland · mapped area",0.0,1,0,0],"area_w913598223":["","farmland · mapped area",0.0,1,0,0],"area_w913616288":["","farmland · mapped area",0.0,1,0,0],"area_w913616289":["","grass · mapped area",0.0,1,0,0],"way_w912534171":["","track · 2.5 m inferred",2.5,1,0,0],"way_w1187535959":["","footway · 1.55 m inferred",1.55,1,0,0],"way_w28934937":["","footway · 1.55 m inferred",1.55,6,0,0],"way_w911750262":["","service · 3.65 m inferred",3.65,5,0,0]};
