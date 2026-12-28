'use strict';
// World coordinates of the drawing and its interaction zones. Adjacent rectangles meet but never overlap.
const CabinArt=(()=>{
 const zones=[
 ['gear','湿衣架',13,98,116,286],['pool','月池',129,270,137,165],['gate','防线',266,87,155,294],
 ['food','物资架',421,53,204,291],['desk','餐桌',625,224,149,120],['air','空气站',625,52,149,172],
 ['water','制水机',774,76,185,268],['power','配电墙',959,35,158,309],['med','急救箱',1117,41,150,108],['radio','电台',1117,149,150,195],
 ['bed','铺位',1267,60,226,284],['aft','后舱',1493,40,179,304],['heat','供暖炉',1672,94,129,250]];
 const center=k=>{let z=zones.find(q=>q[0]===k);return z?z[2]+z[4]/2:0};
 const hit=(x,y)=>zones.find(([,l,a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)?.[0];
 const floor=x=>x<319?397:x<355?378:x<380?360:344;
 const tau=Math.PI*2,ink='#27272d',steel='#62666a',paper='#f3ead0',brass='#d4a555',light='#fff3c3',sea='#1d5280',sin=Math.sin;
 let c,cache,noise,t=0,rng=8;
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 function paint(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b&&w){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
 function box(x,y,w,h,f,r=0,b=ink,k=1.6){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b,k)}
 function el(x,y,w,h,f,b=ink,k=1.6,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);paint(f,b,k)}
 const dot=(x,y,r,f,b=null,k=1)=>el(x,y,r,r,f,b,k);
 function line(f,w,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);paint(null,f,w)}
 function poly(f,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();paint(f,ink,1.5)}
 function grad(x,y,dx,dy,...cols){let g=c.createLinearGradient(x,y,x+dx,y+dy);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)}
 function label(str,x,y,size=12,f=ink,weight=700){c.font=weight+' '+size+'px "Avenir Next","PingFang SC",sans-serif';c.textAlign='center';c.fillStyle=f;c.fillText(str,x,y)}
 function at(x,y,f,r=0,s=1){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()}
 function bolt(x,y,r=2){dot(x+.5,y+1,r+.45,'#36322e70');dot(x,y,r,'#afb0a1','#4f4e49a0',.8);dot(x-.45,y-.65,r*.45,'#fffee5b0')}
 function tube(p,w,col='#86898b'){line(ink,w+2.6,...p);line(col,w,...p);c.save();c.translate(-1,-1.1);line('#fff8d266',w*.27,...p);c.restore()}
 function beam(x,y,w,h){box(x,y,w,h,grad(0,y,0,h,'#626367','#363941','#252835'));line('#989788',1.2,x+2,y+2,x+w-2,y+2);for(let a=x+5;a<x+w-3;a+=9)line('#cec9ac38',.86,a,y+h-1,a+3,y+4)}
 function scuff(x,y,w,h,n){for(let j=0;j<n;j++){let a=x+w*rand(),b=y+h*rand();line(rand()<.48?'#42353454':'#fff4d669',.45+rand()*.85,a,b,a+rand()*6,b-rand()*7)}}
 function gauge(x,y,r,ang=-1,col='#f7f0da'){
   dot(x,y,r+2,'#71736f',ink,1.6);dot(x,y,r,col,ink,1.1);
   for(let i=0;i<17;i++){const d=2.46+i*.28;line(i>13?'#bf492d':'#564e44',.9,x+Math.cos(d)*r*.8,y+sin(d)*r*.8,x+Math.cos(d)*r*.94,y+sin(d)*r*.94)}
   line('#c04630',2,x,y,x+Math.cos(ang)*r*.75,y+sin(ang)*r*.75);dot(x,y,2,'#343132')
 }
 function fish(x,y,q=1,col='#ffcc53'){
   c.save();c.translate(x,y);c.scale(q,Math.abs(q));poly(col,-5,0,-13,-6,-12,0,-13,6);el(0,0,9,5,col,ink,1);el(1,2,6,2,'#fff3c1',null);dot(5,-1,1.2,ink);line('#a17435',1,-4,-2,-3,2);c.restore()
 }
 const ports=[[247,117,41],[677,100,43],[863,71,33],[1387,115,40],[1613,246,40]];
 function port(x,y,r){
   dot(x+3,y+5,r+3,'#56473239');dot(x,y,r+2,'#786046',ink,1.7);dot(x,y,r,grad(x-r,y-r,r*2,r*2,'#f3cb68','#ffd67a','#af7d39'),'#5f4425');
   dot(x,y,r-7,grad(x,y-r,0,2*r,'#81d0db','#3d91c9','#215884'),'#5c4633',1.8);
   for(let j=0;j<10;j++){let l=j*tau/10;bolt(x+Math.cos(l)*(r-3.2),y+sin(l)*(r-3.2),1.2)}
   c.beginPath();c.arc(x,y,r-13,3.42,4.4);paint(null,'#fffce59c',3.6);
   c.save();c.beginPath();c.arc(x,y,r-8,0,tau);c.clip();box(x-5,y-r,33,r*2,grad(x,y-r,0,2*r,'#ccf5ff58','#aaffff00'),0,null);c.restore()
 }
 function door(x,y,sgn){
   box(x-12,10,24,y-10,'#a09f91');box(x-9,11,12,y-15,'#c1bfb0',0,null);
   box(x-14,y-196,28,183,'#183955');box(x-9,y-191,13,171,'#264d6b',0,null);
   for(let h of [y-201,y-13])box(x-19,h,38,12,'#a3a7a6',2);
   label(sgn>0?'A':'B',x,96,15,'#575748');
   for(let b of [y-168,y-53])box(x+sgn*15-7,b,15,17,'#7c8186',1);
   const u=x+sgn*38,v=y-89;
   el(u,v,30,91,grad(u-25,v-30,50,90,'#e3ddd0','#8d9399','#535965'),ink,2);
   el(u,v,22,77,'#a3adb0','#4d5156',1.4);el(u,v,11,30,'#d75a31','#572e25',1.5);
   for(let j=0;j<6;j++)line('#813020',1,u,v,u+11*Math.cos(j*tau/6),v+29*sin(j*tau/6));
   for(let i=0;i<14;i++)bolt(u+26*Math.cos(i*tau/14),v+84*sin(i*tau/14),1.4);
   scuff(u-15,v+45,27,17,12)
 }
 function can(x,y,j){
   const colors=['#e9ae47','#b95c51','#6494b9','#819d5e','#d98544','#a685ab','#eee8ce','#729a9e'];
   box(x,y,16,14,colors[j%8],1,'#4f4238',.72);box(x+.7,y+5,14.5,5,'#ffffde9c',0,null);
   line('#fff5d6',1,x+1,y+1,x+14,y+1);line('#684c3899',1,x+2,y+13,x+15,y+13);line('#ffffff45',1.5,x+3,y+1,x+3,y+12)
 }
 function rack(){
   box(434,50,181,294,'#44362273',1,null);
   for(let x of [429,610])box(x,44,8,300,'#ad845a',1);
   for(let i=0;i<4;i++){
     let y=121+i*72;
     box(427,y,194,9,grad(0,y,0,10,'#e3ba7d','#986442'),1);
     for(let j=0;j<10;j++)for(let k=0;k<(i===3?4:2+Math.floor(rand()*2));k++)can(439+j*17,y-14.4*(k+1),Math.floor(rand()*8));
     for(let x of [433,614])bolt(x,y+4,1.4)
   }
 }
 function flower(x,y){
   for(let j=-3;j<=3;j++){line('#465638',1.6,x,y,x+j*3,y-17+Math.abs(j));el(x+j*4,y-20+Math.abs(j)*3,2.8,9,j%2?'#668b50':'#879c57','#435a2d',1,j*.4)}
   poly('#c17b52',x-11,y-3,x+11,y-3,x+8,y+10,x-8,y+10);box(x-13,y-5,26,5,'#d78f61',1,'#644338',1)
 }
 function desk(){
   box(630,277,57,67,'#bb8a59',2);line('#e9c998',3,632,302,683,302);label('CANS',659,329,12,'#695039');
   box(631,258,128,8,'#c79d68',1);tube([638,267,638,342],4);tube([746,267,746,342],4);
   el(650,247,9,7,'#d4c4ab');box(630,236,19,22,'#efe5c7',3);
   can(674,244,0);can(697,244,2);flower(741,247);
   tube([694,343,700,299,720,299,726,343],3);box(688,294,44,8,'#b88250',4);
   box(645,163,107,61,'#777870',5);box(650,168,97,51,'#e2dbc4',3);gauge(675,191,18,-.9);
   label('AIR',721,188,12);box(701,193,39,15,'#223430',2);label('3 atm',720,204,10,'#9dfaca')
 }
 function purifier(){
   tube([788,345,788,249,798,240,798,207,815,207],7,'#477992');dot(788,298,10,'#df6f38',ink,1.5);
   tube([929,139,946,139,946,255,932,255,932,302],5,'#79a8b7');
   box(939,157,13,71,'#d1e2db',6);box(942,192,7,10,'#d76437',1,null);
   box(799,129,139,113,'#61635e',2);
   for(let i=0;i<3;i++){
     const y=127+i*39;
     box(803,y,131,29,grad(0,y,0,29,'#a29e94','#fffaeb','#efedde','#c1c1b6'),12);
     for(let x of [810,922])box(x,y-1,8,31,'#a6a6a4',3,'#515254',1.2);
     scuff(823,y+20,85,8,9)
   }
   label('R. O.',871,185,13,'#676660');
   box(827,242,85,41,'#cdc8b7',1);gauge(850,262,14,-1.06);gauge(888,262,14,-2);
   tube([865,284,865,314],4);
   box(797,293,70,50,grad(800,300,65,0,'#314f75','#6297b9','#32567d'),6);
   for(let j=0;j<7;j++)line('#1d3f5c77',3,803+j*9,299,803+j*9,326);
   label('PUMP',832,329,12,'#e6f0d6');
   dot(883,324,18,'#747a7d',ink,1.5);
   box(903,291,45,52,'#d4e7e5',7);box(911,286,15,7,'#4383a5',1);box(928,296,12,17,'#c4d7d3',4);box(904,318,43,24,'#92c9db',4,null);label('20 L',925,337,11,'#2a6998')
 }
 function battery(){
   box(962,24,151,320,grad(962,26,149,315,'#43484d','#737377','#3c4149','#666971'),2);
   for(let x of [965,1109])line('#b78e53',2,x,26,x,343);
   box(974,33,87,29,'#f1e5c9',4);dot(987,47,6,'#ecae37');
   for(let j=0;j<8;j++)line('#d49636',1.1,987+8*Math.cos(j*tau/8),47+8*sin(j*tau/8),987+10*Math.cos(j*tau/8),47+10*sin(j*tau/8));
   label('SOLAR',1018,77,11,'#fbefd7');
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     let x=970+i*46,y=87+j*75;
     box(x+5,y-5,10,6,'#db6239',1);box(x+24,y-5,10,6,'#27282d',1);
     box(x,y,41,66,grad(x,y,42,0,'#333439','#17191e','#24282d'),4,'#191920',2);line('#77746c',1,x+3,y+4,x+38,y+4)
   }
   for(let j=0;j<3;j++)line('#cacaca48',j?5:12,973+j*17,338,1000+j*17,311);
   label('48 V',1080,330,12,'#d6dbd4')
 }
 function radio(){
   box(1150,68,78,55,'#43835d',7);box(1176,60,26,8,'#6c6b60',2);
   line('#fbf5db',11,1189,79,1189,112);line('#fbf5db',11,1172,96,1206,96);
   box(1124,235,126,8,'#bb8654',2);box(1124,291,124,7,'#b68d5b',2);box(1140,284,37,7,'#e9e0bf',2);
   box(1132,165,104,69,grad(0,165,0,70,'#414447','#22252a','#363338'),6);
   dot(1155,201,16,'#1c2223','#77746a',1.5);
   for(let j=-3;j<=3;j++){let d=Math.sqrt(215-(j*4)**2);line('#a7a996',1,1155-d,201+j*4,1155+d,201+j*4)}
   box(1177,174,51,28,'#172722',2);box(1177,209,39,13,'#f7cc6d',1);dot(1224,216,6,'#9e9383',ink,2);
   for(let i=0;i<6;i++)line('#615336',1,1182+i*6,209,1182+i*6,213+i%2*3);
   box(1242,187,18,37,'#474844',7);for(let i=0;i<6;i++)line(ink,1.5,1245,194+i*4,1257,194+i*4);
   for(let i=0;i<12;i++)el(1250-i,225+i*2,5,3,null,ink,.9);
   line(ink,1.4,1239,247,1228,237);
   box(1279,172,120,6,'#b48652',1);
   for(let j=0;j<4;j++)box(1285+j*11,146-(j%3)*4,10,26+(j%3)*4,['#53769a','#bc6445','#e3b546','#879365'][j],1,'#48352a',1);
   box(1354,147,26,25,'#815838',1);box(1357,150,20,19,'#829db0',1);dot(1366,158,5,paper)
 }
 function bed(){
   box(1277,294,219,49,grad(0,294,0,50,'#956844','#bb8b5b','#765137'),2);
   for(let i=0;i<3;i++){box(1282+i*70,301,64,35,'#be9469',3,'#47352d',1.1);box(1305+i*70,310,20,6,'#847366',2)}
   box(1269,286,233,9,'#ab7f53',2);box(1274,267,219,20,'#ebdfbd',5);
   box(1430,251,60,19,'#f7efd9',9);
   poly('#ad4a34',1277,264,1290,256,1328,261,1350,256,1385,260,1411,256,1433,263,1442,282,1275,282);
   line('#db8662',2,1281,266,1294,262,1328,266,1345,261);scuff(1282,271,151,9,18)
 }
 function wet(){
   box(19,123,49,19,'#8ab4c5',4);line('#d9eeee',2,26,138,34,130,35,135,39,131);
   box(17,167,33,75,'#e09341',3);line('#ffe5b9',2,18,230,49,230);line('#ffe5b9',1,18,235,49,235);
   for(let j=0;j<2;j++)at(62+j*14,156,()=>{box(0,0,27,73,'#4d86a8',7);line('#8ab3cf',2,5,5,6,61)},.1);
   poly('#423936',93,147,115,147,122,197,116,232,90,232,87,189);box(91,183,27,7,'#e1b344',1);
   for(let j=0;j<4;j++)el(142,94,17-j*3,20-j*3,null,'#9e825a',2.2);
   bolt(142,73,3);box(130,186,54,24,'#e4d8b7',2);label('20 M',157,203,13);
   for(let i=0;i<2;i++){let x=31+i*30;
     box(x,310,24,85,'#f4bf34',9);box(x+8,298,8,13,'#999a91',1);box(x+3,296,19,7,steel,2);
     box(x-1,381,26,14,'#34383e',2);line('#fff0a2',3,x+5,323,x+5,375);line(ink,3,x,333,x+24,333)
   }
   tube([321,122,321,266],8,'#434549');poly(ink,316,262,327,260,331,297,315,292);
   line('#b54a35',2.3,317,124,309,168,314,188,325,204);line('#4c4844',2,322,126,322,83);poly('#dad7bc',318,89,322,76,326,89);tube([341,131,341,268],3,'#ebe8d8');
   poly('#c24d2d',277,368,305,368,301,396,280,396);line(ink,1.2,278,368,289,356,295,356,304,368);
   for(let x of [151,232]){let d=x===151?-17:17;tube([x,528,x,351,x+d*.46,336,x+d,344,x+d,394],5)}
   for(let j=0;j<6;j++)tube([153,369+j*27,230,369+j*27],3,'#82888a');
   box(315,376,70,23,'#8f928f',1);box(341,358,45,20,'#bbb8a8',1);
 }
 const lamps=[99,302,532,746,934,1134,1292,1475,1667];
 function shell(){
   c.beginPath();c.moveTo(9,33);c.lineTo(381,33);c.lineTo(381,7);c.lineTo(1668,7);c.bezierCurveTo(1863,6,1864,344,1686,344);c.lineTo(378,344);c.lineTo(378,397);c.lineTo(9,397);c.closePath();
   paint(grad(0,0,0,413,'#747674','#b2b1a3','#d5d1be','#cbcabd','#b8b8ab','#808887'),ink,14);
   c.save();c.clip();box(0,285,1850,119,grad(0,285,0,98,'#577475','#485f64','#364854'),1,'#303f45',3);
   for(let x=12;x<1850;x+=122){
     line('#484b486b',.9,x,0,x,393);line('#f4eede5e',.8,x+1.5,0,x+1.5,393);
     for(let y=33;y<398;y+=32)bolt(x+5,y,1.65)
   }
   for(let y of [51,158,285]){line('#45382555',1.2,9,y,1840,y);for(let x=27;x<1830;x+=26)bolt(x,y-5,1.5)}
   for(let j=0;j<290;j++){const x=rand()*1850,y=rand()*390;el(x,y,7+rand()*23,2+rand()*15,rand()<.5?'#60533808':'#ffffeb0b',null,1,rand()*tau)}
   for(let j=0;j<47;j++){let x=rand()*1800;line('#8759361a',rand()*4+1,x,50,x,57+rand()*40)}
   scuff(13,12,1790,333,320);
   for(let p of ports)port(...p);
   tube([397,27,1737,27],9,'#b1b1a8');for(let i=0;i<3;i++)line(['#583e33','#a36740','#364554'][i],1.3,411,42+i*4,762,40+i*4,1056,46+i*4,1570,44+i*4);
   for(let x=413;x<=1670;x+=114)box(x,8,10,32,'#a9aaa5',1);
   for(const x of lamps){
     let y=x<390?67:59;
     line(ink,1.8,x,18,x,y);dot(x,y,11,'#f7ce7c',ink,1.4);box(x-12,y-14,24,7,'#53504d',2);
     el(x,y+1,5,10,null,'#77664c',1);line('#4d4d4b',1,x-10,y+3,x+10,y+3)
   }
   wet();rack();desk();purifier();battery();radio();bed();
   gauge(1613,119,36,-.4);label('PRESSURE',1613,178,11,'#564c40');
   tube([1714,29,1714,167,1741,178,1741,242],13,'#747375');
   box(1686,234,84,109,'#524f4c',8);box(1695,246,65,59,'#202731',6);
   for(let j=0;j<4;j++)line('#828177',3,1703,256+11*j,1750,256+11*j);
   label('DIESEL',1728,327,13,'#e9dbc0');
   c.restore();
   beam(0,17,398,17);beam(365,-10,1297,20);beam(0,397,120,25);beam(266,397,124,25);
   beam(369,344,1330,16);box(369,360,1319,34,'#161f2b',0);
   for(let j=0;j<3;j++)tube([380,365+10*j,1668,365+10*j],4,['#696360','#575f64','#947050'][j]);
   for(let x=379;x<1680;x+=94)box(x,357,7,42,'#797d80',1);
   beam(367,393,1320,14);
   door(385,344,1);door(1512,344,-1);
   for(let j=0;j<56;j++){let x=375+rand()*1275;line('#fff3cd80',.8,x,349+rand()*7,x+4,348)}
   tube([1034,19,1034,-16,1070,-250],6,'#263845');c.save();c.setLineDash([8,10]);line('#ddab43',4.5,1034,-16,1070,-250);c.restore()
 }
 function bake(){
   let prior=c;cache=document.createElement('canvas');cache.width=3700;cache.height=1500;c=cache.getContext('2d');c.scale(2,2);c.translate(12,186);c.lineJoin=c.lineCap='round';rng=48;shell();
   noise=document.createElement('canvas');noise.width=noise.height=224;let q=noise.getContext('2d'),data=q.createImageData(224,224);
   for(let j=0;j<data.data.length;j+=4){data.data[j]=data.data[j+1]=data.data[j+2]=rand()*255;data.data[j+3]=9+rand()*14}
   q.putImageData(data,0,0);c=prior
 }
 function shark(x,y,z=1){
   at(x,y,()=>{
     poly('#596d7c',-60,5,-91,-23,-85,5,-94,20,-62,10,-32,11,-41,26,-14,11,36,10,59,2,46,-9,21,-12,5,-35,0,-13);
     poly('#bbc5bc',-64,7,-9,3,35,5,60,2,51,9,20,14,-27,12);
     poly('#697c83',21,4,0,25,8,5);dot(43,-4,2.3,ink);
     for(let j=0;j<7;j++)line('#28324285',3,-35+j*8,-6-j*.75,-30+j*8,0);
   },.05*sin(t),z)
 }
 function person(x,y,doctor,seat=false){
   at(x,y,()=>{
     for(let j of [-1,1]){line(ink,5,6*j,-66,(seat?-37+5*j:7*j),-46,(seat?-35+j*6:9*j),-3,(seat?-44+j*6:10*j-7),-3)}
     box(-19,-116,38,63,doctor?'#dfdec9':'#b2573f',3);line(ink,1,1,-114,2,-58);
     if(doctor){line('#a54236',4,6,-90,16,-90);line('#a54236',4,11,-95,11,-85)}
     for(let j of [-1,1]){line(ink,11,17*j,-105,24*j,-82,19*j-9,-62);line(doctor?'#dfdec9':'#b2573f',7,17*j,-105,24*j,-82,19*j-9,-62)}
     at(-3,-139+sin(t*1.7),()=>{
       dot(0,0,27,doctor?'#63554c':'#573d32',ink,2);dot(-2,6,23,'#fff8e5',ink,1.4);poly(doctor?'#63554c':'#573d32',-26,-7,-11,-23,14,-19,26,1,22,16,16,-1,-18,-12);
       for(let j of [-12,-4])el(j,5,1.3,4,ink,null);
       if(doctor)box(-23,-27,45,11,paper,2)
     },-.12);
   })
 }
 function hero(x,y,dir,moving,walk,wet,climb){
   at(x,y,()=>{
     c.scale(dir,1);el(0,0,32,5,'#271e2359',null);
     const i=moving?Math.floor(walk/14)%6:6,sp=SPR,s=sp.scale,u=i%sp.cols*sp.cw,v=Math.floor(i/sp.cols)*sp.ch;
     const layout=FORWARD_LEGS,fi=moving?Math.floor(walk/10.5)%8:8;
     drawJumpSprite(IMG['gun/hero_forward'],layout,fi,true);
     c.save();c.translate(0,moving?0:sin(t*2.4)*1.45);c.scale(s,s);
     const [top,left,right,hem]=UNARMED_COAT[i];c.beginPath();c.rect(-sp.anchorX,-sp.groundY,sp.cw,top);c.rect(left-sp.anchorX,top-sp.groundY,right-left,hem-top);c.clip();
     c.drawImage(sp.img,u,v,sp.cw,sp.ch,-sp.anchorX,-sp.groundY,sp.cw,sp.ch);c.restore();
     if(wet){
       at(-26,-87,()=>{box(-9,-32,18,68,'#efbc37',7,ink,2);box(-8,25,17,10,ink,2);line('#fff2a0',2,-4,-27,-4,24);line(ink,2,-8,-16,8,-16)},.15);
       if(climb){box(-4,-142,31,21,'#639ba9',6,ink,3);line('#bdded7',2,3,-129,9,-136)}
       for(let i=0;i<5;i++){let h=(31*t+i*19)%72;el(-24+i*9,-69+h,1.3,2.5,'#afebffab',null)}
     }
   },0,1.13)
 }
 function draw(ctx,s,view){
   c=ctx;t=view.time;if(!cache)bake();
   const {x,cam,zoom,off,dir,walking,walk,climb,hover,wide}=view,A=Station.systems(s);
   const b=cam+wide,night=s.m>=780||s.m<40;
   c.save();c.lineJoin=c.lineCap='round';c.fillStyle=grad(0,0,0,621,night?'#113959':'#155483','#103f67','#0b2949');c.fillRect(0,0,VIEWW,621);
   c.scale(zoom,zoom);c.translate(-cam,off);
   for(let j=-5;j<14;j++){const a=j*280+cam*.3+13*sin(t+j);polyRay(a)}
   function polyRay(a){c.beginPath();c.moveTo(a,-300);c.lineTo(a+220,-300);c.lineTo(a-90,600);c.lineTo(a-420,600);c.fillStyle=grad(0,-225,0,590,'#90def31a','#90def300');c.fill()}
   for(let j=0;j<165;j++){let u=cam+((j*137.3+sin(t*.4+j)*19-cam*.53+wide*6)%wide),v=550-((j*129+t*(j%4+2))%850);dot(u,v,.4+j%4*.52,'#cceaff69');if(j%12===0)glow(u,v,10,'#cdeaff27')}
   for(let a of [21,315,620,960,1258,1611]){
     box(a,377,15,430,'#718793',0);line('#b2c2b0',1,a+4,391,a+4,807);
     for(let i=0;i<4;i++)bolt(a+7,422+i*33);
     if(a===620||a===1258){line('#7b9698',4,a+15,405,a+321,561);line('#7b9698',4,a+15,561,a+321,405)}
   }
   for(let k of [-36,-82,1842,1897])for(let i=-2;i<=2;i++){
     let X=k+i*10;line('#173d44',4,X,552,X+17*i,407,X+30*i+7*sin(t+i),243);
     for(let j=0;j<10;j++){el(X+2*i*j,513-j*25,5,29,'#52735d','#1e3943',1,(j%2?1:-1)*.48)}
   }
   if(s.shark>0)shark(240+168*sin(t*.43),471+8*sin(t*1.2),1.35);
   if(s.threat>54)for(let j=0;j<Math.floor(s.threat/15);j++)at(122-j*49,577,()=>drawSlackZombie(c,{phase:j*.31,attackPattern:j%5,grabSide:1},.32,false),sin(t+j)*.06,.72);
   c.drawImage(cache,-12,-186,1850,750);
   for(let [j,[u,v,r]] of ports.entries()){
     c.save();dot(u,v,r-8,null);c.clip();
     const f=(t*(15+j*2)+j*49)%(r*2+32)-r-16;
     fish(u+f,v+6*sin(t+j),.86);fish(u-f*1.5,v-10+sin(t*2)*3,-.54,'#e8975f');
     for(let i=0;i<4;i++)dot(u+7*sin(t+i)+10,v+r-(t*15+i*18)%(2*r),1.3,'#eefdfc9c');
     c.restore()
   }
   if(s.farm){for(let i=0;i<4;i++)flower(604+i*22,493);el(640,477,78,45,'#baf4ff23','#92d6da',1.4);line('#9fcccb',2,605,447,623,439,650,437)}
   if(s.cage||s.trap){box(-101,422,93,67,'#55849646',2);for(let i=0;i<10;i++)line('#99b3b1',1,-100+i*10,422,-100+i*10,489);for(let i=0;i<7;i++)line('#99b3b1',1,-100,422+i*10,-10,422+i*10);fish(-50+sin(t)*18,452)}
   if(s.pet){box(697,214,24,28,'#94cfc6',7);fish(708,228,.6)}
   for(let i=0;i<9;i++)for(let j=0;j<5;j++)box(976+i%3*46+j*6,112+Math.floor(i/3)*75,4.5,16,s.batt*4.5>i*5+j?'#63e38b':'#41443f',.5,null);
   for(let j=0;j<6;j++)box(1003+j*8,41,6,13,s.batt*.6>j?'#60bc68':'#7e7869',0,null);
   if(A.radio){dot(1142,174,3,'#ff8a4c');for(let i=0;i<46;i++){let h=sin(i*33+t*8)*sin(i*.3+t)*6;line('#8ae99c',1,1180+i,188+h,1181+i,188+h*.5)}}
   if(A.heat){glow(1727,275,70,'#ff7c287c');for(let j=0;j<3;j++)line('#ffbf55',3,1704,262+j*11,1748,262+j*11)}
   if(s.eng)person(726,344,false,true);
   if(s.doc)person(1276,344,true);
   if(s.crack){line('#271e19',3,1552,23,1562,31,1574,24,1586,32,1602,24,1611,30);if(s.repair){dot(1552,23,4,ink);dot(1611,30,4,ink)}for(let i=0;i<5;i++)el(1570+8*sin(i),40+(t*100+i*60)%301,1.5,5,'#98d0e5',null)}
   if(s.towers)for(let i=0;i<s.towers;i++){let u=768-13*i;box(u,70,11,84,'#82a5ad',3);for(let j=0;j<7;j++)dot(u+5,75+(j*9+(aFlow()?t*30:0))%74,1.3,'#d9ffff');function aFlow(){return A.scrub>0}}
   at(883,324,()=>{for(let i=0;i<3;i++)line('#eee7d5',3,0,0,14*Math.cos(i*tau/3),14*sin(i*tau/3))},A.water?t*3:0);
   if(s.rifle)at(290,220,()=>c.drawImage(IMG['gun/rifle'],-55,-12,111,26),-1.55);
   hero(x,floor(x)+climb*159,dir,walking,walk,s.wet,climb);
   if(climb>0){box(120,398,146,170,'#124975ad',0,null)}
   for(let j=0;j<2;j++){c.beginPath();for(let i=120;i<=267;i+=2)c.lineTo(i,396+j*5+sin(i*.14+t*2+j)*1.75);paint(null,j?'#45a0ca':'#d1f9fc',j?1:2)}
   if(s.seal||!climb&&x>93&&x<280){box(120,387,146,12,s.seal?'#3a444b':'#526270a0');for(let i=123;i<262;i+=13)line(s.seal?'#d29e4d':'#b4b7ad',4,i,396,i+6,391)}
   if(!A.lamp||s.red)box(cam,-off,wide,621/zoom,A.lamp?'#56130e70':'#031833a4',0,null);
   for(const u of lamps){let v=u<380?67:59;if(A.lamp){glow(u,v,98,s.red?'#ff2d2180':'#ffe9a86e');glow(u,v,22,s.red?'#ff3720de':'#ffffbee7')}}
   if(A.lamp)for(let j=0;j<55;j++)dot(25+j*31+sin(t+j)*8,77+(j*133+t*3)%255,.95,'#fff6c583');
   c.restore();
   c.save();c.fillStyle=c.createPattern(noise,'repeat');c.fillRect(0,0,VIEWW,621);let vign=c.createRadialGradient(VIEWW/2,310,160,VIEWW/2,310,Math.max(550,VIEWW*.59));vign.addColorStop(0,'#07152700');vign.addColorStop(1,'#02122d6b');c.fillStyle=vign;c.fillRect(0,0,VIEWW,621);c.restore();
 }
 // A small animated cutaway for the current encounter. Reuses the room's materials and cast.
 function incident(canvas,k,stage){
   if(!canvas)return;
   const prev=c;c=canvas.getContext('2d');c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round';
   const lightSea=k==='boat'||k==='ship'||k==='snow';
   box(0,0,536,114,grad(0,0,0,115,'#3178a0','#103558'),0,null);
   if(lightSea){
     box(0,0,536,74,grad(0,0,0,75,k==='boat'?'#679dc1':'#344d6e',k==='boat'?'#f5d6a7':'#a2bfd5'),0,null);
     if(k==='boat')dot(98,58,24,'#ffe5ab');
     for(let j=0;j<9;j++)el(42+74*j,55+sin(j)*9,65,6,'#b4e2ed1f',null)
   }
   for(let j=0;j<90;j++){let u=(j*47.93)%536,v=(j*131+t*(k==='snow'?21:-3)+10000)%114;dot(u,v,.6+j%3*.42,k==='snow'?'#f6f8fcbb':'#f6f8fc42')}
   if(k==='ship'||k==='boat'||k==='wreck'){
     at(k==='wreck'?253:319,k==='wreck'?67:68+sin(t*2),()=>{
       poly('#293a4c',-134,-12,111,-12,131,15,-102,15);poly('#ad5137',-118,1,122,1,129,15,-104,15);
       box(-69,-40,129,28,'#e6ddc3',2);box(-42,-55,60,15,'#e3d8b6',2);box(45,-56,13,16,'#7d3532');
       for(let j=0;j<10;j++)box(-63+j*12,-34,8,10,j%3?'#e5be62':'#496171',1);tube([-18,-53,-18,-71],2);
       for(let j=0;j<4;j++)box(-35+j*12,-51,8,7,'#5b7c89',1);
       if(k==='ship')glow(-53,-36,75,'#ffe8a7a1');
     },k==='wreck'?-.24:sin(t)*.015,k==='boat'?.78:1);
     if(k==='ship'){
       for(let j=0;j<7;j++)el(j*96,88+8*sin(j+1),42,5,'#cce4ed','#7298b1');
       tube([138,40,138,114],2);box(126,80,24,25,null,1,'#b6beba',2)
     }
     if(k==='wreck'){for(let i=0;i<7;i++)can(136+i*16,91,2*i+1);line('#757f82',4,464,-5,392,66,391,116)}
   }
   if(k==='shark'){
     shark(303+21*sin(t*.8),66+4*sin(t),1.85);for(let i=0;i<8;i++)fish(19+55*i+sin(t)*5,26+11*sin(t+i),.56,'#efc477');
     if(stage>1)line('#b74338',4,316,37,324,48);
   }
   if(k==='siege'){
     tube([251,0,251,120],5);tube([297,0,297,120],5);
     for(let j=0;j<6;j++)tube([254,j*20,295,j*20],3);
     for(let j=0;j<7;j++)at(99+j*56,125+6*sin(j+t),()=>drawSlackZombie(c,{phase:j*.34,attackPattern:j%5,grabSide:j>3?-1:1},.7,false),.08*sin(t*1.3+j),.62)
   }
   if(k==='snow'||k==='boat'){
     at(k==='snow'?251:85,72+2*sin(t),()=>{
       box(-75,-9,150,26,'#d56a33',12);box(-71,-7,142,9,'#e9e1be',5);
       box(4,-44,44,35,'#667376',3);tube([20,-44,20,-62],4);gauge(35,-29,8,1);
       for(let j=0;j<2;j++)at(-67+j*35,-39,()=>{box(0,0,33,28,'#315c8a',1,paper,2);for(let i=1;i<4;i++)line('#a5c3e1',.65,i*8,0,i*8,27);line('#a7c4dc',.7,0,14,33,14)},.03);
       if(k==='snow')el(-31,-33,39,11,'#eef4ed','#b9caca');
       tube([0,17,-5,51],4,'#c39a45');
     },sin(t)*.03,k==='snow'?1:.6)
   }
   if(lightSea)for(let j=0;j<15;j++)line('#c6eaf577',1.3,37*j,83+3*sin(t+j),37*j+21,82+3*sin(t+j));
   if(['food','radio','engineer','doctor','garden','tower','crack'].includes(k)){
     let dx={food:536,radio:1184,engineer:625,doctor:1170,garden:732,tower:859,crack:1585}[k];
     let dy={food:186,radio:203,engineer:216,doctor:158,garden:235,tower:202,crack:74}[k];
     c.save();c.translate(268-dx,57-dy);c.drawImage(cache,-12,-186,1850,750);
     if(k==='engineer'||k==='doctor')person(dx-22,dy+92,k==='doctor');
     if(k==='radio'){for(let i=1;i<45;i++)line('#77eb8c',1,1180+i,188,1180+i,188+8*sin(i+t*2)*sin(8*t+i*.4));glow(1201,187,37,'#81f49e44')}
     if(k==='crack')line(ink,3,1543,48,1559,57,1575,49,1589,62,1603,51,1621,64,1631,56);
     if(k==='garden')for(let i=0;i<4;i++)flower(690+23*i,292);
     c.restore()
   }
   box(0,0,536,114,grad(0,0,536,0,'#07142193','#00000000','#00000000','#0714219c'),0,null);
   if(noise){c.fillStyle=c.createPattern(noise,'repeat');c.fillRect(0,0,536,114)}
   c=prev
 }
 function outside(context,s,simTime){
   let hold=c;c=context;t=simTime;
   c.save();c.translate(3750,1330);
   if(s.shark>0)shark(750+420*sin(t*.36),510+18*sin(t),1.4);
   if(s.threat>45)for(let i=0;i<Math.min(7,Math.floor(s.threat/12));i++){
     at(80-i*71+sin(t*.48+i)*30,612,()=>drawSlackZombie(c,{phase:.25*i,attackPattern:i%5,grabSide:1},.36,false),sin(t+i)*.08,.9)
   }
   if(s.farm){el(1340,541,97,47,'#84cbb93b','#ccf4ee',2);for(let i=0;i<5;i++)flower(1290+i*24,556)}
   if(s.wear.hose<30)for(let i=0;i<15;i++)dot(950+sin(i+t)*10,-68-((i*26+t*89)%210),2+i%4,'#b2eef7b5');
   if(s.backup)tube([928,-24,906,-196,896,-1380],6,'#8fa99d');
   if(s.crack)line('#403a3e',4,1384,38,1394,46,1401,38,1411,47,1427,39,1436,44);
   c.restore();c=hold
 }
 return {draw,zones,hit,center,floor,incident,outside}
})();
