// ENU metres. OS OpenData, Environment Agency, Welsh Government, Defra and © OpenStreetMap contributors. See SOURCES.md.
// Tidal water is a mapped extent. Intertidal ground is independently switchable. No datum is assumed for a tide stage.
export default function build({group,box,extrude}){
return group("realm_-33_17",[
box("site",1000,1000,0.5,"#dfddc4").at(-36500,13500,-0.5),
group("wetland",[
extrude("wetland_area_r21746116_0",[[-36988.5,13508.33],[-36971.61,13513.06],[-36961.26,13519.91],[-36956.68,13526.41],[-36952.89,13534.15],[-36954.42,13544.81],[-36963.32,13556.39],[-37000,13572.15],[-37000,13591.46],[-36676.95,13762.11],[-36778.1,14000],[-36000,14000],[-36000,13000],[-37000,13000],[-37000,13503.91]],0.01,[],"#92b6a0"),
extrude("wetland_area_r21746117_0",[[-36676.95,13762.11],[-37000,13591.46],[-37000,14000],[-36778.1,14000]],0.01,[],"#92b6a0"),
]),
group("tidal",[
extrude("tidal_os_03172d4aabed470d8d122125ce230913_0",[[-37000,13000],[-37000,14000],[-36000,14000],[-36000,13000]],0.01,[],"#347e99"),
]),
group("foreshore",[
extrude("foreshore_os_54f812bb75a144f191dad98b466430a6_0",[[-36976.13,13511.69],[-36969.37,13515.32],[-36964.01,13519.62],[-36960.51,13523.77],[-36958.09,13528.26],[-36956.88,13532.81],[-36956.85,13537.47],[-36958.02,13542.15],[-36960.39,13546.85],[-36968.5,13555.92],[-36974.69,13560.38],[-36982.08,13564.31],[-37000,13570.54],[-37000,14000],[-36000,14000],[-36000,13000],[-37000,13000],[-37000,13503.4]],0.01,[],"#acac87"),
]),
])
}
export const paths=[["tideedge_os_29793d28809145639fd7e5096afa07eb_0",[[-37000,13503.4],[-36976.13,13511.69],[-36969.37,13515.32],[-36964.01,13519.62],[-36960.51,13523.77],[-36958.09,13528.26],[-36956.88,13532.81],[-36956.85,13537.47],[-36958.02,13542.15],[-36960.39,13546.85],[-36968.5,13555.92],[-36974.69,13560.38],[-36982.08,13564.31],[-37000,13570.54]]]];
export const sites=[];
export const sources={"os_54f812bb75a144f191dad98b466430a6":["Intertidal ground","Foreshore",0.0,0],"os_03172d4aabed470d8d122125ce230913":["","TidalWater",0.0,0],"os_29793d28809145639fd7e5096afa07eb":["Low Water Mark","Low Water Mark",0.75,0]};
export const routes=[];
export const borders=[];
export const decks=[];
export const edgeLight="yMjOy8vOxcjFwMLCxc7FwMLIy8vIy8XAxcLFxcvIy8LCy9DOxcjLyMjFyM7IyMXCyMjQ0MvFy9DCwsjQzsjLxcLL1tDFxcjIyMjIyMjIxcXAyMvFwMjOwsXOy8XTy8XIxcXIy8jIwsXOyMW9wMvTy73Fy8XCxdDOwsXFwMvQy8jCyMvFwsLIyMjLxcvTxcXIyMXCy8XFxcjOyMjLy8jCvcLF0M7FyMvIxcXIyM7LzsXCwMDCxcjLy8vLy8jCwsjIyMXI0MvAyMvLwMXIyMvOyMvLyMXIxcLOy8jL09DLxcjLxcjLy8jIyMjIzsjFyMjFxcjIzsXFzsXIy8XIyMjFyM7Oy8jLyMXIxcLOzsjFyM7LxcXFyMvIyMvLyMXIyMvIyMjFwsjIyMvIyMjLy8vAvcjOyMXFy8vIyMjLxcXFyMjIyMjIyMjCwsjIyMjFxcXFyMvLyMjFyMXIyMXFyM7QzsjFxcXIyMjLy8vIyMvIxcXIxcjLyMjIyMXIyMjFxcXFyMXIy8jFxcjFwsXIyMvIyNDLxcvIxcXLyMLAxcXIxcvO0M7IxcXCyMvOzs7Ly8jFy8XFyMjIyMjLyMXFyMjIyMvOyMjLxcXIy8jFwsXLyMvLy8jIyMXFxcjFyMvLyMjIxcLCy8XAyMjCwsXIy8vIxcvLy8vIxcjFwsLCwsXCwsLCxcLCwsDAyMK9wsLAwsDFwMLCwsLCwMLIyMLAvcXFyMXAxcDAyMjCyMLFxcLIyLrCxcjAwsDLxcvCyMXFwsvIwMXLwMDFyMXW0NDOxcjIy8XCwsK9t73FyMXFyMLAur26usDAwMC6wMXAy8C9xcLFvb3CvcXCxcjOy8jFyMLFyMjIyMjCxcXCwsXFwsXIyMvO0MvIyMjFwMLIxcjFwsXFyMvOy8vLyMjLzsXIyMjIwsC1srK3wMXL1tvZ1tDLyMjLzs7LyMvOzsvIyM7Oy8vLzs7IyMjIyMjIy87OyMjLy87OyMjIyMjIyMjIyMjIyMjIy8vOzsjIzs7IyMjIyMjIy87IyMvOy8XIy8jIyM7Ly8XIyMvIyMXFxcjIwsC9yMvFyMjFyMjCxcXCxcLFyMXFxcXFyMXIyMjAxcXIyMjOy8jFy87FxcjIyM7LzsvLy8LLwsLAwMLLxcvIzsXFy8XFwsjIyMXFwsjLxcXFyMjLy8jOzsvLy8XFy8XLwsjFxcXIyMjFyMjFy8jOyMjOy8jLy8vL09DIy8jLyMjLxcjCy8vFyMjFzsXFyM7FwsvIxcLIxcXCxcjOyMXFyMLIxcXFwsXIxcjAxcvFxcXIwsjFy8jAwsjFwMjFwMXCxcXAxcXFyMLFwsXIwMjIyMvFyMvFyMvCwsDCwsLLyMXCxcjIy8jFy87O0MXAwMXIwMLLyMjCxcXFyMjIzsvIyMjIxcDCzsvLyMjLyMvFxcLCxcjIyMXIyMvIyMvLyMjIyMjIyMjIyMjIyMXFyMLCyMXFxcjIyMjIyMXIy8jIy8vIyMjCwMLAwMDFxcDCy8K6wMLO0NDOwsDFwMDCxcDAxdDOyMvLyMjLxcLFxcLCwsDIzs7FxcXFyMvLyMjLy8jC0M3Fxc7OzsjCxcvOxbq9w8XFyMjFvcDIwL3L0MvFxcLFxcvL0NvW0MjLy8vOztPIwsDAxcXFxcvT08jO0MvFxcjCxcLCwsLFy87IxcLFw8K9ur3IxcPAxcjI0NDIyMXL0NDIwMDIyMjLyMXLxcLFxcDCyMjLy8XCvbrAwMLCwMLIyM7NxcXIyMDCxcC9w8LCwsXIyM7IzsvIwMXCwNbh0MW6usXQzsjIy9DOyMjIyMvLyMLFxcjIyMjIy8jIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjLyMjIyMjFyMXFxcLFwsXIwMC9vcXAwMDAwMvCyLq9wsXFws7LwsLFxcXCxcLAxcLCwsjFy8DCyMvFy8vFwsDFvcLAvcLFxcDCwsLAwsXLxcXCwMXAxcXCvcDIwMDFxcLIwsLFvb3CxcXFwsjFyMvOy8jIxcLLy8XFyMvIyMLIzsvIxcvIyMjIyMXLyMXFxcLFyMjIyMjCyMLIzsvCyMXFxcXFwsDFxcjFyMvFyMjLyMXLyMXFxcjFwsjIyMXLzsvFxc7LwsXIxcXFy87FyMjFxcXIyMXFyMjIy8jIy8jFy8XFy8jIy8vFyMjIyMjFy9DFyMjIxcLFy8jIxcXLyMXLxcXFy8XLyMvIy8vFyMvFy8jIy8jIy8XIyMXLxcXI0MvIyMvIyMjLy8jFyMvIxcjTy8XIzs7IyMvIwsvLzsXCyMXO0MjIy9DIxcjIyM7IyMXFxcjLwsXCwsXIyMjOy8XIyM7Fy9DQzs7IyMvOy87IwsXLyM7FyM7Iy9DQzsvOztDQ0MXIyMjIyMjIy9bQxcjIy8vQzsLFy8vOy8XIyMjIxcLIy8vIyMLFyMXIy8vCwsXCyMjO0M7IwsLOzsjIzs7Lw8XIy8jFyMjLzsjFyMvLy8jFyMvOzcXCyMjAwsvLyMXLyMjOy8vQzsvLyMjLxcvOzsvCyMLFyM7LxcLIxcXCxcLIyMvOy87Q0MjLy8jOxcXIxcLIwsDFyMvFyMLCvcjLy8vFwL3CwMDFwL3Iy8jFwsDAxcjIyMXIyMvIwsXIwsjLy8jIyMXIzsjFxcXIzsvIxcjCyMvIyMvIxcDIyMXLxcjI";
export const parcels={"area_r21746116":["","wetland · mapped area",0.0,1,0,0],"area_r21746117":["","wetland · mapped area",0.0,1,0,0]};
export const waterRelief=[1392596,24012,12,3996,12,67858,10,3994,10];
