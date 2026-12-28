/* Every option has one cost, duration, condition and mutation, shared by controls and tests. */
'use strict';
(function(S){
const {can,pay,advance,log,random,finish,next,clamp,systems,inspect,weather,deco,crew,parts,fmt,duration,winter,ascent}=S;
const say=(s,t)=>log(s,t);
function menu(s,where) {
 const a=systems(s),n=a.n,w=s.wear,opts=[],ice=winter(s),today=k=>s.last[k]===s.day;
 let title='',desc='',art='';
 const set=(t,d='',i='')=>{title=t;desc=d;art=i};
 function option(id,label,info='',mins=0,cost={},apply=()=>{},block='',mode='work',keep=false){
   const t=mode==='work'&&!s.event?Math.ceil(mins*(s.co2>=1?1.5:1)*(s.limp?1.4:1)*(s.eng?.84:1)):mins;
   let why=block||(!can(s,cost)?'缺少'+Object.keys(cost).filter(k=>s[k]<cost[k]).map(k=>S.kit[k]).join('、'):'');
   if(!s.event&&mode==='sea'&&(s.seal||s.energy<6||s.dcs||s.busy))why='检查闸门、体力、后舱占用与减压病';
   if(!s.event&&mode==='work'&&mins>=45&&s.energy<6)why='体力不足，先休息';
   if(s.event&&s.clock&&t>s.clock)why='来不及了';
   opts.push({id,label,info,t,cost,why,mode,keep,apply});
 }
 const o=option,flag=(k,v=true)=>()=>s[k]=v;
 const morale=x=>s.mind=clamp(s.mind+x),alert=x=>s.threat=clamp(s.threat+x),signal=x=>s.expose=clamp(s.expose+x);
 function once(k,label,info,t,cost,effect,block='',mode){o(k,label,info,t,cost,()=>{s.last[k]=s.day;effect()},block||today(k)&&'今天已完成',mode)}
 function remedy(k){w[k]=clamp(w[k]+(s.eng?55:38))}
 const bottle=()=>{s.oxygen+=40};
 const story=where==='story'?s.event:'';
 const night=()=>{s.sw.lamp=false;s.sw.radio=false};
 const timed=(id,l,d,t,c,fn,reason)=>o(id,l,d,t,c,fn,reason,'idle',true);
 const strong=s.rifle&&s.rounds>=6;
 const leave=()=>{s.shark=0;morale(-12)};
 const meds=()=>{s.ill=0;s.wound=0;s.hp=clamp(s.hp+(s.doc?38:22))};
 const escape=(cargo)=>finish(s,'破冰之前','你和船上的人一起数完了最后十秒。吊笼越过冰沿，'+n+' 人离站。'+cargo+' 身后，LAB 04 的最后一盏灯熄灭了。','escape');
 const stay=()=>finish(s,'冬天留下的人','你按掉了发射键。冰层在船尾合拢，泵还在转。你把明天的日期写在值班表的下一行。','stay');
 switch(story||where){
 case 'whisper':case 'quiet':case 'voice':
   set(s.day===5?'频道里的低语':s.day===10?'最后一个电台':'有人在喊你的名字',s.day===5?'一遍遍重复的求救声越来越轻。':'接收机里传来三下敲击。发报会暴露方位。','radio');
   o('call','回传呼号','消耗 0.3 kWh，暴露 +9。可能收到物资坐标。',15,{batt:.3},()=>{signal(9);morale(5);if(random(s)<.5){s.spare++;say(s,'听到了一个储物箱的密码。零件 +1。')}else alert(22)},!a.radio&&'通信离线');
   o('ignore','记下频率，保持静默','精神 −2，保住位置。',0,{},()=>morale(-2));break;
 case 'diesel':
   set('加油船没来','合同上画着红圈的日子到了。油箱还剩 '+fmt(s.fuel)+' L。按原负载，扣掉今天还够 '+fmt(Math.max(0,s.fuel-3)/3)+' 天。两公里外有一条渔船。','boat');
   o('swap','呼叫渔船，换 60 L 柴油','渔船一家知道了浮标位置。暴露 +24。',45,{cans:100},()=>{s.fuel+=60;signal(24);s.boat=true},!a.radio&&'电台断电或天线损坏');
   o('surface','独自穿过尸群取油','占用后舱 '+deco(s)+' 小时，带回 36 L，受伤并失去睡眠。',deco(s)*60,{},()=>{s.fuel+=36;s.hp-=16;s.wound+=24;alert(25)},s.busy&&'后舱被占用');
   o('hold','等下一个信号','不暴露坐标。必须在油尽前自主改造。',0,{},()=>{s.blueprint=true;morale(-6)});break;
 case 'siege':case 'tide':
   set(story==='siege'?'螺旋桨下的三十个黑影':'水流转向了','腐败气体泄尽，它们沉到了沙地。第一双手搭上了月池窄梯，一次只能爬上来一个。','siege');
   o('guard','用鱼叉守梯','栅栏 −24，体力 −18，守住入口。',30,{},()=>{w.gate=clamp(w.gate-24);s.energy=clamp(s.energy-18);s.fence=true;alert(-32)});
   o('shut','封闸，切断白光','暂停出舱，电台静默。关闸不会停止供气。',5,{},()=>{s.seal=true;night();morale(-4);alert(-20)},!w.gate&&'栅栏损坏');
   o('cut','暂时关闭全部机器','关灯、停泵。CO₂ 会累积，记得重新送电。',35,{},()=>{night();s.sw.pump=s.sw.ro=false;alert(-55)});break;
 case 'tower':
   set('太阳带不动原来的泵','你在旧图纸上找到淋雨塔。每人每天要让十吨海水过塔，单塔需要 80 W。','tower');
   o('convert','建第一座塔，转电动供氧','压气机降至 300 W。每天节省 3 L 柴油。',160,{spare:2},()=>{s.towers=Math.max(s.towers,1);s.eco=true;s.blueprint=true;s.sw.pump=true},s.eco&&'已改装');
   o('plans','先收起改造图','去空气站随时改造，耗油路线暂时不变。',5,{},flag('blueprint'));break;
 case 'shark':
   set('虎鲨停在梯子下面','它把脑袋靠在舱壁上。你手里只剩一条小鱼。','shark');
   o('tame','敲三下，留下杰弗瑞','它会赶走走尸，也会咬坏软管。',12,{fish:1},()=>{s.shark=2;s.last.feed=s.day;morale(12)});
   o('spare','让它游走','留下驯养机会，暂时无人守卫。',0,{},flag('shark',1));
   o('hunt','用鱼叉猎杀','收获 12 份鱼肉，受伤并失去同伴。',30,{},()=>{s.shark=-1;s.fish+=12;s.wound+=14;morale(-9)});break;
 case 'visitor':case 'trade':
   set(story==='visitor'?'平台来的陌生人':'每周交水日','平台上有 11 个人，他们的制水机坏了。潜水员反复看表。你还要给他留出返程时间。','boat');
   if(!s.stage){
     timed('check','换接气管，争取时间','消耗一个应急瓶。对方愿意多给 2 份药。',8,{air:1},()=>{s.stage=1;s.sub+=5});
     timed('filter','临时加注 20 L 水','消耗 0.8 kWh。只剩时间做小额交换。',18,{batt:.8},()=>{s.stage=2;s.water=Math.min(180,s.water+20)});
   }
   o('deal','交付 100 L 淡水','换 33 罐食物、'+(s.stage===1?3:1)+' 份药、8 L 油和 1 个零件。每周再来，暴露 +12。',24,{water:100},()=>{s.trade=true;s.trust++;s.cans+=33;s.med+=s.stage===1?3:1;s.fuel+=8;s.spare++;signal(12)},s.sub<24?'气瓶不足':s.seal?'舱门封闭':'');
   o('fruit','只换一箱果蔬','维 C 储备 +5，暴露 +6。下周仍有来客。',15,{water:35},()=>{s.trade=true;s.vit+=5;signal(6)});
   o('refuse','让他空手回去','中止协议，关系恶化。',0,{},()=>{s.trade=false;s.trust--;morale(-3)});break;
 case 'anchor':
   set('锚链正扫向浮标','风暴拖动了渡轮。主电缆只剩 '+fmt(w.cable,0)+'%，黑影挡住了浮标的光。','boat');
   o('chain','带鱼叉出舱，切断锚链','暂时稳住残骸，暴露入口。电缆仍需检修。',32,{},()=>{s.wreck=true;alert(30);s.energy=clamp(s.energy-20);s.seal=false});
   o('tie','先保住软管与电缆','渡轮直接滑进深渊，失去搜刮机会。',21,{tube:1},()=>{s.wreck=false;w.hose=w.cable=100});
   o('drift','留在舱里','锚链扯断管线，立刻启用应急供氧。',0,{},()=>{w.hose=w.cable=0;s.wreck=false;if(s.wax){s.wax--;bottle()}});break;
 case 'engineer':
   set('舱窗外的红衣人','渡轮里的幸存者会修机器。她的面罩进水了。你只有一张床，空气设备够 '+Math.max(1,s.towers)+' 人。','engineer');
   o('save','拉她进来','维修加快，可轮班。水、食物和排碳变成两人份。',10,{},()=>{s.eng=true;s.watch=true;s.spare+=3;s.rig=true;morale(13)});
   o('send','指给她平台的方向','交出备用气瓶，独自留守。',4,{air:1},()=>morale(-5));
   o('alone','不打开闸门','保留补给，精神 −18。',0,{},()=>morale(-18));break;
 case 'wreck':
   set(s.wreck?'四十米下的最后一趟':'漂来的救生箱',s.wreck?'渡轮压在断崖上。氮醉让手指发麻。厨房有六千罐食物，轮机室有八根 20 kg 的膜。只来得及吊一次。':'残骸和六千个罐头已沉没，水面还飘着一只救生箱。','wreck');
   if(s.wreck){
     o('engine','吊出 8 根膜片','日产 60 L，留 7 根作备件。失去 6000 罐。氮醉损伤 8。',34,{},()=>{s.up=true;s.mem+=7;s.hp-=8;s.wreck=false;s.ice++;s.rig=true});
     o('kitchen','整舱拖回罐头','得到 6000 罐，永久失去扩产。受伤 12。',38,{},()=>{s.cans+=6000;s.wreck=false;s.hp-=12;s.wound+=10});
   }
   o('boatkit','只拿甲板救生箱','保温板、风机图、零件 ×4、吸收罐 ×2。放弃其余物资。',18,{},()=>{s.rig=true;s.spare+=4;s.lime+=2;s.ice++;s.wreck=false;alert(22)});break;
 case 'mold':
   set('标签化成了纸浆','冷凝水顺着罐头架滴下来。一半标签已经看不清。','food');
   o('wipe','擦干，封好架子','损耗一批罐头，避免盲吃。',170,{cans:18},()=>{s.mold=0});
   o('lottery','留下无标罐头','半数隔离。可在储物架逐批试开，可能感染。',0,{},()=>{s.mold=Math.floor(s.cans/2);s.cans-=s.mold});break;
 case 'scurvy':
   set('牙龈上的血迹',s.c>=30?'伤口又裂开了，维 C 缺乏已有 '+fmt(s.c)+' 天。':'你复查了缺乏记录。下一茬豆芽还需要时间。','food');
   o('tomato','分掉番茄罐头','清除维 C 缺乏，消耗每人两罐配餐。',20,{vit:1,cans:n*2},flag('c',0));
   o('ask','用水交换果蔬','果蔬 +6，暴露 +8。',40,{water:45},()=>{s.vit+=6;signal(8)},!a.radio&&'电台没有信号');
   o('saveit','节省物资','继续承担坏血病风险。',0,{},()=>morale(-3));break;
 case 'garden':set('一束光照到沙地','一片透明的救生罩能留住气泡。你想到在里面种罗勒，也可以把货网围起来。','garden');
   o('grow','搭建海底花园','14 天维 C，消耗每日每人 1 L 水。需要补种。',34,{spare:1,seeds:1},()=>{s.farm=true;s.plants=14;alert(18)});
   o('net','编养殖网','冰封前每三天 2 份鱼。',24,{spare:1},flag('cage'));
   o('strip','拆成零件','零件 +3，失去免费建造机会。',15,{},()=>s.spare+=3);break;
 case 'surgery':
   set('背鳍上的刀口','平台医生下来了。她只能停留 45 分钟。翻身后的杰弗瑞最多安静 15 分钟。','shark');
   if(!s.stage)timed('prep','提前备好缝线','花 12 分钟，缩短后续手术。',12,{med:1},flag('stage',1));
   if(s.stage<2)timed('turn','翻身固定','翻身后，第二只表开始走。',8,{},flag('stage',s.stage?3:2));
   else {
     o('stitch','缝合，立刻放手',s.stage===3?(s.sub>=11?'缝合用时 11 分钟。':'剩余不足 11 分钟，鲨鱼会挣脱。'):'还要找器械，合计 18 分钟。',s.stage===3?11:18,{},()=>{if(s.stage===3&&s.sub>=11){s.shark=3;morale(17);signal(5)}else{leave();s.hp-=12}});
     if(s.stage===2)timed('tool','请医生取急救包','消耗 6 分钟，之后缝合还要 11 分钟。',6,{},()=>{s.stage=3});
   }
   o('release','松开，让它离开','失去杰弗瑞，精神 −12。',0,{},leave);break;
 case 'zinc':
   set('锌块磨光了','水珠从底板接缝里渗进来。四十米处的锚座需要补焊，尸群正在往那边走。','wreck');
   o('weld','出舱换锌补焊','恢复外壳。氮醉和无人值守会带来风险。',36,{zincs:1},()=>{w.zinc=100;w.hull=100;s.wound+=9;alert(26)});
   o('patch','先做内衬','保住舱壁，阳极仍须更换。',80,{spare:1},()=>{w.hull=100});o('later','稍后处理','锈蚀速度增加。');break;
 case 'raid':
   set('四束潜水灯','平台已经断粮。四名武装潜水员停在入口外。'+(s.trade?'他们记得每一个阀门的位置。':'他们顺着空气管找到了你。'),'siege');
   o('wall','借沉底尸墙阻挡','关闭灯光，月池护栏重创，缴获 8 瓶应急气。',22,{},()=>{night();w.gate=clamp(w.gate-47);s.air+=8;alert(32)},!s.fence&&'需要先布置防线');
   o('decoy','把血袋扔向远处','杰弗瑞受惊，缴获 4 瓶应急气。',12,{blood:1},()=>{s.shark=1;s.air+=4;morale(-7)},s.shark<2&&'杰弗瑞不在');
   o('flare','用探照灯反照','暴露 +25，电池 −2 kWh，走尸围拢。',16,{batt:2},()=>{signal(25);alert(54);s.sw.lamp=true;s.red=false});
   o('fight','守住舱门','消耗 6 发，负伤。缴获 8 瓶应急气。',19,{rounds:6},()=>{s.hp-=15;s.wound+=15;s.air+=8;alert(28)},!strong&&'缺少枪或弹药');
   o('yield','交出一半库存','他们留下了你和损坏的制水机。',0,{},()=>{s.cans=Math.floor(s.cans/2);s.water/=2;w.filter=15;morale(-10)});break;
 case 'ice':
   set('第一夜雪暴','冰封后鱼群离开，更多走尸沉底。太阳能被雪埋住了。海水只有 2°C。','snow');
   o('rope','用拉绳清雪','光伏恢复微弱发电，获得风机图。',20,{},()=>{s.rig=true;s.snow=0;alert(8)});
   o('wrap','包好干式服','先保温，仍需解决供电。',35,{ice:1},()=>{s.suit=true;s.rig=true});break;
 case 'silence':
   set('他们要买下黑暗','平台递来步枪和八个气瓶，要你把灯全关掉。他们的队伍就在浮标旁。','radio');
   o('blackout','接受条件','关灯静默，拿走枪和气瓶，体力 −12。',25,{},()=>{night();s.rifle=true;s.rounds+=12;s.air+=8;s.energy=clamp(s.energy-12);signal(18)});
   o('ring','利用失效的 O 型圈反制','夺回补给，平台断交，精神 −14。',35,{spare:1},()=>{s.trade=false;s.trust=-5;s.fuel+=24;morale(-14);alert(30)});
   o('lit','保留灯光','平台开始监听，暴露 +18。',5,{},()=>signal(18));break;
 case 'missing':
   set('第三下敲完，没有回声','杰弗瑞没来。窗边只剩下一截旧渔网。','shark');
   o('find','沿灯绳找它','它老了。留一份鱼，恢复精神。',35,{fish:1},()=>{s.shark=2;morale(11);alert(20)});
   o('remember','留下它的名字','失去警卫，保留食物。',5,{},flag('shark',0));break;
 case 'doctor':
   set('风雪里的医生',s.ill?'咳嗽声越来越重。医生独自潜了下来，她已经不想回平台了。':'平台医生敲了敲舷窗，表示愿意留下。','doctor');
   o('doctor','让她留下','治疗感染，药品 +3。多一个人消耗空气、食物和水。',20,{},()=>{s.doc=true;meds();s.med+=3;s.spare+=2;morale(8)});
   o('prescription','换取药品，送她回去','治好感染，药品 +1。平台得知位置。',30,{water:20},()=>{meds();s.med++;signal(10)});
   o('no','不打开舱门','独自应对肺炎。',0,{},()=>morale(-8));break;
 case 'request':
   set('把医生还给我们','平台发来最后通牒。医生没有抬头。','radio');
   o('keep','留下她','引来搜寻，每个人都要轮班。',0,{},()=>{signal(20);alert(33)});
   o('return','送她回去','少一张嘴，也失去随队医护。',35,{air:1},()=>{s.doc=false;morale(-15)});break;
 case 'split':
   set('后舱在下雨','钢板冷脆。裂缝从天花板向两头跑。空气往外泄，下面是唯一的减压舱。','crack');
   o('drill','红光下先钻两个止裂孔','减慢开裂。还要去后舱焊补。',70,{},()=>{s.red=true;s.sw.lamp=true;s.repair=1;w.aft=clamp(w.aft+15)});
   o('rush','开白灯抢修','两端止裂并焊补。用料多，吸引走尸。',165,{spare:3},()=>{s.crack=0;w.aft=98;alert(46)});
   o('delay','先保主舱','裂口会继续扩展。');break;
 case 'leak':
   set('管线里有气泡','软管接头松动。气流让附近的鱼群散开了。','tower');
   o('fix','穿上潜水服加固','消耗体力，短时暴露入口。',22,{},()=>{remedy('hose');alert(15);s.energy=clamp(s.energy-9)});
   o('leak','不冒险','软管 −28，精神 −4。',0,{},()=>{w.hose=clamp(w.hose-28);morale(-4)});break;
 case 'rescue':
   set('破冰船只等十二小时','冰面在船尾合拢。'+(s.boat?'当年那条渔船带来了救援。':'船长看到了那根浮标。')+' 第 200 天，单靠后舱已经无法离站。','ship');
   if(s.bunk&&!s.stage)timed('pack','撤去后舱床铺','清空舱位，才能准备吊笼。',15,{},flag('bunk',false));
   if(!s.stage){
     timed('bargain','用站点资料换两小时','交出坐标与日志，窗口延至 14 小时。',0,{},()=>{s.clock=Math.min(840,s.clock+120);s.stage=1;signal(40)},s.bunk?'先撤走床铺':!a.radio?'先接通电台':'');
     if(!a.radio)timed('sos','接应急手台','花 15 分钟接上备用天线。',15,{},()=>{s.sw.radio=true;w.cable=w.buoy=65;s.batt=clamp(s.batt+1,0,10)});
     timed('begin','直接准备吊笼','准备 60 分钟，后续分段需要 720 分钟。',60,{},flag('stage',2),s.bunk||s.crack||s.busy?'后舱不可用':'');
   }else if(s.stage===1)timed('cage','准备吊笼，转移乘员','占用后舱 60 分钟。',60,{},flag('stage',2),s.bunk||s.crack||s.busy?'后舱不可用':'');
   else if(s.stage===2)timed('ten','吊笼升至 10 m','第一段 420 分钟。',420,{},flag('stage',3),s.bunk||s.crack||s.busy?'后舱不可用':'');
   else if(s.stage===3)timed('five','停在 5 m，接船上气源','第二段 300 分钟。',300,{},flag('stage',4));
   else if(s.stage===4){
     o('records','带走日志和种子','最后起吊 30 分钟。',30,{},()=>escape('你把最后一页日志夹进了怀里。'));
     o('gift','给杰弗瑞留鱼','最后起吊 45 分钟。',45,{fish:1},()=>escape('你在铁栏上敲了三下。'),s.shark<2&&'它不在附近');
   }
   o('force','不等了，强行上浮','减压不足，进入减压病结局。',0,{},()=>finish(s,'离水面只差一步','吊笼追上了船，身体却没能追上压力的变化。没有人能重新打开后舱。','dcs'));
   o('stay','让船走吧','关掉电台，留在冰下。',0,{},stay);break;
 case 'gear':
   set('湿衣架','海水会让干舱内的设备短路。应急气瓶和鱼叉挂在这里。');
   if(s.wet)o('dry','脱下湿衣，挂好气瓶','擦干身体，进入生活舱。',5,{},flag('wet',false));
   else {o('dress',s.suit?'脱下干式服':'套上干式服','隔热 +3°C，消耗 5 分钟。',5,{},flag('suit',!s.suit));
     once('bottle','压气机充装一瓶','应急供氧 40 人·分，上限 4 瓶。',70,{batt:1.2},()=>s.air++,!a.oxygen||s.air>=4?'需要正常供气且少于四瓶':'')}
   break;
 case 'pool':
   set('月池作业','站点深度 20 m，每趟 40 分钟。出舱会让洞口失守，40 m 作业还有氮醉风险。');
   if(s.wet)o('dry','先把湿衣挂好','从衣架取下备用干衣。',5,{},flag('wet',false));
   o('swim','沿梯下潜，自由游泳','在外景游向发光作业点。按 E 作业或返回。',0,{},()=>{},s.seal?'先开闸':'','sea');
   once('scrap','搜寻海床箱','捞回 2 个零件。独居时无人守门。',31,{},()=>{s.spare+=2;alert(10);if(random(s)<.23)s.tube++},'','sea');
   once('deep','下到 40 m 残骸','柴油 +9 L、零件 +1。氮醉可能导致受伤。',38,{},()=>{s.fuel+=9;s.spare++;alert(16);if(random(s)<.33){s.hp-=9;s.wound+=12}if(random(s)<.25)s.ice++},s.day<59?'第 59 天风暴后开放':'','sea');
   once('fish','白光诱鱼，鱼叉捕捞','鲜鱼 +4，走尸威胁 +30。',25,{batt:.3},()=>{s.fish+=4;alert(30)},ice?'海面已经冰封':'','sea');
   if(!s.backup)o('loop','铺备用软管环','主软管破裂仍可通气，浮标仍是单点。',36,{tube:1,spare:1},flag('backup'),'','sea');
   if(!s.wind)o('wind','在浮标上装风机','阵风时约供 200–500 W。轴承需要维护。',39,{spare:3},flag('wind'),!s.rig&&s.day<59?'先取得风机图或找到渡轮残骸':'','sea');
   if(!s.trap)o('trap','放置章鱼陷阱','每四天收获一份。可拆回零件。',24,{spare:2},flag('trap'),'','sea');
   else o('take','拆掉章鱼陷阱','收回两个零件。',20,{},()=>{s.spare+=2;s.trap=false},'','sea');
   if(!s.cage)o('cage','围养殖网','冰封前，每三天收获两份鱼。',26,{spare:2},flag('cage'),'','sea');
   if(s.shark>0)once('feed','敲三下，喂杰弗瑞','训练警卫，精神 +6。',10,{fish:1},()=>{s.shark=Math.max(2,s.shark);morale(6);alert(-18)});
   break;
 case 'gate':
   set('A 门 · 入口防线','浮力使尸群留在海面。破损后它们沉底，低温、海流、机器声和白光会改变聚集数量。');
   o('seal',s.seal?'打开月池':'封闭月池','封闭时无法出舱，损坏的栅栏挡不住走尸。',5,{},flag('seal',!s.seal),!w.gate&&'先维修栅栏');
   if(!s.fence)o('wall','布置阻挡网和尸墙','威胁目标 −10，抵挡武装人员。',55,{spare:1},flag('fence'));
   once('spear','用鱼叉清理爬梯','走尸威胁 −32，防线压力 −50。',30,{},()=>{alert(-32);s.breach=clamp(s.breach-50);s.energy=clamp(s.energy-9)});
   if(s.rifle)o('gun','开枪阻拦','清除眼前威胁，枪声暴露位置。',4,{rounds:3},()=>{alert(-28);signal(16);s.breach=0});
   o('dark','熄灯静默','关闭照明、电台和制水，保留供气。',2,{},()=>{night();s.sw.ro=false;alert(-12)});break;
 case 'food':
   set('储物架','配餐在次日清晨结算。每罐 1250 kcal。冰封后每人基础需求 3300 kcal，劳动另计。');
   o('ration','每人每天 '+s.ration+' 份　›　'+(s.ration%3+1)+' 份','切换节食、标准或冬季配给。',0,{},flag('ration',s.ration%3+1));
   o('reserve',s.reserveFish?'改为先吃鱼':'把鱼留给杰弗瑞',s.reserveFish?'正在先开罐头，鱼只用于补足缺口。':'正在优先消耗鲜鱼。',0,{},flag('reserveFish',!s.reserveFish));
   o('vit','分食果蔬和豆芽','全员维 C 缺乏天数归零。',10,{vit:1},flag('c',0));
   o('raw','补充鲜鱼配餐','维 C 缺乏 −12 天，维 D −35 天。',12,{fish:n},()=>{s.c=clamp(s.c-12);s.d=Math.max(0,s.d-35)});
   o('extra','加餐','降低热量赤字，体力 +10。',18,{cans:n},()=>{s.hungry=Math.max(0,s.hungry-.7);s.energy=clamp(s.energy+10)});
   if(s.mold)o('blind','试开一批无标罐头','隔离中 '+s.mold+' 罐。可能找回 20 罐，也可能感染。',22,{},()=>{const k=Math.min(20,s.mold);s.mold-=k;if(random(s)<.25){s.ill+=6;s.hp-=4;say(s,'这一批已经变质了。')}else{s.cans+=k;say(s,'里面是油浸沙丁鱼。罐头 +'+k);s.d=Math.max(0,s.d-12)}});
   break;
 case 'desk':
   set('餐桌与花园','种子能救急，也能在气穹中长成一片花园。照看它们能让你忘记头顶的海水。');
   o('seed','浸种发豆芽','3 天后得到 3 份果蔬。',30,{seeds:1,water:2},flag('sprout',3),s.sprout?'还需 '+s.sprout+' 天':'');
   o('plant',s.farm?'给海底花园补种':'建造海底花园','14 天供应维 C，每人每日额外 1 L 水。',34,s.farm?{seeds:1}:{seeds:1,spare:2},()=>{s.farm=true;s.plants=14},s.day<60?'寻找气穹材料 · 第 60 天':'','sea');
   once('waterpot','浇窗边的罗勒','精神 +5。',10,{water:1},()=>morale(5));
   once('seedbag','从储物箱筛种','牺牲 4 罐食物，获得一袋种子。',45,{cans:4},()=>s.seeds++);
   if(!s.pet)o('jimmy','给鱼起名叫吉米','把它留在桌上，减轻独居压力。',15,{fish:1,water:2},()=>{s.pet=true;morale(6)});break;
 case 'air':
   set('空气站','3 atm　·　每人排放约 1 kg CO₂ / 日。柴油吹洗消耗 3 L / 日。电动压气机 300 W，另需每人一座 80 W 的塔。');
   o('tower','建第 '+(s.towers+1)+' 座淋雨塔','建成后切换电动供气。每座循环 10 m³ / 日。',135,{spare:2},()=>{s.towers++;s.eco=true;s.sw.pump=true;w.tower=Math.max(w.tower,65)},s.towers>=3?'已满':!s.blueprint&&s.day<21?'等待改造图 · 第 21 天':'');
   if(s.towers)o('mode',s.eco?'切回柴油吹洗':'改用电动与淋雨塔',s.eco?'每昼夜 3 L，保住电池。':'节约柴油，缺电会停泵。',10,{},()=>{s.eco=!s.eco;s.sw.pump=true});
   o('pump',s.sw.pump?'停止压气机':'启动压气机','停泵会失去供氧与 CO₂ 清除。',0,{},()=>s.sw.pump=!s.sw.pump);
   o('lime','接入应急吸收罐','仅清除 CO₂，储备 24 人·时。',0,{lime:1},()=>s.chem+=1440);
   o('air','接入应急瓶','增加 40 人·分的供氧，不能洗脱 CO₂。',0,{air:1},bottle);
   o('wax','启用密封氧烛','应急供氧 +40 人·分。',0,{wax:1},bottle);break;
 case 'water':
   set('反渗透制水机','水箱上限 180 L。满水自动停机，按需补水。冷凝水不能直接喝。');
   o('ro',s.sw.ro?'关闭制水':'打开制水','耗电 150 W，日产 '+(s.up?60:24)+' L。',0,{},()=>s.sw.ro=!s.sw.ro);
   o('rinse','冲洗滤膜','恢复 30% 过滤能力。',28,{water:3},()=>w.filter=clamp(w.filter+30),!w.filter?'膜已破裂，需更换':'');
   o('mem','更换备用膜','恢复全部过滤能力。',40,{mem:1},()=>w.filter=100);
   o('boil','用密闭炉处理冷凝水','消耗 0.2 L 柴油。高压舱内禁止明火。',30,{fuel:.2},()=>{s.water=Math.min(180,s.water+s.wetWater);s.wetWater=0},s.wetWater<1?'冷凝水不足 1 L':'');break;
 case 'power':
   set('配电墙','48 V 电池组，安全可用 10 kWh。依序供电，欠电时低优先级先停。电暖器已物理断开。');
   for(let [k,l,p] of [['pump','空气循环',s.eco?300+s.towers*80:'柴油'],['ro','制水泵',150],['radio','电台与导航',20],['lamp','舱灯',s.red?12:50]]){
     o(k,l,(typeof p==='number'?p+' W':'柴油直驱 1.2 kW')+(s.sw[k]?'　·　已合闸':'　·　已断开'),0,{},()=>s.sw[k]=!s.sw[k])}
   o('red',s.red?'切换白光':'切换红光','红光不易引来尸群。',0,{},()=>{s.red=!s.red;s.sw.lamp=true});
   o('pedal','踩踏板发电 1 小时','增加 70 W，无法单独维持制水或供氧。',60,{},()=>{s.pedal=60;s.energy=clamp(s.energy-12)},s.energy<12&&'体力不足','idle');
   if(s.snow)o('snow','拉帆布除雪','恢复少量太阳能。',15,{},flag('snow',0));break;
 case 'radio':
   set('短波电台',a.radio?s.radio:'没有信号。检查电池、开关、浮标和主电缆。');
   o('radio',s.sw.radio?'关闭电台':'打开电台','通信与导航 20 W。',0,{},()=>s.sw.radio=!s.sw.radio);
   once('listen','监听人声','精神 +4，记录今天的海况。',30,{},()=>{morale(4);say(s,'浮标海况　'+weather(s)+'。')},!a.radio&&'未连接');
   if(s.day>=46&&s.day<121&&!s.trade)o('pact','约定每周交水','每隔 7 天 100 L 淡水。暴露 +10。',12,{},()=>{s.trade=true;signal(10)},!a.radio&&'未连接');
   if(s.day>=46)once('buy','交换燃料和医疗包','柴油 +8 L，抗生素 +1。暴露 +10。',36,{water:55,cans:6},()=>{s.fuel+=8;s.med++;signal(10)},!a.radio||s.trust<=-5?'通信中断':'');
   break;
 case 'med':
   set('急救箱',s.doc?'医生在站，治疗效果提高。':'高湿、外伤与寒冷会加重感染。失压后的复压只能在后舱进行。');
   o('medicine','治疗感染，包扎伤口','恢复 '+(s.doc?38:22)+' 点健康。',30,{med:1},meds);
   once('bandage','清理伤口','伤势 −12。',30,{water:2},()=>{s.wound=clamp(s.wound-12);s.hp=clamp(s.hp+4)});
   o('sleep','卧床休息 4 小时','恢复体力，降低睡眠债。',240,{},()=>{},'','sleep');break;
 case 'heat':
   set('热交换炉','冰期无热源时，舱温会逐渐趋近 2°C。柴油炉使用独立密封排烟管。');
   o('heat',s.sw.heat?'关闭柴油炉':'开启柴油炉','耗油 0.9 L / 日，目标温度 +14°C。',2,{},()=>s.sw.heat=!s.sw.heat);
   if(!s.foam)o('foam','铺保温层','目标温度 +5°C。',120,{ice:1},flag('foam'));
   o('drySuit',s.suit?'脱下干式服':'穿上干式服睡觉','体感 +3°C。',10,{},()=>s.suit=!s.suit);
   break;
 case 'bed':
   set('铺位与值守','每天 06:00 结算配给。按日程推进会在 22:00 后休息。独居无法轮岗，多人共用床铺。');
   o('nap','小睡 2 小时','恢复体力。',120,{},()=>{},'','sleep');
   o('sleep','睡 8 小时','睡眠期间照常耗用资源。',480,{},()=>{},'','sleep');
   if(n>1)o('watch',s.watch?'取消轮班':'排轮班表','夜间有人守入口，减轻睡眠压力。',15,{},flag('watch',!s.watch));
   o('bunk',s.bunk?'腾出后舱':'在后舱铺床','改善睡眠，期间不能复压或减压。',20,{},flag('bunk',!s.bunk),s.busy?'后舱使用中':'');break;
 case 'aft':
   set('B 门 · 后舱','卧室、复压治疗与上浮通道共用。当前累计驻留 '+(s.day-1)+' 天，计划上浮需 '+(isFinite(deco(s))?deco(s)+' 小时。':'吊笼分段撤离。'));
   if(s.crack&&!s.repair)o('stop','两端钻孔止裂','改用红光，减缓裂纹增长。',60,{},()=>{s.repair=1;s.red=true;s.sw.lamp=true});
   if(s.crack&&s.repair)o('patch','焊补，重新密封','恢复后舱与耐压壳。',90,{spare:1},()=>{s.crack=s.repair=0;w.aft=100;remedy('hull')});
   if(s.bunk)o('empty','撤走床铺','重新开放压力舱。',15,{},flag('bunk',false));
   const locked=s.busy||s.bunk||s.crack?'后舱被占用或漏气':'';
   if(s.dcs)o('treat','复压治疗 6 小时','保持供气，复压完成后减压病解除。',360,{},()=>{s.room='复压';s.busy=360},locked,'idle');
   if(s.day<200){
     const trip=ox=>()=>{s.busy=Math.round(deco(s)*60*(ox?2/3:1))+45;s.room='减压';signal(20);s.hp-=8};
     for(const ox of [false,true])if(!ox||deco(s)>=36)o(ox?'fast':'surface',ox?'吸氧缩短行程':'计划上浮取油','带回 15 L，暴露 +20，受伤 8。',Math.round(deco(s)*60*(ox?2/3:1))+45,ox?{air:2}:{},trip(ox),locked,'idle');
     o('risk','冒险直接上浮','减压不足可能瘫痪或死亡。',25,{},()=>{if(deco(s))ascent(s);s.fuel+=8;signal(25)},locked);
   }
   break;
 case 'care':
   set('检修记录','蓝色工具箱里有备件。黄条表示磨损，红条表示紧急。检修优先处理最差的设备。');
   once('round','巡检全站','补强 35% 以下的可维护部件，最多四处。',155,{spare:1},()=>{for(const k of worn().slice(0,4))remedy(k)},!worn().length&&'没有低于 35% 的可维护部件');
   function worn(){return Object.keys(w).filter(k=>w[k]>0&&w[k]<35&&k!=='zinc'&&!(s.crack&&k==='aft')).sort((i,j)=>w[i]-w[j])}
   for(const k of Object.keys(w).sort((i,j)=>w[i]-w[j])){
     if(k==='wind'&&!s.wind||k==='tower'&&!s.towers)continue;
     let ext=['buoy','hose','cable','solar','wind','hull','zinc'].includes(k);
     o('fix'+k,(w[k]?'维护':'重建')+parts[k],fmt(w[k],0)+'%　'+(ext?'舱外':'舱内')+'作业',ext?26:40,k==='zinc'?{zincs:1}:!w[k]?k==='filter'?{mem:1}:{spare:2}:{},()=>{if(!w[k]||k==='zinc')w[k]=100;else remedy(k)},s.crack&&k==='aft'?'先去后舱止裂':w[k]>=99?'状态良好':'',ext?'sea':'work')
   }
   o('zinc','拆解零件获得锌块','锌块 +1。',45,{spare:2},()=>s.zincs++);break;
 case 'log':
   set('驻站日志','游戏数值用于虚构生存挑战。请勿将供气、医疗和减压设定用于实际潜水。');
   once('morning','晨检压力表，听舱底','精神 +3，查看最先需要处理的设备。',15,{},()=>{morale(3);say(s,inspect(s)[0]?.[1]||'仪表读数稳定，梯下没有动静。')});
   break;
 }
 return {title,desc,art,opts}
}
function take(s,where,id){
 if(s.end||s.event&&where!=='story'||s.wet&&!s.event&&!['pool','gear','log'].includes(where))return false;
 const r=menu(s,where).opts.find(o=>o.id===id);
 if(!r||r.why)return false;
 const old=s.event,stage=s.stage;
 const lift=old==='rescue'&&(id==='records'||id==='gift');
 pay(s,r.cost);log(s,r.label+(r.t?'　'+duration(r.t):''));
 if(!lift)r.apply();
 if(old){
   if(s.clock)s.clock=Math.max(0,s.clock-r.t);
   if(s.sub&&(old!=='surgery'||stage>=2))s.sub=Math.max(0,s.sub-r.t);
   if(old==='surgery'&&stage>=2&&!s.sub&&r.keep){s.shark=0;s.mind=clamp(s.mind-12);r.keep=false}
   if(!r.keep){s.history.push([s.day,old,id]);next(s)}
 }
 if(r.mode==='sea'&&r.t){s.diveTime=(s.diveTime||0)+r.t;log(s,'本次作业余气 '+(40-r.t)+' 分钟。')}
 S.fail(s);
 if(r.t&&!s.end)advance(s,r.t,r.mode);
 if(lift&&!s.end)r.apply();
 if(s.m<0||!isFinite(s.m))throw Error('clock');
 return r
}
Object.assign(S,{menu,take})
})(typeof module!=='undefined'?require('./survival.js'):Station);
