// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_12_30",[
box("site",1000,1000,0.5,"#dfddc4").at(8500,26500,-0.5),
group("field",[
extrude("field_area_w1079976776_0",[[9000,26076.52],[9000,26000],[8949.31,26000],[8993.14,26061.28]],0.01,[],"#c7cb92"),
extrude("field_area_w1079976778_0",[[9000,26380.71],[9000,26276.99],[8994.59,26277.59],[8984.28,26262.48],[8840.91,26295.52],[8852.32,26362.39]],0.01,[],"#cbc692"),
]),
group("yard",[
extrude("yard_area_w35557089_0",[[8973.05,26839.95],[9000,26852.79],[9000,26791.75]],0.01,[],"#cfc2ab"),
]),
group("trail",[
extrude("trail_way_w43483341_0",[[8415.78,26863.94],[8449.52,26587.03],[8449.43,26586.39],[8449.03,26585.88],[8448.43,26585.64],[8447.79,26585.73],[8447.28,26586.13],[8447.04,26586.73],[8413.3,26863.65],[8397.84,27000],[8400.36,27000]],0.01,[],"#baaa8d"),
]),
group("road",[
extrude("road_way_w25579143_0",[[8004.78,26231.6],[8040.27,26265.49],[8085.53,26297.01],[8120.3,26323.56],[8173.76,26364.82],[8202.88,26384.33],[8234.72,26408.16],[8299.98,26460.09],[8379.81,26522.36],[8413.17,26553.98],[8446.62,26588.68],[8494.5,26627.79],[8516.34,26641.03],[8574.62,26670.7],[8660.69,26713.28],[8715.98,26732.51],[8773.27,26751.76],[8825.79,26772.6],[8876.08,26796.76],[8972,26842.17],[9000,26855.5],[9000,26850.08],[8974.1,26837.74],[8878.19,26792.33],[8827.75,26768.11],[8774.95,26747.15],[8717.56,26727.87],[8662.59,26708.75],[8576.82,26666.32],[8518.72,26636.75],[8497.34,26623.78],[8449.94,26585.07],[8416.62,26550.5],[8383.01,26518.64],[8303.02,26456.24],[8237.71,26404.28],[8205.71,26380.33],[8176.62,26360.84],[8123.29,26319.68],[8088.41,26293.05],[8043.38,26261.69],[8008.28,26228.16],[8000,26219.21],[8000,26226.43]],0.01,[],"#918e89"),
extrude("road_way_w35557088_0",[[8989.3,26933.83],[9000,26909.28],[9000,26894.54],[8998.69,26896.39],[8983.37,26931.53],[8960.14,27000],[8966.85,27000]],0.01,[],"#918e89"),
]),
group("wood",[
extrude("wood_os_2df29042d27449e6b6850055174042dc_0",[[8299.26,26267.28],[8331.26,26235.58],[8353.06,26215.58],[8358.36,26209.58],[8368.96,26199.78],[8370.56,26195.38],[8374.26,26191.98],[8339.2,26163.92],[8263.34,26276],[8263.06,26279.68],[8294.16,26275.38]],0.01,[],"#75a680"),
extrude("wood_os_b0407e07b4514e3e90efe165f04a1fb5_0",[[8476.08,26167.27],[8537.52,26141.99],[8584.42,26128.19],[8612.48,26118.53],[8611.22,26115.99],[8603.42,26107.99],[8552.02,26064.19],[8550.82,26062.39],[8550.55,26060.39],[8558.77,26012.81],[8561.83,26000],[8550.23,26000],[8548.91,26002.71]],0.01,[],"#75a680"),
]),
])
}
export const paths=[];
export const sites=[];
export const sources={"os_2df29042d27449e6b6850055174042dc":["","Woodland",0.0,0],"os_b0407e07b4514e3e90efe165f04a1fb5":["","Woodland",0.0,0]};
export const routes=[];
export const borders=[];
export const decks=[];
export const edgeLight="xcDIwsLFwsXFxcLCxcXIxcXAxcjIwMLFwsjIxcjFwsXIyMLCxcXIyMjIxcLFwsLFxcXIxcjFyMjIyMjIyMjFxcXCxcjCwsXFyMXCxcXIyMXFxcjIyMvLyMjIxcjIyMvIy8jO0M7LzsjOy8LCyMjIztDOztDZ08C3t7q3wMLCxcXIxcLCwMK9wsXCvcLIyMjIxcLCwsXIwsXCwsLCwsLFwsXCxcLCwMXCwsLCwsDAwMXAxcLCurW1xcDAwsDCwMDCwr3AwsDCwsDAwsDAwMLFwsDCwMLAwsDAwsLCwsjIwsLCwsXFwr3CyMLAwsjAwMjIwsLIwsLFyMLFyMjFyMjFwsXIwsLCxcXIyMjFwsXIyMjFwsjIwsLFyMvFvcLCwsXFwsLAxcjCwMLFxcLFxcXIwsLIxcXIyMjFxcjCxcjCwMXIxcLCxcjIxcLIyMjFxcXFyMjIwsLCyMjIwsXIxcXFwMLFwsXFwsLCwsDCyMXCwMXFxcXCyMXCwsLCxcLCyMjCwsXIxcDFwsLCwsXFxcXFxcXCxcXFxcLIyMXFyMLIwsLCwMLCwLq7vb3Ny8vIwsLAwsLAwsLAvcDDw8PAwMDAw8DCwsDAwMDAwr3AxcXCwMjIwsXZ1riepbrFyMvOyMXLzsjIyMjIyMjIyMvLyMjOzsjLyMvLyL7AxcjCwsXFxcLFwsLCxcjFxcXCwsXCyMjIwsXFwsXFxcjIyMXCyMjIyMXFxcLFyMLCxcjIxcXFxcjIyMXIyMXIyMvIwsjIyMvIxcjIyMjIyMjIyMLIyMXIyMLFyMXFyMjCwsXIxcLCyMXFyMjFxcjFxcjCxcXCxcjFxcXFyMjFxcLIxcLAxcLCxcDFwsLCyMXCwsLFxcjCwMLCwsLCxcXCxcjFyMjFwsXCwMLQzsi9urKwsLXFyMXAwsjIxb3Cwrq3wMXAwsXIy8jLzsvO09PLy8vOy8jIyMjIyMvOyMvIy8jLy8jIxcjCwMXAwMXLy8LCxcXIyMjFwsXFxcjIxcXFxcjCxcjCxcXCwsXCwsLAwsXIwsDCwsLAwsK9wr3Avb29vb3AwMC9wMDAwMK9wL3AvcC9vcC9wsK9vcLCwMK9vcDCwL29wMDAwMC9vcDAvcLCwMC9vb29wL26wL29vb26vbq6vbe9wMC9ur29t7W6ure3t729wLq9wMDCwsK9usDAvcDCuqieqLrLyMLCxcC6vb29wrq6vcLAvb3Cwrq9wL26vcC9vcDCvb3CwsXFxcK9wsK9wMLFwL3CxcLIyMXFyMXFxcvLxcXLyMjIy8jLy8vQ1tjTy8jLzs7Q0M7W1svL1s7DvcvQzs7IzsvIyMvOzsvIxcXCwsLCwsLFwsDFwsLCxcLCwsDAwsXCwsDCwsDAwsLCwL3AwMDCwsLCxcXIy8jIyMXFxcjCwsXCwsXFxcXFxcXIyMLFwsXCwsLFwsLCyMjIxcXCwsjFxcLFxcXFwsXCwsDFwMC9vcC9ure3r6+9vcDAzvLy087O0MvOyMLCxcjIyMW9wL3AwsLFwsDCyMXCxcDAyMC9wMLCwMLCwMXCwMXCvcLIwsDCyMLAwsLCwsLCwMLCwMLFwMDCxcLAwsLAwsjCvcLCwMLCwsLCwsLFyMjIzsvIyMjLyMvLxcjFwr3AxcC9ur3CwsLCwsLFy8jIwMDAvcLCwL3AwsXCwMDFxcDAwsLCxcDAwsDAwMLAwMDCwMDCwMXFwsLCxcLFwMDFxcDCwsLAwsXCwsLCwsXCwsLCvcLFxcLAwsLCwsjFyMXFwsLFwsLFyMjFxcXAwsjFxcjIyMjFyMjIxcXFxcXFxcXFxcjIwsXIxcXFyMjCxcLIyMXCwsXIxcLCyMjFyMXCwsLCwsLCwsLCwsLCxcjIyMXLyMXCxcjFxcXIxcXCyMjCwsjFyMjIyMXIy8jCxcjFxcXFyMXCwsXIxcLFwsjCwsjCwMLFyMLCyMXCxcXFxcLCxcXCwsLCwsDAwsLAwMDAwMXFxcXFxcXIyMXFwsLCyMjFxb3Iy8vIyMjIyMvIyM7Iy8jIyMjIyMXIyMvIy8jIy8vQ087OztDLy9bQy8C9wsW6ta291uPo6+XbzsvLyMLFyMXLyMXFyMjIxcXCxcXFwMXCxcjIxcXAxcLCyMjLyMXFxcjFxcXFyMvIyMXIxcjLyMjIy8XFy8XCyMvFwsLIzs7LzsK4sMXbwrK1y9bTzsvFxc7IyMvLyMvIyM7IyMjIyMvIyMvOzsvOyM7LyMjFyMXFxcXFwsLFy8vLyMLFxcXIyMDCztbIwsjFxcjCwsDIy8LIyMjFy8jFyMXCxcLCwMLCwMLCxcLCwsLFxcXAwsDAwsDFxcvLwsLCwsLAxcDAyMXCwMDCwsDAwsLCwMLAwMK9wsXCwMXCwMLIy8jCxcDFxcXIxcDAwMLCwMC9wMLFxcLLwsLIyMjFxcXFwsXFxcjAwsXFy8LAxcLCwsXCwMjAwMjCwsLCyMXAwsLCwsDCwsLFwMLCxcW6wMXFxcLLzsW9vcXOxcDLy8vAwsvLxb3AxcjFwMXFyMK9usDIyMvOy87FwsXCyMjLy8W6usDLzsXCvcDIy8jIwsK4uMLTxbK6wMXLxcXIyMjIzsjAwMLIyMjIxcjCxcjIxcXIyMW1wMvLyMXFyMvIxcXIyMLFxcLCwsLFwsLFxcjFyMjLzsvI0MvIzs7Ly87I";
export const parcels={"area_w1079976776":["","farmland · mapped area",0.0,1,0,0],"area_w1079976778":["","farmland · mapped area",0.0,1,0,0],"area_w35557089":["","farmyard · mapped area",0.0,5,0,0],"way_w43483341":["","bridleway · 2.5 m inferred",2.5,5,0,0],"way_w25579143":["","unclassified · 4.9 m inferred",4.9,7,0,0],"way_w35557088":["Star Lane","tertiary · 6.35 m inferred",6.35,12,0,0]};
