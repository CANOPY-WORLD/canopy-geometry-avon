// © OpenStreetMap contributors, ODbL. Mapped positions. Inferred symbol dimensions and bearings.
export default function build({trees,fixtures,props}){
const x=-25500,y=20500
fixtures(x,y,"fence",[[372.14,-104.04,411.57,-130.28],[411.57,-130.28,385.83,-168.76],[385.83,-168.76,346.4,-142.52],[346.4,-142.52,372.14,-104.04]])
fixtures(x,y,"wall",[[237.04,420.1,258.84,406.69],[258.84,406.69,240.32,375.08],[240.32,375.08,236.98,377.16],[236.98,377.16,221.05,387.1],[221.05,387.1,218.59,388.64],[218.59,388.64,237.04,420.1]])
props(x,y,"bus_stop",[[263.83,165.5,289]])
}
export const inventory={"trees":[],"runs":{"fence":[["w884174268",4]],"wall":[["w1369386653",6]]},"props":{"bus_stop":[["n502497836",1]]},"counts":[0,0,0,0,0,0]};
