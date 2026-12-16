// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_1_14",[
box("site",1000,1000,0.5,"#dfddc4").at(-2500,10500,-0.5),
group("field",[
extrude("field_area_w933312568_0",[[-2972.83,10982.4],[-2888.82,11000],[-2000,11000],[-2000,10000],[-3000,10000],[-3000,10982.76]],0.01,[],"#cbc692"),
]),
group("trail",[
extrude("trail_way_w24157763_0",[[-2199.79,10154.5],[-2000,10318.89],[-2000,10316.3],[-2198.69,10152.82],[-2454.84,10020.61],[-2524.11,10000],[-2531.11,10000],[-2455.59,10022.47]],0.01,[],"#baaa8d"),
]),
group("artery",[
extrude("artery_way_w15456198_0",[[-2975.27,10994.97],[-2950.31,10998.45],[-2944.04,11000],[-2914.25,11000],[-2948.96,10991.42],[-2974.59,10987.85],[-3000,10986.56],[-3000,10993.71]],0.01,[],"#827f7a"),
]),
group("wood",[
extrude("wood_os_3d131d884c654ca794ec2adbedabded0_0",[[-2920.4,10605.3],[-2932.8,10628.7],[-2945.4,10650.2],[-2901.7,10683],[-2869.9,10627.3],[-2858,10601.8],[-2843.4,10567.1],[-2823.9,10532.3],[-2868.3,10507.3],[-2887.4,10540.7]],0.01,[],"#75a680"),
extrude("wood_os_db15c0c5f8654e41adb4af7bbfbe203b_0",[[-2809.84,10715.21],[-2805.2,10716.1],[-2801.32,10714.22],[-2799.55,10711.67],[-2797.01,10703.82],[-2794.91,10700.5],[-2793.03,10695.19],[-2784.4,10682.7],[-2783.44,10676.81],[-2799.57,10667.38],[-2801.21,10668.43],[-2809.95,10680.37],[-2820.35,10696.63],[-2822.12,10704.04],[-2819.24,10709.57],[-2813.71,10713.56]],0.01,[],"#75a680"),
]),
])
}
export const paths=[["stream_os_6706b1d34f004a1aa2f0a96b1e8053ca_0",[[-3000,10822.06],[-2995.7,10824.7]]],["stream_os_b118293e97e94148b414e90cb0dc450b_0",[[-2988.4,10827.3],[-2890.91,10900.91],[-2865,10927.6]]]];
export const sites=[];
export const sources={"os_6706b1d34f004a1aa2f0a96b1e8053ca":["","SurfaceWater_Line",1.7,0],"os_b118293e97e94148b414e90cb0dc450b":["","SurfaceWater_Line",1.7,0],"os_3d131d884c654ca794ec2adbedabded0":["","Woodland",0.0,0],"os_db15c0c5f8654e41adb4af7bbfbe203b":["","Woodland",0.0,0]};
export const routes=[];
export const borders=[[[-2000,10307.67],[-2021,10317],[-2113,10299],[-2193,10233],[-2235,10237],[-2267,10219],[-2415,10071],[-2585,10009],[-2596.33,10000]]];
export const decks=[];
export const edgeLight="09PQ0NDQ0NPY1tjT09PQ1tbW2NbY2NbT09PW1tPT1tbT09bZ1tbW09bW1tjb2dvb2NbZ2dnZ09bZ2dnY1tnW1tPT2dnZ29jW2dnW1tnW09nW2dnW2dnT2dnQ09bW09bT09bW1tPT2dvb1tPT1tDOy9DQ2dnT09DQy9DOztDQztDQ1tbLztDQ09DQztDQ0NDLy87QzsvOzsvOyM7LyMvLy8vLyMjIyMXOzsvO0MvOzs7LzsjOzsvIyMjIyMvOyMXLyMjIyMjLy8XIxcXLyMjIyMXIyMLFyMXFwsXCxcXCxcXIxcLFwsDCxcLFwsXCvcDCwsjFxcjLyMXFy8jOyMLIztDLwMLLyMDCyMXFyMXCwsjFxcXIxcvAw7XAwsLCwsXFwsLFwMXFwMLFwsXFwsXFyMLFwsLFxcLCwMLCwsDCwMC9wsDAwsDAwMLCwL3AwsC9wsDAwr3AwMLAwsLAwL3CwL3Cwr3CvcLAvb3Cwr29vb3AwMDFwL3Avb3CwsLAwsXFxcXCwsDAwMDAwMLFwMC9vb26ur3AwMXAwsLAvcDAwsXCwMXCwMLFwr3Cwr29vcK9vb29wMDAvcDAwMW9wsLCvb3AvcDAvcK9wMLAwMDFxcvFvcLCwMLAvcLAwMLCwMLCwL3Cwr29wsC9wsDAwMLIwr29vcLC0MvLy83Oy8vIyMLIxcLCvbeyrZuUnqOjqLKyt7W3vcLAwsjCxcXCy87T09bQzcW9tbevpaWZin6QtbKboaGyvb24srKyrbCwsLCwsLCysrKysrK1uLK1t7W1tbe6ure6vbe9vbrAxcLCxcXCyMjFxcjFyMvOzs7OyMjLy8vLy87L0NPT0NPOzs7T09PT09PT1tbW1tjY2NnY29jY2N7b2NbY29vY1tPW0NPW1tDQ087QztDOyM7OyM7Oy8vOzs7OztDOyM7OyM7OyMjIyMjCwsXFwsXCwsXFxcLCwsXCwsXIwsXIxcjIyMjLy8vIy8vLy87Nzc7Ny9PQ0NPQ0NDT09PQ09bT09PW083Q09PN0NDQ09bT0NbT09PT2+HQwMvT1tbW1tPY2NjY2NPY1tjW2NjT2NjT2NvY2NjY2NjY3tjY297b2Nje29vY297Y2NvW2NvY2Nje3t7b2Nve3tvY297b29ve3t7b3t7b297e2Nve3t7Y297g3tje4N7Y3t7b3d7g2N7e2+De4ODd3d3g4ODg3d3e4N3g4N3g4N3g3t3g3t3d4N7b4N7b3eDj4Nvd3d7b297b2N3e3dvd2N3g3d3d4N3d4OPb2+De2NbW3t7b3uPm08DQ3d3b1dvb3djY29jd29jW09PW1tPN0NPN0NDOzs7L09PO09jQ0NbY0NDT09POztDQ1tDIyMvLxcvQyMvLurq9urK4t8jbwrXCyMiqirjAt7q9t7e3r7W3sre1srW3tbe1t7e3t7e3t7e6vbe6vb26t7q6tbW4tbW4tbe1tb26tbe9urq6urq3ure3t7q6t7q3t7e3t7q6urq9urq9vb29urq6urq9ure6vb29vb29vb26vb26vb26vb29ur29ur29wL3AwsDAwMDCwsC9vcDAwL3AwL3Cvb3CwL29wMC9wsXFurq9wMLFwsDFvb3CwL3Aur3Cvb29ur26vb29t73Avbq9vbq9wMDAvb3AwL26vb29vb3AwL3Avb3AvcDFwsC9vcC9wsLCyMXFwsDCwsLIxcXFwsjIyMXFyMjIxcvLyMvOzs7Ly8jCyMjFyMXFyMXFwsLI4d3DyNDIy8vO0NDL0NDQy9PT0NDQzs7W09DT09DT09bW1tbW1tvW2dPW1tbW2djY09bY2dnb1tjY09jY29vb3t7e2Nbb3uHe3uHb297e3t7e4d7j3t7j3uHe3t7Y1tPT087Ly8XT2LrAy8XCyMC9ur3DuK2yuLWyt7e3urq6t7W1tbeytbKvsrW1tbKyr7W3srKvr7Kysre1srWyuLq6t7Kyr7K1tbK1tbW3ure1tbe9wMW9tZylyMXAwMK3qLjQwsK9wMC9wsC9wMDAwsDCxcXFxcLCxcXFwsLAxcXCvcXFwMDCwL3CwsLAwMLCwMLCxcC9wMK9wMLCwMLCwsDCwr3CwsDAvcDAwMDAwMLFwsLAwsLCwMLCwMDAwsXAwMDCwL29wsLCwsLIxcXCwsLCxcLCwMLCwsDCyMXCvcDCwsLCwsjIwsDCwsLIwsXIyMjIyMjLzsjFyMjIyMCvvdDIxcjFwsjLy8vIyMjFxcXFxcLCxcXCxcjFxcjFxcXFxcXFxcXFxcjIyMXIyMjIyMjIyMjIyMvLy8jFxcXIyMjIyMjLyMjFyMjIyMvLyMjIy8jIyMjIyMjLyMjLy8vIy8jIyMjFyMvFy87Ly87Ly8vIzsvIyMjIy8vLzsjLy8vLy8vLy87Ozs7Oy8vO0NDO087O087OztDL0NDO0NPT0NDQ1tPT1tPT09PT1tPQ1tPT09PT09PT087T09PT0NDT09PT1tbY1tbW1tPW2NbY2NvY29jb3tjW29ve2Nve297e3tvb3tve4OPj4Nve4OPj3t7e4N7e3t7e3uPe297e3tjb29PW2NbT2NPY0M7Lzs7Q0M7O0MXC0MvCwLq1railpaiqpaOlpaiqqq+tra+ytbW3tbW3uL3AwMDAwMDCyMLAyMvIyM7Nzc3N0NPT0NPT1djY1dPT08vL";
export const parcels={"area_w933312568":["","farmland · mapped area",0.0,2,0,0],"way_w24157763":["New House Farm Bridleway","bridleway · 2 m mapped",2.0,7,0,0],"way_w15456198":["","secondary · 7.15 m inferred",7.15,9,0,0]};
