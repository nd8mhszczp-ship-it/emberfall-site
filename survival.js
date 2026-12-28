/* LAB 04 | Turn-based simulation. All times are game minutes, all rates are fictional balancing values. */
'use strict';
const Station = (() => {
const clamp=(a,b=0,c=100)=>Math.max(b,Math.min(c,a));
const parts={buoy:'浮标锚链',hose:'空气软管',cable:'主电缆',tower:'淋雨泵组',filter:'淡化膜',gate:'月池栅栏',solar:'光伏板',wind:'风机轴承',hull:'耐压壳',zinc:'牺牲阳极',aft:'后舱密封'};
const kit={batt:'电量',cans:'罐头',water:'淡水',fuel:'柴油',fish:'鲜鱼',seeds:'种子',spare:'零件',med:'抗生素',vit:'果蔬罐',mem:'备用膜',tube:'软管',air:'应急瓶',wax:'氧烛',lime:'吸收罐',rounds:'子弹',ice:'保温板',blood:'血袋',zincs:'锌块'};
const unit=k=>k==='batt'?' kWh':['water','fuel'].includes(k)?' L':'';
const fmt=(n,p=1)=>Number(n.toFixed(p));
const time=m=>(String(Math.floor((m/60+6)%24)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0'));
const duration=m=>m>=60?Math.floor(m/60)+' 时'+(m%60?' '+m%60+' 分':''):m+' 分';
const crew=s=>1+Number(s.eng)+Number(s.doc);
const winter=s=>s.day>=123;
const phase=s=>s.day<14?'海面静默':s.day<21?'断供':s.day<31?'一口空气':s.day<46?'虎鲨':s.day<59?'换水协议':s.day<91?'断锚':s.day<121?'第二张床':s.day<123?'夺站':s.day<170?'极夜':s.day<200?'冷脆':'向上';
const deco=s=>s.day>=200?Infinity:s.day>31?36:s.day>8?24:s.day>1?17:0;
function create(hp=100,rounds=0,rifle=false,seed=Math.floor(Math.random()*1e6)){
  return {v:24,seed,day:1,m:0,wet:true,hp,rifle,rounds,eng:false,doc:false,watch:false,co2:.13,o2:100,badAir:0,black:0,energy:100,mind:94,temp:18,
    cold:0,hungry:0,dry:0,ill:0,wound:hp<80?8:0,c:0,d:0,dcs:0,limp:false,threat:5,expose:0,danger:0,rest:0,work:0,
    water:20,fuel:60,cans:700,fish:0,seeds:4,vit:5,med:2,spare:3,mem:1,tube:1,air:2,wax:1,lime:2,ice:0,blood:1,zincs:1,
    batt:10,pedal:0,chem:0,oxygen:0,wear:Object.fromEntries(Object.keys(parts).map(k=>[k,100])),
    sw:{pump:true,ro:true,radio:true,lamp:true,heat:false},red:false,backup:false,wind:false,rig:false,up:false,towers:0,eco:false,boiler:false,suit:false,foam:false,
    fence:false,cage:false,farm:false,trap:false,plants:0,sprout:0,wetWater:0,seal:false,charge:0,shark:0,pet:false,ration:2,snow:0,breach:0,
    trade:false,trust:0,crack:0,repair:0,bunk:false,room:'',busy:0,radio:'频道里全是叫喊声。',event:'',stage:0,clock:0,sub:0,queue:[],last:{},end:null,
    notes:['01  06:00　门牌上写着「深水生存技术验证站」。十年没人来过，压气机还在响。'], history:[]};
}
function log(s,t){s.notes.unshift(String(s.day).padStart(2,'0')+'  '+time(s.m)+'　'+t);s.notes.length=Math.min(65,s.notes.length)}
function random(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function finish(s,title,desc,kind='dead'){if(!s.end){s.end={title,desc,kind};log(s,title)}}
function weather(s){
 const wind=winter(s),storm=s.day===59||s.day%31===24||s.day%17===0;
 return storm?(wind?'暴雪':'风暴'):wind?(s.day%5===0?'冰雾':'冰封'):s.day%6===0?'阴天':'晴朗';
}
function systems(s){
 const h=s.m/60,n=crew(s),w=s.wear,grid=w.buoy>0&&w.cable>0,pipe=w.buoy>0&&(w.hose>0||s.backup),ice=winter(s),sky=weather(s);
 const noon=Math.max(0,Math.sin(Math.PI*h/14));
 const sunlight=ice?28:sky==='风暴'?420:sky==='阴天'?880:1200;
 const solar=grid&&w.solar?Math.round(noon*sunlight*(1-s.snow/100)*Math.min(1,.75+w.solar/160)):0;
 const wind=grid&&s.wind&&w.wind?Math.round((ice?395:289)+103*Math.sin(s.day*5+s.m/104)):0;
 const input=solar+wind+(s.pedal>0?70:0);
 const pump=s.sw.pump&&pipe, diesel=pump&&!s.eco&&s.fuel>0;
 const load=pump&&s.eco?300+(w.tower?s.towers*80:0):0;
 const ro=s.sw.ro&&w.filter&&s.water<179.99?150:0;
 let left=s.batt>.0001?10000:input,draw=0;
 const feed=x=>{if(!x||x>left)return false;draw+=x;left-=x;return true};
 const electric=feed(load),water=feed(ro),radio=feed(s.sw.radio&&grid?20:0),lamp=feed(s.sw.lamp?(s.red?12:50):0);
 const oxygen=diesel||electric;
 const scrub=diesel?n:electric&&w.tower?s.towers:0;
 const air=oxygen||s.oxygen>0;
 const heat=s.sw.heat&&s.fuel>0;
 const use=(diesel?3:0)+(heat?.9:0);
 const target=(ice?2:16)+(heat?14:0)+(s.foam?5:0)+(s.suit?3:0)+(s.batt>0?1:0);
 const rate=water?(s.up?60:24)*Math.min(1,w.filter/30):0;
 const noise=(diesel?12:electric?5:0)+(water?2:0)+(radio?1:0)+(lamp?(s.red?1:14):0);
 return {n,grid,pipe,diesel,electric,air,scrub,heat,radio,lamp,solar,wind,input,draw,need:load+ro+(s.sw.radio?20:0)+(s.sw.lamp?(s.red?12:50):0),net:input-draw,rate,use,target,noise,water,oxygen};
}
function inspect(s){
 const a=systems(s),r=[];
 const add=(k,msg)=>r.push([k,msg]);
 if(s.wet)add('gear','挂好湿衣，才能穿过 A 门');
 if(!a.oxygen||s.o2<70)add(!a.pipe?'care':'air',(!a.pipe?'浮标或软管断开':!s.sw.pump?'压气机关闭':s.eco?'电量不足':'柴油耗尽')+' · 舱气余量 '+fmt(s.o2,0)+'%');
 if(s.co2>=.5||a.scrub<a.n&&!s.chem)add('air','CO₂ '+fmt(s.co2,2)+'% · '+(s.co2>=2?'恐慌':s.co2>=1?'判断迟缓':s.co2>=.5?'头痛':'洗脱不足'));
 if(s.crack)add('aft','裂缝正在扩展 · 后舱漏气');
 if(s.dcs)add('aft','减压病 · 尽快进后舱复压');
 if(s.threat>65||s.breach>0)add('gate','梯下走尸聚集 · 防线 '+fmt(100-s.breach,0)+'%');
 if(s.ill>0||s.wound>15)add('med',s.ill?'肺部感染 · 需要治疗':'伤口感染风险');
 if(s.water<3*a.n*2&&!a.water)add('water','淡水不足两天');
 if(s.c>40||s.d>=90)add('food','缺乏维生素 '+(s.c>40?'C':'D'));
 if(s.dry>1)add('water','缺水 '+fmt(s.dry)+' / 72 小时');
 if(s.cold>8||s.temp<9)add('heat','体温下降 · 开炉或加保温');
 if(s.hp<30)add('med','健康危急 · 处理伤口或感染');
 if(s.hungry>=3||s.cans+s.fish<4*a.n)add('food','热量不足 · 检查配给');
 if(s.batt<2&&(a.net<0||a.need>a.input))add('power','电池告急 · 减少负载');
 if(s.snow>50)add('power','太阳能板被雪盖住了');
 if(s.fuel<=(a.use*7+.01)&&a.use>0)add(s.eco?'heat':'air','柴油剩 '+fmt(s.fuel/a.use)+' 天');
 if(s.mind<35||s.energy<20)add('bed','精力或精神濒临极限');
 for(let [k,v] of Object.entries(s.wear))if(v<24&&!(k==='wind'&&!s.wind||k==='tower'&&!s.towers))add('care',parts[k]+' '+fmt(v,0)+'% · 需要检修');
 return r
}
function fail(s){
 let loss=(title,desc)=>finish(s,title,desc);
 if(s.badAir>=30)loss('最后一次头痛','CO₂ 达到 4% 后持续了半小时。淋雨塔和吸收罐都来不及了。');
 else if(s.o2<=0)loss('最后一口气','进气中断，舱内氧储备耗尽。备用软管和应急供氧能争取抢修时间。');
 else if(s.dry>=71.9999)loss('干涸','三天没有足额的淡水。每个人每天需要 3 L。');
 else if(s.cold>=38||s.hungry>=14)loss('失温','热量赤字和寒冷耗尽了最后的体力。检查油炉、保温与口粮。');
 else if(s.c>=90)loss('久不愈合','维 C 缺乏进入末期。种子、果蔬或鲜鱼都能提前干预。');
 else if(s.breach>=100)loss('最后一级梯子','月池防线崩溃了。白光和噪声把它们带到了唯一的入口。');
 else if(s.wear.hull<=0||s.wear.aft<=0)loss('海水越过床沿','舱体失压。锌块、后舱裂口和外壳都需要有人照看。');
 else if(s.mind<=0){s.sw.pump=false;s.seal=false;loss('值班人不再是你','你听见岸上的声音，擅自关掉压气机，打开舱门走进了水里。')}
 else if(s.hp<=0)loss(s.dcs?'减压病':s.ill?'肺炎':'伤重不治','健康耗尽。检查伤口、睡眠、空气与感染记录。');
}
function hour(s,dt,mode){
 const a=systems(s),n=a.n,w=s.wear,h=dt/60,d=h/24;
 s.batt=clamp(s.batt+a.net*h/1000,0,10);
 s.fuel=Math.max(0,s.fuel-a.use*d);
 s.water=Math.min(180,s.water+a.rate*d);
 const drink=3*n*d;
 s.dry=s.water+.00001<drink?s.dry+h:Math.max(0,s.dry-h*3);
 s.water=Math.max(0,s.water-drink);
 s.wetWater=Math.min(6,s.wetWater+1.5*d);
 const short=Math.max(0,n-a.scrub),help=Math.min(s.chem,short*dt);
 s.chem=Math.max(0,s.chem-help);
 s.co2=clamp(s.co2+(short*dt-help>0?.48*(short*dt-help)/60:-.94*h),.09,7);
 s.badAir=s.co2>=4?s.badAir+dt:0;
 if(!a.oxygen&&s.oxygen>0)s.oxygen=Math.max(0,s.oxygen-dt*n);
 s.o2=clamp(s.o2+(a.air?22:-9*n)*h-(s.crack?4*h:0));
 s.pedal=Math.max(0,s.pedal-dt);
 s.temp+=(a.target-s.temp)*(1-Math.exp(-h/6));
 s.cold=clamp(s.cold+(s.temp<8?(8-s.temp)/6*(1+s.hungry/10):-1)*h);
 if((s.temp<10||s.wound>20)&&!s.ill)s.ill=.1;
 if(s.ill)s.ill+=d*(s.temp<10?14:5);
 if(s.wound)s.wound=clamp(s.wound+d*(s.c>30?4:-.5));
 if(s.busy>0){s.busy=Math.max(0,s.busy-dt);if(!s.busy){if(s.room==='复压'){s.dcs=0;log(s,'复压结束，关节痛缓解。')}if(s.room==='减压'){s.fuel+=15;log(s,'已带回 15 L 柴油。')}s.room=''}}
 s.hp=clamp(s.hp+d*((s.ill?-(3+s.ill*.32):0)-(s.dcs&&s.room!=='复压'?38:0)-(s.c>60?2:0)-(s.hungry>4?4:0)-(s.wound*.065)-(s.energy<5?3:0)+(s.energy>35&&s.hungry<2&&!s.ill&&!s.wound?1.5:0)));
 s.mind=clamp(s.mind-d*((n===1?.68:.18)+(!a.lamp?.46:0)+(a.diesel?.15:0)+(s.d>90?.4:0)+(s.co2>=2?20:0)+(s.energy<15?1.5:0)-(s.pet?.32:0)));
 if(mode==='work'||mode==='sea'){s.work+=h;s.energy=clamp(s.energy-h*(mode==='sea'?9:4)*(s.limp?1.5:1))}
 if(mode==='sleep'||mode==='routine'&&s.m>=960){s.rest+=h;s.energy=clamp(s.energy+h*(s.bunk?7:5)/Math.max(1,n*.55))}
 const current=6*Math.sin(s.day*2+s.m/135);
 const goal=clamp((s.day<15?0:winter(s)?33:10)+a.noise+(s.day<15?-10:0)+current+s.expose*.16+(s.day===16?43:0)+(s.day===121?24:0)-(s.shark>=2?18:0)-(s.fence?10:0));
 s.threat=clamp(s.threat+(goal-s.threat)*(1-Math.exp(-h/6)));
 const pressure=s.threat-(s.seal&&w.gate>0?102:w.gate<=0?30:68)-(s.watch&&n>1?14:0)+(mode==='sea'&&n===1?15:0);
 s.breach=clamp(s.breach+(pressure>0?pressure*.66:-4)*h);
 const damage={buoy:.74,hose:.82,cable:.75,gate:.54+s.threat/200,solar:.76,filter:a.water?.32:.13,tower:s.eco?.94:0,wind:s.wind?1.08:0,zinc:.81,hull:w.zinc>0?.15:4,aft:s.crack?(s.repair===1?9:22):.37};
 for(const k in damage)w[k]=clamp(w[k]-damage[k]*d);
 if(s.crack)w.hull=clamp(w.hull-6*d);
 s.m+=dt;fail(s)
}
function sunrise(s){
 const n=crew(s);
 s.day++;s.m=0;
 const meal=s.ration*n,f=Math.min(s.fish,s.reserveFish?Math.max(0,meal-s.cans):meal),can=Math.min(s.cans,meal-f);
 s.fish-=f;s.cans-=can;
 const calories=(can*1250+f*1320)/n;
 s.hungry=clamp(s.hungry+(winter(s)?1.32:1)+Math.min(.34,s.work*.03)-calories/2500-(calories>=2500&&!winter(s)?.12:0),0,20);
 s.c=clamp(s.c+1-(s.farm&&s.plants>0&&s.water>=n?2:0));
 s.d=clamp(s.d+1-(f>=n?4:0)-(can>=n?.38:0),0,200);
 if(s.sprout>0&&!--s.sprout){s.vit+=3;log(s,'一盘豆芽见绿了。果蔬储备 +3。')}
 if(s.farm&&s.plants){if(s.water>=n){s.water-=n;s.plants--}else s.plants=0}
 if(s.cage&&!winter(s)&&s.day%3===1)s.fish+=2;
 if(s.trap&&!winter(s)&&s.day%4===2)s.fish++;
 s.energy=clamp(s.energy-30-(n-1)*5+(s.watch&&n>1?5:0)-(s.rest<5?10:0));
 s.mind=clamp(s.mind-(s.rest<5?1:0)-(s.shark>=2&&s.day-(s.last.feed||s.day)>8?.35:0));
 s.rest=s.work=0;
 if(s.day===5)s.radio='叫喊声变成了断断续续的低语。';
 if(s.day===10)s.radio='只剩海水拍在船帮上的声音。随后，死寂。';
 if(s.day===123||weather(s)==='暴雪')s.snow=100;
 if(weather(s)==='风暴'){s.wear.buoy=clamp(s.wear.buoy-4);s.threat=clamp(s.threat+9)}
 if(s.shark>=2&&random(s)<.034){let k=random(s)<.5?'cable':'hose';s.wear[k]=clamp(s.wear[k]-23);log(s,'杰弗瑞在'+parts[k]+'上留下一圈牙印。')}
 if(s.day===120&&s.wear.zinc<35)s.wear.zinc=0;
 if(s.day===190){s.crack=1;s.wear.aft=Math.min(85,s.wear.aft)}
 if(s.day===59){s.wear.cable=clamp(s.wear.cable-67);s.wear.hose=clamp(s.wear.hose-27)}
 if(s.day===60&&s.eng)s.watch=true;
 if(s.day===161&&s.eng&&s.temp<13)s.ill=Math.max(8,s.ill);
 if(s.day===150&&s.shark>=2){s.shark=1;s.mind=clamp(s.mind-14)}
 fail(s);if(s.end)return;
 const e=timeline[s.day];
 if(e&&!(e==='zinc'&&s.wear.zinc>0||e==='surgery'&&s.shark<2||e==='missing'&&s.shark!==1||e==='request'&&!s.doc))s.queue.push(e);
 if(s.trade&&s.day<121&&(s.day-46)%7===0)s.queue.push('trade');
 if(!s.queue.length&&s.day%7===0&&systems(s).radio&&random(s)<.53)s.queue.push('voice');
 if(!s.queue.length&&s.day%13===0&&random(s)<.65)s.queue.push(random(s)<.5?'leak':'tide');
 next(s)
}
function next(s){
 s.event=s.queue.shift()||'';s.stage=0;s.clock=0;s.sub=0;
 if(s.event){s.clock=({visitor:45,trade:45,surgery:45,raid:30,siege:40,rescue:720,anchor:40})[s.event]||0;s.sub=s.event==='surgery'?15:s.event==='visitor'||s.event==='trade'?40:0}
}
function advance(s,minutes,mode='idle',stop=false){
 const warning=()=>s.co2>=.5||s.dry>=1||s.o2<88||s.cold>=8||s.breach>10||s.batt<1&&systems(s).net<0||s.ill>3||s.dcs||s.crack||s.hungry>=6||s.c>=60||s.mind<15||s.wear.hull<20;
 const initial=stop&&warning();
 let t=0;
 while(minutes>0&&!s.end){
   const dt=Math.min(s.batt<.15?1:10,minutes,1440-s.m,s.oxygen?Math.ceil(s.oxygen/crew(s)):10,s.busy||10);
   hour(s,dt,mode);minutes-=dt;t+=dt;
   if(s.end)break;
   if(s.m>=1440){sunrise(s);if(s.event||s.end)break}
   if(stop&&warning()&&(!initial||t>=60))break;
 }
 return t
}
function routine(s,days){
 for(let i=0;i<days&&!s.end&&!s.event;i++){
   if(i&&inspect(s).length)break;
   const t=1440-s.m;if(advance(s,t,'routine',true)<t)break
 }
}
function ascent(s){
 const r=random(s);
 if(r<.25)finish(s,'弯成弓形','你抢在减压结束前离开了后舱，没能抵达水面。','dcs');
 else {s.dcs=1;s.hp=Math.max(1,s.hp-25);s.wound+=10;if(r<.63)s.limp=true;log(s,s.limp?'减压病造成永久运动障碍，后舱仍可复压。':'减压病发作，快进后舱复压。')}
}
const timeline={5:'whisper',10:'quiet',14:'diesel',16:'siege',21:'tower',31:'shark',46:'visitor',59:'anchor',60:'engineer',61:'wreck',65:'mold',80:'scurvy',91:'garden',100:'surgery',120:'zinc',121:'raid',123:'ice',136:'silence',150:'missing',161:'doctor',170:'request',190:'split',200:'rescue'};
function can(s,cost){return Object.keys(cost).every(k=>s[k]+1e-7>=cost[k])}
function pay(s,cost){for(let k in cost)s[k]=Math.max(0,s[k]-cost[k])}
function price(cost){return Object.entries(cost).map(([k,v])=>kit[k]+' ×'+v+unit(k)).join(' · ')}
return {create,systems,inspect,advance,routine,log,next,random,finish,ascent,weather,phase,deco,crew,winter,parts,kit,unit,fmt,clamp,time,duration,can,pay,price,fail,timeline};
})();
if(typeof module!=='undefined')module.exports=Station;
