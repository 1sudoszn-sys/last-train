// The small practice track the movement tests were written for. Same physics, known coordinates.
const OLD={w:6600,h:1800,start:[760,1560],train:{a:1500,b:4500,top:1572,bed:1680,len:1500},rail:[3100,4300,780],
 solid:[[0,0,6600,140],[0,0,200,1800],[6300,0,300,1800],[520,700,2580,340],[3100,780,1200,260],[4300,700,1780,340],[0,1560,1500,240],[1500,1680,3000,120],[4500,1560,2100,240],[5950,1260,650,540],[1150,1040,150,484,'low'],[1580,140,140,524,'low'],[5480,620,50,80,'gate'],[4700,570,380,94,'car']],
 grip:[[1750,1165,400],[2550,1165,400],[3350,1165,400],[4030,1165,300],[3980,305,330],[3230,305,420],[5640,305,350]],
 one:[[2260,1520,230],[3060,1510,230],[3760,640,170],[6210,980,90]],
 slope:[[200,1400,500,1560],[4800,1560,5100,1440],[5100,1440,5400,1560],[5500,1560,5950,1260],[2000,700,2400,580],[2400,580,2700,700]],
 strip:[[560,1560,240],[2700,1680,420],[4540,1560,200],[1230,700,240],[5620,700,240]],
 box:[[1390,1495],[2375,1450],[3175,1440],[5100,1370],[5880,635],[3845,570],[2400,510],[950,635]],
 path:[[700,1500],[5500,1500],[6190,1230],[6190,660],[360,660],[360,1500],[700,1500]],
 spots:[[2462,1520],[4640,1560],[6090,1260],[5850,700],[2900,700],[900,700],[1060,1560]]};
exports.OLD=OLD;
exports.small=p=>p.evaluate(o=>{useMap(o);if($('room').hidden)$('solo').click();launch()},OLD);

exports.FILE=require('path').resolve(__dirname,'../index.html');exports.URL='file://'+exports.FILE;
// The three maps the game had before, kept only here: the checks for doors, turnstiles, vines and crocs know their coordinates. Map 1 is the yard, 2 the jungle, 3 the city, 4 the new Night Yard.
exports.old=p=>p.evaluate(m=>{if(!MAPS.old){MAPS.old=1;MAPS.splice(1,MAPS.length,...m,NIGHTYARD,JUNGLELINE)}},require('./oldmaps.json'));
