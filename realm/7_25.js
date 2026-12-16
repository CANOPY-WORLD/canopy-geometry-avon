// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_7_25",[
box("site",1000,1000,0.5,"#dfddc4").at(3500,21500,-0.5),
group("field",[
extrude("field_area_w1010718212_0",[[3858.71,21902.5],[3619.91,22000],[3960.86,22000]],0.01,[],"#c7cb92"),
extrude("field_area_w1010718213_0",[[3679.5,21972.54],[3850.28,21901.38],[3787.66,21564.05],[3742.59,21611.42],[3701.88,21686.01],[3669.53,21708.67],[3464.64,21797.84],[3419.86,21802.23],[3378.95,21815.14],[3191.53,21894.47],[3189.88,21911.49],[3172.44,21925.16],[3125.52,21926.6],[3087.1,21918.64],[3043.18,21921.77],[3000,21934.1],[3000,22000],[3609.24,22000]],0.01,[],"#d4c996"),
]),
group("grass",[
extrude("grass_area_w1035581861_0",[[3946.17,21014.4],[4000,21029.16],[4000,21000],[3949.82,21000]],0.01,[],"#abc486"),
]),
group("neighbourhood",[
extrude("neighbourhood_area_w1035581876_0",[[3892.24,21000.41],[3892.42,21000],[3890.94,21000]],0.01,[],"#d6d1bd"),
]),
group("yard",[
extrude("yard_area_w1010242495_0",[[3052.37,21023.85],[3047.71,21000],[3000,21000],[3000,21039.49]],0.01,[],"#cfc2ab"),
extrude("yard_area_w1035581875_0",[[3949.82,21000],[3892.42,21000],[3892.24,21000.41],[3946.17,21014.4]],0.01,[],"#cfc2ab"),
]),
group("trail",[
extrude("trail_way_w106766042_0",[[3014.26,21925.93],[3096.42,21908.67],[3096.99,21908.38],[3097.35,21907.83],[3097.38,21907.19],[3097.09,21906.61],[3096.55,21906.26],[3095.9,21906.22],[3013.66,21923.5],[3000,21927.42],[3000,21930.03]],0.01,[],"#baaa8d"),
]),
group("walk",[
extrude("walk_way_w1041246491_0",[[3064.01,21631.99],[3066.63,21631.44],[3137.77,21678.83],[3174.53,21704.42],[3176.47,21704.96],[3191.86,21712.1],[3237.6,21718.64],[3345.47,21728.15],[3375.68,21726.73],[3410.74,21732.77],[3412.39,21737.55],[3419.08,21811.39],[3426.22,21869.92],[3445,22000],[3446.56,22000],[3427.76,21869.72],[3420.62,21811.23],[3413.92,21737.22],[3411.9,21731.4],[3375.78,21725.17],[3345.51,21726.6],[3237.78,21717.1],[3192.31,21710.6],[3177.01,21703.5],[3175.2,21703],[3138.64,21677.54],[3066.95,21629.79],[3064.28,21630.35],[3000,21592.56],[3000,21594.36]],0.01,[],"#c4b8a7"),
extrude("walk_way_w1041246492_0",[[3777.81,21964.82],[3728.98,21952.84],[3728.57,21952.84],[3728.23,21953.05],[3728.04,21953.4],[3728.05,21953.81],[3728.25,21954.15],[3728.61,21954.34],[3777.46,21966.33],[3930.66,22000],[3937.9,22000]],0.01,[],"#c4b8a7"),
extrude("walk_way_w1187535963_0",[[3728.44,21954.28],[3728.83,21954.36],[3729.21,21954.24],[3729.48,21953.94],[3729.56,21953.55],[3729.44,21953.17],[3729.14,21952.9],[3627.57,21901.18],[3465.37,21811.59],[3417.72,21782.64],[3417.33,21782.53],[3416.94,21782.62],[3416.65,21782.9],[3416.54,21783.28],[3416.64,21783.67],[3416.91,21783.96],[3464.6,21812.93],[3626.84,21902.55]],0.01,[],"#c4b8a7"),
]),
group("access",[
extrude("access_way_w696917056_0",[[3012.28,21000],[3008.43,21000],[3013.64,21015.24],[3015.7,21025.92],[3016.41,21032.65],[3016.75,21033.54],[3017.49,21034.13],[3018.42,21034.28],[3019.3,21033.94],[3019.9,21033.2],[3020.04,21032.27],[3019.31,21025.38],[3017.17,21014.3]],0.01,[],"#b3aaa0"),
extrude("access_way_w930898812_0",[[3894.47,21006.09],[3894.39,21007.03],[3894.79,21007.89],[3895.57,21008.43],[3896.51,21008.51],[3897.36,21008.11],[3897.91,21007.34],[3900.57,21000],[3896.69,21000]],0.01,[],"#b3aaa0"),
]),
group("road",[
extrude("road_way_w25935088_0",[[3923.78,21018.09],[4000,21039.04],[4000,21035.57],[3924.77,21014.89],[3881.99,21000],[3871.79,21000]],0.01,[],"#918e89"),
]),
group("wood",[
extrude("wood_os_680a61f9862b482892584d283aceb932_0",[[3726.88,21593.7],[3733.78,21586.28],[3719.99,21571.2],[3706.14,21552.56],[3698.89,21541.21],[3687.83,21516.62],[3661.97,21530.15],[3623.2,21552.44],[3606.14,21558.1],[3679.54,21677.59],[3684.4,21671.78]],0.01,[],"#75a680"),
extrude("wood_os_95b449e7a5bb4d519ac64aefc1a0bf5e_0",[[3640.39,21693.65],[3647.99,21691.35],[3676.21,21679.3],[3612.09,21573.85],[3607.39,21569.05],[3595.98,21565.35],[3526.59,21589.85],[3545.13,21644.01],[3554.46,21666.43],[3569.17,21694.42],[3584.79,21718],[3614.39,21704.05]],0.01,[],"#75a680"),
]),
])
}
export const paths=[];
export const sites=[];
export const sources={"os_680a61f9862b482892584d283aceb932":["","Woodland",0.0,0],"os_95b449e7a5bb4d519ac64aefc1a0bf5e":["","Woodland",0.0,0]};
export const routes=[];
export const borders=[];
export const decks=[];
export const edgeLight="wLetr7XAyMXCvb29wLWtsLjAsq2ztYRukcDAwL3AwsDCwMDCwL3CwMDAwMC9wMDAwsLCwMDCwL3Avb29ur26vbq3vb29ur29vb26vcC9wL29vb29vb29vbq9wL3Avb3AvcDCvb29wr29wMK9vb29vb29urq9vb26ure3t7e6t7e6wLq6ur29taqyure6t7KytbK1tbe1t7e9ur29wsDAwsjFwsvLztDOzs7Ozs7Q0NDQ0NDQzsjIy87LyMvIyMvIxcjFxcXFyMXIyMjIwsXIwsLFwsXCwsjFwsDAxcjCwsLCxcXCwsXCxcLFwsLIxcLFwsLIxcLIwsXFxcLAwsjFxcXFwMDCxcLFxcLCwsjIwMLCxcXCxcXCxcXCwsLCwMDCxcXCwsLCwMLCxcDCwsLAwsLCwsLCxcLFxcDCwsDFxcjLyMLAwL3L4LWtus7FwsjIxcXCwsXFxcLCxcLCxcLCyMjFxcLCxcjIxcLCxcLCxcLCxcLCyMLCxcLAwsXCwsDAxcXFwr3Cwr3CxcLAwsLCvcLCwsXCwsXFwMXIyMjIyMvLy8jCwsLFwr3AwMLAvb3Fwr3AxcC1r626wMLCxci9t7q6wsXFwsXCsq2eoL3AwMDCxcXAwsDAwsXCxcLCyMXAwMLAwsLFwsDAvb3AwL3Aur3Avb3CwL3AxcC9vb29vbq9wr29wMC9wsC9wsDAwMC9wL3Cwr3AwMDAwMXCwMLCwsLAwsK9wsLAvcDCxcDCwsDCwsDAvb3CwMDCwMLCwMDCxcXCwsXCxcDFwsDAwMDCwsLCwMLAwMjAwMLAwsjAwMLCwsLCwsLCwsLAwMLCwrq9wsLAwMDFwsDCwMLFwsLCwMLFvcDAwsLAwMLCwsDAwsLFwr3CxcXFwsXFyMLCxcXFwsXFxcXIxcLCxcLFwsXFwMXCwsLAwsXFxcLCwsLCwsXAwsLAwMDAwsLFwL3CwsLFwsDCwsLCwsDCwsXCwMLCwsDCxcLAwsLAwsDCwsDFwsDCxcK9wsK9wsK9wsXCvcLCwMLAvcLCvcLCvcLCwr3CwsDCvb3AwsDAwr3AwsC9wsXAvb29wL29wsLAxcXIy8XIwsLAwsXCwMXFwMLFwsDCwr3CwsDCxcDCwsDCxcLCwsLCxcLCxcLCwMDAwMLCwsLCwsXIwsXFxcLCxcLAwsXFwsLFxcLFxcLIyMXIxcXFxcXIyMjIwsXFyMLFyMXFwsLIwsLCwsXCwsjCwsXAwsjCwsLFxcLFyMXCxcXIwsXIxcXIwsjIxcXIxcXIyMjFxcjFxcjFxcXFyMjFxcjFxcjFxcDCwsLFxcjLxcLCwsLAwsLFy8jIwsXIwMLAwMjFxciyoaX4+PXowsDIwr3CrZeLvd3gwMLAvb29wsjCwsXFwsLFyMjAwMLCwsXFxcLAwsLCwsLCwsLCwsDFwL3Cwr26wL29vbq9vb3Awr26vcDAvcC9wsC9vcXOy8LF087Awr2yr7W9vb3CwL29vbWyt7WysK+1wsLCyMvFyMDCxcXIyMjFwsLCxcXFxcLAxcDCxcXFyMXIyMjIyMjFxcXFyMXCxcXCyMXFxcXIyMXIyMjCxcjFxcXFxcXIxcjIyMXIxcjIyMjFxcjIyMXFyMjIxcXIxcjIxcXIy8XFyMXCwsLFxcXLy8vIyMjIyMXCxcLIyMXIyMjFwsLFxcjCxcLFyMLCxcLIyMjFxcjFyMjIxcXFxcXIxcXLy8jIyMXIyMXIy8jLy8jLyMjLyMvIyMvIxcjIyMvIyMjLy8vLy8jLyMvIxcvLyMXIyMjFxcXFyM7IyNDV0MvIzs7QzsvLzs7Ozs7Ozs7Ly8jIzsvIxcXLxcXIyMXCwMDCwMK9vcC9urq6uLq9vb24vbq4urq6uLq9vbq9vbi4ur29uri9wL29uri9vcC9wMC9wMC6ur29usC9vcDAwr29wMLAvcDAvcDCvcLCwMDAwsDAvcC9vcXIy8C6wMC9wsLAwsDCwL3AwMDAvcC9vb29vb29vb29vb29vcDAwr29wMDAwMLFvbi6uLeytbLL0LKj1u3LxcjCwL29wMDCvbq9wMDCyMDAxcLFyMW9wMvFvcDCxcjCwMjLwsLOxcjIyMXIzsvLzs7Izs7QzsvOy87O0NDQ1tPT09jW09bW1tvY3dvg4uXn5+zt6+vr5unp5+Tp6eTi4t/f2NbT09DNy8vLxcDAurOpopmco6mnp6KYl5Samp2hoaWqrKyws7i6uLq4urqyur26urq9vbq9wLq9ur29uri6vbq9wMXAvb29wMDAurq9vbe3vbq6vbrAwMDCwMC9ur3AwL29vcC6vb3AwLq9vcDAwL3Cvb29wsDAvb3Awr26vb3FwsLCwMXFxcXAurq9wMDAwMDAvcDCwr3CwsC9ur3AwL3AwsC9vb26urq9vcC9urq9vb3AvcDCvcDCvb3CxcC9vb3AwMDCvb29wMC3usDAwMDAwMK9wsjCwMLCwsDCwMDCwsDAvb3AvcDAwMC9vcC9wsDAwMLCwMDFwsDAvb3AwL26wMC9ur3AwL3AvcLAwsLCwsXCwMDAxcXCwsLCwsjCwsLCwMLCwMC6vcLAxcLFxcLFwsLCwsLFxcDFyMjIyMjIyMjFxcXIyMXIyMXFxcjIwsLCwsLFxcLCwsXIxcLCwsLAwsjCwMLFyMLAxcLIyMXLxbqvyNDFwMDA";
export const parcels={"area_w1010718212":["","farmland · mapped area",0.0,2,0,0],"area_w1010718213":["","farmland · mapped area",0.0,1,0,0],"area_w1035581861":["","grass · mapped area",0.0,3,0,0],"area_w1035581876":["","residential · mapped area",0.0,1,0,0],"area_w1010242495":["","farmyard · mapped area",0.0,2,0,0],"area_w1035581875":["","farmyard · mapped area",0.0,2,0,0],"way_w106766042":["Haymead Lane","track · 2.5 m inferred",2.5,1,0,0],"way_w1041246491":["","footway · 1.55 m inferred",1.55,3,0,0],"way_w1041246492":["","footway · 1.55 m inferred",1.55,3,0,0],"way_w1187535963":["","footway · 1.55 m inferred",1.55,1,0,0],"way_w696917056":["","service · 3.65 m inferred",3.65,2,0,0],"way_w930898812":["","service · 3.65 m inferred",3.65,1,0,0],"way_w25935088":["Tetbury Lane","unclassified · 3.35 m from lanes",3.35,13,0,0]};
