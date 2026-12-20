// ENU metres. OS OpenData, Environment Agency, Welsh Government, Defra and © OpenStreetMap contributors. See SOURCES.md.
// Tidal water is a mapped extent. Intertidal ground is independently switchable. No datum is assumed for a tide stage.
export default function build({group,box,extrude}){
return group("realm_-21_23",[
box("site",1000,1000,0.5,"#dfddc4").at(-24500,19500,-0.5),
group("rock",[
extrude("rock_area_w546137666_0",[[-24997.9,19994.8],[-24987.24,20000],[-24933.1,20000],[-24928.04,19996.4],[-24913.25,19988.86],[-24928.22,19976.39],[-24952.13,19961.04],[-24983.49,19944.27],[-25000,19921.9],[-25000,19993.63]],0.01,[],"#b6aba1"),
]),
group("wetland",[
extrude("wetland_area_w545883905_0",[[-24000,19085.87],[-24000,19000],[-24058.85,19000]],0.01,[],"#92b6a0"),
extrude("wetland_area_w546137673_0",[[-24913.25,19988.86],[-24928.04,19996.4],[-24933.1,20000],[-24902.66,20000]],0.01,[],"#92b6a0"),
extrude("wetland_area_w546137673_1",[[-24997.9,19994.8],[-25000,19993.63],[-25000,20000],[-24987.24,20000]],0.01,[],"#92b6a0"),
]),
group("tidal",[
extrude("tidal_os_bd196b62a9854e3284fb66edf4ebd70d_0",[[-24000,20000],[-24000,19000],[-25000,19000],[-25000,20000]],0.01,[],"#347e99"),
]),
group("foreshore",[
extrude("foreshore_os_a80da1e03407496587ab408c7a2ff43c_0",[[-24944.53,19982.96],[-24949.47,19977.33],[-24959.42,19969.16],[-24989.91,19949.05],[-25000,19941.35],[-25000,20000],[-24937.19,20000],[-24940.88,19988.95]],0.01,[],"#acac87"),
extrude("foreshore_os_b803a4b9d8c54776965638a4b5ea36ee_0",[[-24058.09,19004.12],[-24005.46,19076.95],[-24000,19085.58],[-24000,19000],[-24060.81,19000]],0.01,[],"#acac87"),
]),
])
}
export const paths=[["centreline_or_d05910bca044494a98db91cb42331a87_0",[[-24383.89,20000],[-24667.83,19590.02],[-25000,19354.41]]],["tideedge_os_7e6773730c10423e9d2f12a63fc4c4f3_0",[[-25000,19941.35],[-24989.91,19949.05],[-24959.42,19969.16],[-24949.47,19977.33],[-24944.53,19982.96],[-24940.88,19988.95],[-24937.19,20000]]],["tideedge_os_95211f562b64464c956bb0893d0e73a4_0",[[-24000,19085.58],[-24005.46,19076.95],[-24058.09,19004.12],[-24060.81,19000]]]];
export const sites=[];
export const sources={"or_d05910bca044494a98db91cb42331a87":["Afon Hafren","tidalRiver",0.0,0],"os_a80da1e03407496587ab408c7a2ff43c":["Intertidal ground","Foreshore",0.0,0],"os_b803a4b9d8c54776965638a4b5ea36ee":["Intertidal ground","Foreshore",0.0,0],"os_bd196b62a9854e3284fb66edf4ebd70d":["","TidalWater",0.0,0],"os_7e6773730c10423e9d2f12a63fc4c4f3":["Low Water Mark","Low Water Mark",0.75,0],"os_95211f562b64464c956bb0893d0e73a4":["Low Water Mark","Low Water Mark",0.75,0]};
export const routes=[];
export const borders=[];
export const decks=[];
export const edgeLight="yMjIxcXIy8jFxcjIxcXFy8jFxcjLy8jCxcvIxcjLyMjIy8jFy8XLwsjLxcLOzsXFxcvLyMjLxcjIyMjIxcjLxcjIxcvIxcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjLyMLIyMjLyMvLxcvIyMjIyMjIyMvIxcvIxcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMXIy8jIyMjIyMjIyMjIyMjIyMjIxcjIyMjIyMjIyMjIyMXCyMvIyMXIy8jLyMjFyMjIyMjIyMXFyMvIy8jIxcjLyMjIyMvIyMvIy8LIyMjIyMjIxcvIyMvIyMjLyMLIyMjIxcjIxcjLyMjIyMjIxcvIxcjLyMjIyMjIyMjIyMjIyMjIyMjFyMvIy8jFyMjIyMjIy8jIyMjIyMjIyMjIyMjIyMXCyMXCzsvIyMXIy8vLyMjIyMvIxcjIyMjIyMjFyMjIyMjIyMjIyNDZ29bT1tnT09nZ09bW09bW1tbW2dPTsqqvsq+ysLCyq7C1t7e9xcjFwL3FvcC4urKvqre6sri1tbW4wMXIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIy8jFyMjIyMjIyMjIyMjIy8XIyMvFyMjFyMjIy8jIyMjIyMjIyMjIyMjIyMjIy8jIyMjIyMjIyMjIyMjIyMjIyMjLwsXLy8XFy8XFzsvFy8jIyMjFyMjOxcXIyMLLzsjFyMjFy8jIwsvIyMvCyMXIyMjLxcjCy8vLyMXIyMvIxcjLyMvIyMjIyMjIyMjIyMjIyMjIyMjIxcjIxbW3wsLLyMjIy8jIyMXLyMjIxcjOyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIxcjLyMjIxcjIyMjIyMjIyMjIy8jFyMjLyMXIyMvLxcXLy8vLyMXIzsjIyMjIyMjIyMjIxcjLyMjIyMjIyMjIyMjIyMjIyMjIy8XIxcjIxcXFyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMvIxcjIxcjLyMXIyMjIyMjIy8XLy8jFwsjOxcXLyMjIyMjIyMjIyMXLyMXLyMjFyMvFy8vLyMXCyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMvIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMXIy8jIyMjIyMjIyMjIy8jIyMjIyMjIyMjIyMjIyMjIxcjLyMjIyMjIyMjFyMvIy8jIyMjIyMjIyMjIy8jIyMjIyMjIy8jIyMXIzsjIyMjFyMW1srrCwsjOyMXIyMjIyMjFyMjIyMXIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIxcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjLyMXIyMjIxcjLy8vIyMjLyMXIxcjLy8jCyMjFyM7IxcjCyMjLyMjIxcvLyMvCxcXLyMjIy8vIxcXIy8jFy8vIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMXIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjLy8jIyMjLyMjLyMvIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjLyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjLyMDDwsK4uLK9vbrFwL3AyNbIr7KyqqWooJyoraqvr7Kyraitqqqy09PT2dbZ1tnT09bZ09bW2dbZ1tnW1tbZ09bZ2dbW1tbQy8jIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjFyMjIyMjIyMjIyMjIyMjIyMjIyMjFyMjIyMjIyMjLyMjIyMjIyMjLyMjIyMjIyMvIxcjIyMjIyMjIyMjIyMjIyMjIyMjIyMjLyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMXIyMjIyMjIyMjIyMjIyMvIyMjLyMXIy8jIyMjIyMXIy8XFxcvLwsjIwsjOy8XIyMvIxcXIyMXOyMXLyMjFxc7IyMjIyMjIyMvFyMvIyMjIyMjIyMjIyMLFy8jCyM7FyMjIy8jIyMjLy8vIy8vIyMjLyMXIy8jIyMjFy8vIy8XIy8vIyMXFyMvFyMjIyMvLyMXIxcvLy8XFy8XIyMjLxcXLyMjFy8XLy8jIyMjIyMjIyMXFxcvLyMjIyMvIxcXOy8XIyMjOyMjIxcjOxcjLyMjIyMXIyMjLyMjLyMjFy8jIy8jIyMjLyMXIy8jLyMjIxcjLyMjIyMXIy8jIyMjIyMjIyMjIyMjFyMjIyMjIxcXFxc7OyMjIy8vFwsXOzsjFyMvIyMjFy8jIyMjFxcvFyMjLyMvIyMvFy8jCyMjC";
export const parcels={"area_w546137666":["","bare rock · mapped area",0.0,1,0,0],"area_w545883905":["","wetland · mapped area",0.0,4,0,0],"area_w546137673":["","wetland · mapped area",0.0,5,0,0]};
export const waterRelief=[1908106,10,3994,10,16028,12,12,3988,14,12,3988,12,12,12,3988,14,12,12,12,12,3974,12,12,14,14,14,12,3982,14,14,12,44,11948,12,8026,7948,12,100,3900];
