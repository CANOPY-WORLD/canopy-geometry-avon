// Avon · ENU metres, ODN. Overview outlines and terrain inputs.
function massing0({origin,mass}){origin(-1500,4500)}
function overview0({group,box,extrude}){return group("realm_2_8",[
box("site",1000,1000,.5,"#d5dcbb").at(-1500,4500,-.5),
extrude("wood_os_975e233467fb4b94b8c15fccff064d08_0",[[-1503.31,4514.19],[-1507.24,4503.24],[-1641.56,4543.4],[-1637.96,4554.08]],.01,[],"#75a680"),
])}
function massing1({origin,mass}){origin(-1500,5500)}
function overview1({group,box,extrude}){return group("realm_2_9",[
box("site",1000,1000,.5,"#d5dcbb").at(-1500,5500,-.5),
extrude("wood_os_e9df8d786ce443f58fd319c5d17c0a7e_0",[[-1517.46,5421.24],[-1453.65,5363.64],[-1462.05,5356.2],[-1513.81,5403.57]],.01,[],"#75a680"),
])}
function massing2({origin,mass}){origin(-500,4500)}
function overview2({group,box,extrude}){return group("realm_3_8",[
box("site",1000,1000,.5,"#d5dcbb").at(-500,4500,-.5),
extrude("wood_os_03ae1f72dae54aac91f458973961bfc4_0",[[-718.76,4917.37],[-720.27,4928.97],[-411.57,4933.02],[-417.99,4924.4]],.01,[],"#75a680"),
])}
function massing3({origin,mass}){origin(-500,5500)}
function overview3({group,box,extrude}){return group("realm_3_9",[
box("site",1000,1000,.5,"#d5dcbb").at(-500,5500,-.5),
extrude("pond_os_553facd16276401494ff2255fef3e062_0",[[-386.44,5607.31],[-390.06,5619.06],[-384.1,5624.3],[-375.56,5618.06],[-369.94,5621.31],[-368.56,5633.69],[-382.81,5660.06],[-375.93,5669.33],[-365.44,5668.24],[-361.31,5648.81],[-354.44,5637.94],[-351.69,5618.56],[-357.56,5612.81],[-377.44,5605.69]],.01,[],"#398cae"),
])}
export default {"2_8":[overview0,massing0],"2_9":[overview1,massing1],"3_8":[overview2,massing2],"3_9":[overview3,massing3]}
