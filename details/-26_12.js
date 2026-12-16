// Avon · ENU metres · © OpenStreetMap contributors ODbL, Bristol City Council and EA OGL v3.
// Inventory positions followed by inferred tree-row and LiDAR crown symbols. Dimensions and bearings are estimates.
export default function build({trees,fixtures,props}) {
  const x=-29500, y=8500
  trees(x,y,[
    [18.5,-495.5,4.3,1.5],[-33.5,-422.5,4.6,1.6],[-41.5,-414.5,4.1,1.4],[-44.5,-407.5,3.9,1.3],[-48.5,-399.5,4.1,1.4],[-67.5,-380.5,4.2,1.5],[-155.5,-304.5,5.3,1.4],[-265.5,-228.5,4.1,1.3],[-385.5,-487.5,34.6,6.0],
    [468.5,-249.5,6.7,2.2],[321.5,105.5,30.7,6.0],[352.5,260.5,5.8,1.6],[48.5,284.5,12.4,3.1],[338.5,320.5,5.7,1.3],[374.5,360.5,20.4,5.4],[-117.5,426.5,8.3,1.8],[-143.5,445.5,8.6,2.0],
  ])
}
export const inventory={"trees":[],"runs":{},"props":{},"counts":[0,0,0,0,8,9]};
