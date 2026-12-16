// ENU metres. EA AIMS, OS OpenData, Defra (CC BY), © OpenStreetMap contributors (ODbL). See SOURCES.md.
// The Avon adapter drapes these outlines and paths on the matching EA terrain field.
export default function build({group,box,extrude}){
return group("realm_26_-14",[
box("site",1000,1000,0.5,"#dfddc4").at(22500,-17500,-0.5),
group("field",[
extrude("field_area_w913294477_0",[[22400.66,-17052.01],[22417.96,-17044.04],[22569.72,-17219.14],[22298.46,-17597.46],[22159.22,-17781.76],[22136.4,-17809.79],[22059.15,-17726.3],[22000,-17680.06],[22000,-17000],[22329.28,-17000]],0.01,[],"#d1ca91"),
]),
group("grass",[
extrude("grass_area_w908689317_0",[[22685.7,-17666.29],[22298.46,-17597.46],[22569.72,-17219.14],[22417.96,-17044.04],[22400.66,-17052.01],[22329.28,-17000],[23000,-17000],[23000,-18000],[22505.85,-18000]],0.01,[],"#a6bf89"),
extrude("grass_area_w908724049_0",[[22059.15,-17726.3],[22136.4,-17809.79],[22159.22,-17781.76],[22298.46,-17597.46],[22375.08,-17611.09],[22301.44,-17776.44],[22188.67,-18000],[22000,-18000],[22000,-17680.06]],0.01,[],"#aabe92"),
]),
group("trail",[
extrude("trail_way_w1584483125_0",[[22710.66,-17809.18],[22678.24,-17334.59],[22648.4,-17000],[22650.91,-17000],[22680.73,-17334.4],[22713.16,-17809.12],[22710.54,-18000],[22708.04,-18000]],0.01,[],"#baaa8d"),
extrude("trail_way_w374812748_0",[[22030.77,-17221.01],[22172.31,-17055.8],[22219.92,-17000],[22223.2,-17000],[22174.21,-17057.42],[22032.67,-17222.63],[22000,-17261.25],[22000,-17257.39]],0.01,[],"#baaa8d"),
extrude("trail_way_w8175360_0",[[22982.49,-17381.1],[22966.02,-17352.25],[22950.86,-17335.18],[22921.65,-17301.45],[22901.71,-17273.64],[22879.17,-17237.96],[22828.78,-17165.32],[22800.84,-17119.6],[22720.07,-17002.86],[22718.27,-17000],[22721.23,-17000],[22722.16,-17001.48],[22802.93,-17118.24],[22830.87,-17163.95],[22881.25,-17236.58],[22903.79,-17272.24],[22923.62,-17299.9],[22952.74,-17333.53],[22968.06,-17350.78],[22984.72,-17379.96],[23000,-17413.64],[23000,-17419.69]],0.01,[],"#baaa8d"),
]),
group("walk",[
extrude("walk_way_w1068354764_0",[[22378.58,-17442.94],[22355.69,-17477.22],[22170.31,-17801.64],[22051.4,-17979.13],[22037.02,-18000],[22035.14,-18000],[22050.12,-17978.26],[22168.99,-17800.82],[22354.37,-17476.4],[22377.28,-17442.09],[22556.81,-17163.45],[22397.46,-17037.18],[22346.88,-17000],[22349.49,-17000],[22398.4,-17035.95],[22558.88,-17163.11]],0.01,[],"#c4b8a7"),
]),
group("road",[
extrude("road_way_w194352237_0",[[22203.45,-17000],[22209.84,-17000],[22000,-17251.13],[22000,-17243.5]],0.01,[],"#918e89"),
extrude("road_way_w33761223_0",[[22209.36,-17000.12],[22208.1,-17000.28],[22207.43,-17000],[22209.52,-17000]],0.01,[],"#918e89"),
]),
])
}
export const paths=[];
export const sites=[];
export const sources={};
export const routes=[];
export const borders=[[[22000,-17333.08],[22017,-17329],[22231,-17121],[22309,-17069],[22370.33,-17000]]];
export const decks=[];
export const edgeLight="uriyt7i6tbW3srq1tbi4srKysrW4ure4vbi4uLq6uq+gqr3Ar5uvwr29usLFxcjFvbrIwsvTy73A0NvY2Nve2dnW1tvY29ve3tjT6Ovg29jY2N7m7eDT2Ovm2+br4NjTztbb3tve4NvY297b3t7W1tvT297Y1tjY2NbY2NjW09PT0NPOyM7L0MjL0M7L0M7Oy9DOztDQ0M7L0M7IyM7NzcvOy8vN0M7L0NDOzs7Ly8vNzc7Lzs7Ly8vIyMvIy87LyMvIy87Qy87Qy8vLy87Iy87LzsjIzsvLy8jLzs7LyMjOy87Lzs7Ly87Oy9DIy8vIzs7Iy8jIyMjIyMjIyMvIxcjIyMjIyMXIxcXFxcXFwsXOyMjLxcjIyMXIyMvIyMjIyMXAwsjCwsXFyMK9vcLAwsXCwsXCwMLAwMDAwMDCwsXFwsDAvcDAwsXIwsLAvcC9vcLAvcDAwMK9wMDAvbq3t7q6vcC3t7q6tbq6ur26urq3t7q3ure3t7e9ure3t7q3tbW3ure3tbe6urq9vbe6ure6vbe6ure6urq9tbW3t7WytbK4ta+yt7q4sq+ytbK1t7K1r6+3tbKvtbWyt7W1tbe6t7q9vb3AwMDCvb26t7e1tbWyt7Wyt7q3t7e3usDAwMC9wMC9vb29vcDCxcjFyMLAxcLC4+Pj4+Pj4+Hj4eHh4eHe4eHe297e29ve29bW29nb29nW1tbW1tbT09nZ09PW09bT09PQztPW09DO0NPO09PQztDO0NPQ0M7Q08vO0M7Oy9DLy87OztDQy87Q0NPQ1tPLy87I0/XhssDh28vFusLI09u3rcvOyM7Qy8vIy87Oy8vOy87Ly87OzsvOy87Ozs7Iy87IyMvLzs7Oy8vOy8vOzsvFwMDDwsXNzsvLyMXFxcXFyMjIyMXFyMjIwMLIyMjIyMXFwsjIyMjIyMjLy8vFxcLFyMjIyMjIxcjIxcjCvcDCwsDCxcLCwsXFwsjCxcLCwsLAxcXAwsXCxcXCxcLCxcLAvb3CwsLAwsXFyMLFxcjCy87FvbrAxcK6vcXCwMLAwsLCwsLCwsLAvcDAwsXAur3FwsDAwMLCwsDCvcC9vcLAwMLAwMDAwsXCwsDCwsK9vbq9wMC9wMLCwsLFwsLCwsK9wsjIyMW9wsDAvcDAwMPAwMPDw8XFw8PDxcPDyMPAw73DwMXLzcvLy83Nzc3Ny8vNy8vLyM3Ly8vIy8vIy8jFyMXDxcjIyMjLy8jDw8PFw8PDxcjFyMjIyMPDw727s7W4srW6uLW6uLi3t7q9urq3ur3Cw73Dw8C9wMPDvcPIw8PDxcO9vcC9vbq6wMC9ur26vcDAuri1tbW1tbW1uLK4uri4uri6uLW6uLiysrWytbK1srK4uLK1uLK4t7e1tbK1uLKytbWysKqwsrCtrbKwsLCwtbKwsrWysrW3t7K1t7W1t7W1t721srW3t7e3tbW6vbq9urq9vbq4ur26t7i6ur26ure6vbi4uLW4uri4uri4usDAvb29urjAuri6vbi1ur26vbq6uri1uLe1tbWvsrW1srCwtbKtr7KysrK6uLW4urjAurq4ur3CwL26wMC4tbW1t729urq6vb26t7q6usDCwL29wLq9wL29vcDAwMDAwL3CvcDCwr3AwsDAwL3FwMLAwsLCwsLAwsLCwsLCwsLCxcLCwsLFxcLCwsLFwsXIwMLFxcLCwsDCxcXCwsLFxcLIyMXIxcLFxcLFwMLIyMLFyMLFxcXFyMjIyMXFyMjIy8XCyMjCxcXIy8vLyMjIyMjIzs7LyMjFy87LyMvIy8vLzs7LyMjIy87Oxc7Oy7qywMjLzsW6wtPW4ePWwMDT6NbFxcjIxcjOy8vIyMjIy9DLyMvQ0M7Q087Tzs7Qzs7T087T09DQy87T0M7T09PQ0NDO0NbT0NPT09PT09PW09DT09bW1tnW2dbW29vZ2dbW3t7b1tbb29nb2+Hj3tbb4ePe4d7b4ePj3uHj4+Hj5uPj4eHj4+PjwsLFxcjCxcK9vb3CxcLFwsXFxcjIyMXCwMXAwsLCwsK9ur26vcC6usDCvb29vcDAwMLAvb29vb3AwMXFwsDFwMDCvcC9vcDAvb29wMDAur29urq9wr3Aur29vb23ur23vcC6ure6vbe3ure1t729urq6vb29vcDAt73CvbrAvb29vcDAwsC6vbq3usC9wL29ur26t726ur23ur29vb26t726ur3AwsLAwL26vb26vcLCwsLAwL26vcC6wMK9ur3CvbrAwMC9usDAvcC9urrAwL29wL3AwMC6ur29vb3FwsLAwMDAwsDAwL3FyMLFwsDAwsDAwMLCwMDCwsXFxcXFxcLCxcLFxcLFxcjLy8jIzsjIy8vOzsvFwsO9u729usDAyMvL0Nvj5ePj4OHW0NPTyMXT09DT0NDW09PQ1tjT1tvb2NjW2NjW293b2N3d1djY1eDg2+Li0N3i4Nra29vd3d3d39rd3djQ1djV1dXb1cjLzcjIwLq6urWyq7Crqqijo6CgnqCgoKOoqKitqKiqrbC1tbW1uL29vcDAw8PFyM3Qy8jFvcjIsLi9vbi1sK2wtaqlqqWlqKCqraqtra2qqq2vqqqyr62ytbK1uL3AuLi1wMC9vcC9vb29vbu9vcDAu7vAvbu4vcXDvb3Aw8C6wMPAwMDA";
export const parcels={"area_w913294477":["","farmland · mapped area",0.0,1,0,0],"area_w908689317":["","grass · mapped area",0.0,15,0,0],"area_w908724049":["","grass · mapped area",0.0,2,0,0],"way_w1584483125":["","track · 2.5 m inferred",2.5,1,0,0],"way_w374812748":["","track · 2.5 m inferred",2.5,1,0,0],"way_w8175360":["","track · 2.5 m inferred",2.5,19,0,0],"way_w1068354764":["","footway · 1.55 m inferred",1.55,1,0,0],"way_w194352237":["","unclassified · 4.9 m inferred",4.9,3,0,0],"way_w33761223":["Lavington Hill","unclassified · 4.9 m inferred",4.9,8,0,0]};
