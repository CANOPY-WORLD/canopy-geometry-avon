// Avon · ENU metres · © OpenStreetMap contributors ODbL, Bristol City Council and EA OGL v3.
// Inventory positions followed by inferred tree-row and LiDAR crown symbols. Dimensions and bearings are estimates.
export default function build({trees,fixtures,props}) {
  const x=22500, y=-17500
  trees(x,y,[
    [-312.5,-497.5,8.7,2.1],[-325.5,-492.5,17.0,5.0],[-309.5,-483.5,12.4,3.9],[-299.5,-463.5,12.0,4.0],[-302.5,-449.5,6.9,2.2],[-294.5,-436.5,5.9,1.5],[-384.5,-432.5,14.2,3.2],[-265.5,-421.5,12.1,3.7],[-283.5,-415.5,16.5,5.0],
    [-371.5,-413.5,11.1,3.1],[-341.5,-372.5,16.3,5.1],[-238.5,-372.5,10.7,3.0],[-339.5,-364.5,15.6,4.9],[-226.5,-351.5,10.8,3.4],[-319.5,-336.5,15.0,4.0],[-213.5,-334.5,5.3,1.1],[-308.5,-330.5,16.1,4.9],[15.5,234.5,6.0,1.4],
    [341.5,288.5,5.3,1.2],
  ])
}
export const inventory={"trees":[],"runs":{},"props":{},"counts":[0,0,0,0,0,19]};
