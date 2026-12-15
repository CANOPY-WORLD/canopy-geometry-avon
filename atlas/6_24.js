// Avon · ENU metres, ODN. Overview outlines and terrain inputs.
function massing0({origin,mass}){origin(2500,20500)}
function overview0({group,box,extrude}){return group("realm_6_24",[
box("site",1000,1000,.5,"#d5dcbb").at(2500,20500,-.5),
extrude("pond_os_dbdb7bc6a3334b618729a8ce099c125a_0",[[2348.63,20888.69],[2330.69,20872.3],[2299.62,20866.55],[2302.45,20887.53],[2333.67,20911.59],[2336.45,20898.77],[2346.03,20894.79]],.01,[],"#398cae"),
])}
function massing1({origin,mass}){origin(2500,21500)}
function overview1({group,box,extrude}){return group("realm_6_25",[
box("site",1000,1000,.5,"#d5dcbb").at(2500,21500,-.5),
extrude("wood_os_1397d5d4eb0343a3bcaf88c487662a4a_0",[[2097.91,21146.82],[2104.73,21200.08],[2096.37,21209.45],[2023.36,21224.81],[2000,21225.96],[2000,21233.48],[2113.86,21212.54],[2102.51,21145.22]],.01,[],"#75a680"),
])}
function massing2({origin,mass}){origin(3500,20500)}
function overview2({group,box,extrude}){return group("realm_7_24",[
box("site",1000,1000,.5,"#d5dcbb").at(3500,20500,-.5),
extrude("wood_os_ca9ddf6977554a00aaa407421c5c01d7_0",[[4000,20220.38],[3929.26,20235.53],[3930.7,20244.51],[3978.41,20237.3],[4000,20271.25]],.01,[],"#75a680"),
extrude("wood_os_dc380ea4154745cfb981f7cf519a0b86_0",[[3931.41,20044.17],[3927.67,20164.44],[3928.82,20232.81],[4000,20217.6],[4000,20000],[3949.39,20000]],.01,[],"#75a680"),
])}
function massing3({origin,mass}){origin(3500,21500)}
function overview3({group,box,extrude}){return group("realm_7_25",[
box("site",1000,1000,.5,"#d5dcbb").at(3500,21500,-.5),
extrude("wood_os_680a61f9862b482892584d283aceb932_0",[[3679.54,21677.59],[3733.78,21586.28],[3706.14,21552.56],[3687.83,21516.62],[3623.2,21552.44],[3606.14,21558.1]],.01,[],"#75a680"),
extrude("wood_os_95b449e7a5bb4d519ac64aefc1a0bf5e_0",[[3584.79,21718],[3676.21,21679.3],[3607.39,21569.05],[3595.98,21565.35],[3526.59,21589.85],[3554.46,21666.43]],.01,[],"#75a680"),
])}
export default {"6_24":[overview0,massing0],"6_25":[overview1,massing1],"7_24":[overview2,massing2],"7_25":[overview3,massing3]}
