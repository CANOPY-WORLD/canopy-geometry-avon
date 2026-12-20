// © OpenStreetMap contributors, ODbL. Mapped positions. Inferred symbol dimensions and bearings.
export default function build({trees,fixtures,props}){
const x=-25500,y=21500
fixtures(x,y,"wall",[[228.33,8.24,264.01,2.11],[264.01,2.11,279.31,14.23],[279.31,14.23,281.16,32.52]])
props(x,y,"bench",[[-321.29,441.28,0]])
props(x,y,"bus_stop",[[-395.71,334.93,93],[378.82,300.5,195],[379.82,311.49,195]])
props(x,y,"post_box",[[-388.21,365.54,94]])
}
export const inventory={"trees":[],"runs":{"wall":[["w1369386365",3]]},"props":{"bench":[["n5881269521",1]],"bus_stop":[["n12037596777",1],["n502490880",1],["n502497566",1]],"post_box":[["n11071059807",1]]},"counts":[0,0,0,0,0,0]};
