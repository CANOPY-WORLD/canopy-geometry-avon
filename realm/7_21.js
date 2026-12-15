// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_7_21",[
box("site",1000,1000,0.5,"#dfddc4").at(3500,17500,-0.5),
group("wood",[
extrude("wood_os_de812e3e64ad4f3bac8681ec90ff3656_0",[[3251.11,17697.45],[3273.59,17687.08],[3274.71,17691.49],[3298.8,17691.2],[3320.6,17689.6],[3330.4,17688.7],[3385.88,17679.51],[3412.16,17676.3],[3463.96,17673.09],[3505.02,17667.83],[3502.54,17628.7],[3494.57,17632.48],[3427.26,17639.63],[3330.42,17646.61],[3264.04,17653.45],[3262.82,17648.18],[3240.02,17653.17],[3245.34,17676.75]],0.01,[],"#75a680"),
]),
group("pond",[
extrude("pond_os_454ff22feedb432aad9f959c55490040_0",[[3236.07,17632.58],[3238.57,17640.08],[3246.57,17638.88],[3243.78,17626.6],[3235.57,17628.68]],0.01,[],"#398cae"),
extrude("pond_os_954c6733bbe549cd982eedd09169f522_0",[[3237.17,17642.15],[3240.02,17653.17],[3249.15,17651.09],[3246.87,17640.78]],0.01,[],"#398cae"),
]),
])
}
export const paths=[];
export const sites=[];
export const sources={"os_454ff22feedb432aad9f959c55490040":["","SurfaceWater_Area",0.0,0],"os_954c6733bbe549cd982eedd09169f522":["","SurfaceWater_Area",0.0,0],"os_de812e3e64ad4f3bac8681ec90ff3656":["","Woodland",0.0,0]};
export const routes=[];
export const borders=[];
export const decks=[];
export const edgeLight="uLW1sL3DuLCxsLK4wL26uL26urW4uLi6uLW4tbK1tbK1tbi1s7WzsLO1srOwrbOysrOysrK4w72wraqqsrWytbW1srCwsrK4srK1srC1uLKttbWysLK4uLK1tbW4uLi4uri9vbiyuLW1tbK1srK4uLi6uLi9uLu4uLW4uriyuLi1uri4usDAurrAvb29vcC9vbq9vbq4urq9vbq9urq9vb3AwMC6uL29uLq6uLi4uLW1vb26wMLCunFuqs7Lvbq1tbWyr7K1tbq3uL29wsXFyMjLzsvOztDT09PQ1tjY2NbY2NjY1tPW09bQztDT0NPNztDOzs7LzsvIyMjIyMjIyMXCwsXIyMXCxcXCxcXFxcLAxcXFxcXFyMXFyMjIyMXLyMjIyMjLxcC+zdDLzsvOy87Oy8vLzsvIy8jLyMXIyMXFyMjIyMjFxcjIyMjLyMjIyMvLyMjIyMjIyMvIyMXIy8XFxcjIyMjFyMjCyMXFyMXFwMLIyMLIyMjLyMjLy8vLyMjOzsvIyMjIy8jIyMjCxcjIxcjFxcXIxcXFxcjFwsLFwsXCwsLFxcvIxcLIwsLAwsC9vcLCwsLAwL3Avb3CvcDCwMLCwsDAwsXAvcDCwMLCwMXCxcXFxcXFyMjFxcjFwMLCwL3Avb3CvcLCwsDCxcXIyMvIyMjIyMjLy8XIxcXFyMjFyMXFyMXFxcXFyMXIyMXCxcLIxcXIyMjIyMvQzsi6wsLCxcjIwsDAwsLFxcXFxcXFxcXFxcXFyMjCxcjIyMjFwsXFyMXCwsXIwsDFyMLAxcLCyMLFxcLFxcXIxcLCxcXCxcjFxcXIwsXFwsLFwsDAwsXFwsLCwsLCwsDCwsXCwMXIxcDFxcLFxcLIxcXIyMjFy8vLzsjO0NPQztDQ0M7L0M7Q0NPQ0NPT2+LYwMLL08jCwr3C0Nbo7eHAtbK9xcvFwMDCwsXFxcXFyMjIy8vOyMXFyMjFyMXCxcjFyMjLzsjFyMjFyMvLyMjIyMjFwsLCyMXIyMjCwsLIyMjIy8jIyMjFwsjIyMXCwsjIxcLFyMjFyMjIyMjCxcjCwMXFxcLCxcLIyMLFxcLFxcLFxcjIy8vIyMvLyMjFwsXFxcjFxcjCxcXFwsLCwMLFwMXCwsXFyMLFyMXFyMjFxcXFyMLFxcXCxcjFwsjIyMjIxcC4vcXFyMjFsrK1vcDCwsLCxcjLy8vIy87OzsvIwsjLy8XLzs7IwsLCyMXIy8vIy8jIyMjFxcLCwsLFyMXCwsLCvcLIxcLAwsLCwsLCwsLFyMjIxcK9vcDAwMXIyMLAvb3CwLq9wsjCvcLCwMDCvb29xcXAwMDCvcXCuMCrsbXFvb27tbi4s7i4tbGxs7Ozs7O1tbW1tbW6urq6ur29vbq9wMC9usC6uLi4urq4wMLCwsLCwsDAwMjFwsLAxcLAwsDCyMLCwsjFwsXFwsXIyMLCyMLFxcXFxcjIyMjIyMjFy8jFxcXIwsXCxcLCwsDCyMjFxcvLxcXFwsXCxcDCwr2ytcDQzsjIwsXFwsXFxcXCwMDCyMLCwsjFxcjIyMjIyMXIzs7Oy8vOzs7Q0NDQ0M7Q0M7L0M7O0NDQ09DT0NDO0NDQ0NDOy87L0MvIyMjIxcLIwsDCwsDAwr29wMXCwsXCxcjLyMjLzsvOy87Qzs7QztDW09DQ1tDQ1tDQ0NPQy8vOy8vLy8vLy8jIyMjLxcLFyMXCwsLCwsDAwLq9wL29wMLCwMLCvcC9ur29vcDAwMLCwsLCxcXCwsLCwsLAwsLCwL3CwsXCwsC9wsXCvcDCxb29wsLCxcLCwsDCwMLFwsLCwsXFwsXFyMXFwsXFxcDFwL3AwsLOyMvFxcjIwsLFwsXIyMjFyMXFxcLAwsLCyMXIy87LyMvIyMvLzs7IyMjIxcXIyMjFyMXLyMXIy8jFyMjIyMvLy8jIy8vLy87Ozs7Ly8vLztDQ0MvLy87LyMvLzs7Iy87Ly8vOyMvLyMvLy8vLy8jIyMjFyMvLyMjIyMXCwsvFwr3AwL26usDAurrAwMDCwMK9ure3vcLAyMjFxcLCvb3AvcDAwsXFwL3CyMW9wMC9vb3FyMjCxcK9ur29vbq6xcXFvaq60Mu9wMDCwMC9wLq6vb26vb26vb29vb3AvcDCwsDAwL3AwsDCwsXFwsLCxcXFyMjOyMjFyMjFxcXFwsLFxcXAwsXFwsLFwsDCyMK9wsLAwsDFwMDCvcDCwMLCwsDCwsLAwMLCxcLAwMLCwsLCwsDAvcDAwMLCwsXFxcXFxcLAwMLAwsDAwMLCwsDCwsXCvcLCxcXCwsDCxcLFxcXAwsjCwMLFwsLAwMXCxcDAwMDCwsLFwsDCwsDCxcXFxcXFyMXAvb29wsXCwsXCwsLFxcjIyMXIyMXIyMXFwsLCwMLCwsLIyMjCwsLCwsjIyMXIyMXFxcjLy8vIy8jCyMXIy8jIzs7IyMvIztDO09DQ0M7Q1tbLyMvNzcvIy8XFyMXFyMXFwL3AwLq4uLq6uLW6vb24uLW9urq9uL29uMC9tbq9vcLCwMLCxcLCwL3AwMC9wsLCwsDAwMjCwsDAxcLAwsLFxcXFwsDCxcLFxcLFwr3FwsDAwsXCxcXFxcXCwsjFwr3CxcK9wMXFxcLCwsLAwsLAwsXFxcLFxcDAwMDCwsLCwsXFxcW9wMLFxcDC";
