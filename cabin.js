'use strict';
const Cabin=(()=>{
 const S=Station,Art=CabinArt,{fmt,clamp,systems,crew,inspect,time,log,duration}=S;
 const saveKey='emberfall.lab04.24',checkpoint=saveKey+'.dawn';
 let panelArt='',s,root,hot,dialog='',aimX=null,to='',x=292,cam=-54,walk=0,dir=1,zoom=1,off=100,wide=0,climb=0,clock=0,lit=true,move=false;
 let selected='',note='',until=0,confirmation='',saved=true,dive=null,place='',synced=0;
 const icons={
   drop:'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z M8 15q0 3 3 3',
   cans:'M5 5c0-4 14-4 14 0s-14 4-14 0v14c0 4 14 4 14 0V5 M5 10q7 3 14 0M5 16q7 3 14 0',
   heart:'M12 21 3 12Q-1 4 7 3Q10 3 12 7Q14 3 17 3Q25 4 21 12Z',
   air:'M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M5 16h8a3 3 0 1 1-3 3',
   fuel:'M5 7h13l2 3v11H4V8ZM6 7V3h7v4M8 11l8 7m0-7-8 7M17 4l3-1 2 3-3 2',
   bolt:'M14 2 4 14h7l-1 8 10-12h-8Z',
   heat:'M10 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M13 17V9M6 6H4M6 10H4',
   arrow:'M4 12h15M13 5l7 7-7 7', tool:'M9 7a6 6 0 0 1 8-5l-4 4 1 4 4 1 4-4a6 6 0 0 1-8 8l-7 7-5-5 7-7Z',
   book:'M5 3h14v18H5c-3 0-3-4 0-4h14M3 19V5q0-2 2-2M8 8h7M8 12h5',
   pool:'M3 17q3-3 6 0t6 0t6 0M3 21q3-3 6 0t6 0t6 0M6 14V5a2 2 0 0 1 4 0M15 14V5a2 2 0 0 1 4 0M6 8h9M6 12h9',
   bed:'M3 5v15M21 20v-8H3M3 17h18M8 12V8h9q4 0 4 4M4 9h2',
   clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
   list:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
   exit:'M6 6l12 12M6 18 18 6',warning:'M12 2 1 21h22ZM12 9v5m0 3v.5',
   mark:'M12 22Q3 12 5 7a7 7 0 0 1 14 0q2 5-7 15M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
 };
 const ic=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
 const btn=(id,html,cls='btn')=>'<button type="button" class="'+cls+'" data-go="'+id+'">'+html+'</button>';
 const bar=(percent,bad=false)=>'<span class="gauge"><i style="width:'+clamp(percent)+'%;'+(bad?'background:#b24a30':'')+'"></i></span>';
 function notify(t,sec=3){note=t;until=performance.now()+sec*1000}
 function read(k=saveKey){try{let v=JSON.parse(localStorage.getItem(k));return v?.v===24&&v.wear?v:null}catch{return null}}
 function save(first=false){
   if(!s)return;
   try{const v=JSON.stringify(s);localStorage.setItem(saveKey,v);if(first||synced!==s.day&&!s.end&&!s.event){localStorage.setItem(checkpoint,v);synced=s.day}}
   catch{saved=false}
 }
 function init(){
  if(root)return;
  root=document.createElement('section');root.id='station';document.body.append(root);
  root.innerHTML='<div id="targets"></div><div class="rail top"></div><button class="notice" aria-live="polite"></button><div class="rail base"></div><div id="dialog"></div>';
  hot=root.querySelector('#targets');
  hot.innerHTML=Art.zones.map(([k,l])=>'<button class="spot" aria-label="'+l+'" data-go="@'+k+'"><span class="tag">'+l+'</span></button>').join('');
  root.addEventListener('click',e=>{
    if(e.target.classList.contains('shade')){close();return}
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const k=b.dataset.go;
    if(!k)return;
    if(climb&&!dialog)return;
    if(k[0]==='@')go(k.slice(1));
    else if(k[0]==='!')act(k.slice(1));
    else if(k[0]==='#')walkTo(+k.slice(1));
    else if(k==='leave')close();
    else if(k==='undo'){confirmation='';popup(dialog)}
    else if(k==='tags'){lit=!lit;hud()}
    else if(k==='again')popup('restart');
    else if(k==='new'){s=S.create(100,0,false);x=293;cam=-54;save(true);refresh()}
    else if(k==='load'||k==='retry'){let v=read(k==='retry'?checkpoint:saveKey);if(v){s=v;synced=s.day;climb=0;aimX=null;x=s.wet?292:855;cam=x-470;refresh()}}
    else if(k==='fresh'){climb=0;x=291;aimX=null;save(true);refresh()}
    else if(k==='tick'||k==='day'||k==='week')skip(k);
    else if(k==='ok')act(confirmation,true);
    else popup(k)
  });
  cv.addEventListener('pointerdown',e=>{
    if(G.state!=='inside'||dialog||climb||e.button!==0)return;
    const a=e.clientX/SC/zoom+cam,b=e.clientY/SC/zoom-off,k=Art.hit(a,b);
    if(k)go(k);else walkTo(a)
  });
  addEventListener('keydown',e=>{
    if(G.state!=='inside'||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='Escape'){e.preventDefault();close();return}
    if(e.repeat||climb)return;
    if(dialog){
      if(e.code==='KeyE'&&s.wet&&['gear','pool'].includes(dialog)){act('dry');e.preventDefault()}
      return
    }
    const z={KeyE:'near',Tab:'nav',KeyJ:'log',KeyM:'care',KeyQ:'tags',Digit1:'#246',Digit2:'#836',Digit3:'#1517',KeyN:'plan'}[e.code];
    if(z){e.preventDefault();if(z==='near')go(nearest());else if(z==='tags'){lit=!lit;hud()}else if(z[0]==='#')walkTo(+z.slice(1));else popup(z)}
  });
 }
 function enter(direct=false,loaded=false){
   init();
   if(!s){
     const old=read();
     s=direct&&old?old:S.create(Math.max(1,G.hp/G.hpMax*100),gun.owned?gun.rounds+gun.spare*30:0,gun.owned);
     if(!direct&&old&&!old.end)place='resume';
     else if(!old||!direct)save(true);
   }
   if(dive){
     if(dive.task){let id=dive.task;let k=id.startsWith('fix')?'care':'pool';const r=S.take(s,k,id);notify(r?'作业完成 · '+r.label:'作业中断，返回月池')}
     if(!s.end&&!s.event&&dive.elapsed)S.advance(s,Math.ceil(dive.elapsed),'sea');
     s.wet=true;dive=null
   }
   G.state='inside';document.querySelector('#hud').hidden=true;root.hidden=false;cv.classList.remove('aiming');
   x=direct&&!s.wet?855:direct?293:190;climb=direct?0:1;cam=direct&&!s.wet?180:-54;dir=1;aimX=null;to='';move=false;clock=0;selected='';
   key.l=key.r=key.jump=key.fire=pointer.held=false;
   if(place){popup(place);place='';hud()}else refresh()
 }
 function refresh(keep=''){
   if(!s)return;
   save();hud();syncHero();
   if(s.end)popup('end');else if(s.event)popup('story');else if(keep)popup(keep);else dismiss()
 }
 function syncHero(){G.hp=Math.max(0,Math.ceil(s.hp*G.hpMax/100));gun.owned=s.rifle;gun.spare=Math.max(0,Math.ceil(s.rounds/30)-1);gun.rounds=s.rounds-gun.spare*30}
 function hud(){
   let a=systems(s),n=a.n;
   let values=[['med','heart','健康',Math.ceil(s.hp),'','#ff8e74',s.hp<40],['air','air','CO₂',s.co2.toFixed(2),'%','#84d7cd',s.co2>=.5||!a.oxygen],['power','bolt','电池',s.batt.toFixed(1),'kWh','#ffcf69',s.batt<2],['water','drop','淡水',fmt(s.water),'L','#81c9f3',s.water<6*n],['food','cans','罐头',s.cans,'','#eead74',s.cans<12*n],['heat','fuel','柴油',fmt(s.fuel),'L','#d5c791',s.fuel<6],['heat','heat','舱温',fmt(s.temp,0),'°C','#efb495',s.temp<9]];
   root.querySelector('.top').innerHTML=btn('log','<span><small>LAB 04</small><b>第 '+s.day+' 天</b></span><span><small>'+S.weather(s)+' · '+n+'人</small><b>'+time(s.m)+'</b></span>','panel date')+
    '<div class="panel meters">'+values.map(([k,i,l,v,u,col,bad])=>btn('@'+k,'<span style="--col:'+col+'">'+ic(i)+'</span><span><small>'+l+'</small><b style="'+(bad?'color:#ff9070':'')+'">'+v+'<i>'+u+'</i></b></span>','meter')).join('')+'</div>';
   root.querySelector('.base').innerHTML='<div class="panel rooms">'+btn('#233',ic('pool')+'月池','')+btn('#849',ic('bolt')+'主舱','')+btn('#1530',ic('bed')+'后舱','')+'</div>'+
    '<div class="hint">A / D 移动　 E 互动　 Tab 设备</div><div class="group">'+btn('nav',ic('list')+'设备')+btn('care',ic('tool')+'检修')+btn('log',ic('book')+'日志')+btn('plan',ic('clock')+'时间')+btn('day',s.wet?'更衣入舱 '+ic('arrow'):'下一天 '+ic('arrow'),'btn primary')+'</div>';
   updateNote()
 }
 let lastNotice='';
 function updateNote(){
   const b=root.querySelector('.notice'),risk=inspect(s)[0],n=performance.now()<until?note:'',key=n?'log':risk?'@'+risk[0]:'log';
   const txt=n||risk?.[1]||(s.day===1&&s.m<12?'点击实物走近操作，按 Tab 查看全舱':'');
   if(lastNotice!==txt+key||!b.innerHTML&&txt){lastNotice=txt+key;b.innerHTML=txt?(n?ic('book'):risk&&!s.wet?ic('warning'):ic('mark'))+txt:'';b.dataset.go=key;b.classList.toggle('bad',!!risk&&!s.wet&&!n)}
 }
 function nearest(){
   if(s.wet)return 'gear';
   if(selected&&Math.abs(x-Art.center(selected))<164)return selected;
   if(x>=625&&x<774)return x<699?'desk':'air';
   if(x>=1117&&x<1267)return x<1192?'radio':'med';
   return Art.zones.slice().sort((a,b)=>Math.abs(x-Art.center(a[0]))-Math.abs(x-Art.center(b[0])))[0][0]
 }
 function walkTo(a,k=''){
   if(s.event||s.end||climb)return;
   if(s.wet&&a>345){popup('gear');return}
   if(s.eng&&Math.abs(a-728)<70)a=a<726?644:811;
   if(s.doc&&Math.abs(a-1276)<62)a=a<1276?1198:1350;
   dismiss();selected='';aimX=clamp(a,50,1750);to=k
 }
 function go(k){
   if(climb||s.event||s.end)return;
   if(k==='care'||k==='log'){popup(k);return}
   const a=Art.center(k);if(s.wet&&k!=='pool')k='gear';
   if(k==='gear'&&s.wet){popup(k);return}
   walkTo(k==='gear'?78:k==='pool'?282:k==='desk'?639:k==='air'?813:k==='radio'?1127:k==='med'?1190:a+(a>1500?-50:75),k)
 }
 function skip(id){
   if(s.event||s.end||climb)return;
   if(s.wet){go('gear');return}
   let before=s.day,old={food:s.cans+s.fish,water:s.water,fuel:s.fuel,batt:s.batt};
   if(id==='tick')S.advance(s,60,'idle',true);else S.routine(s,id==='week'?7:1);
   const risk=inspect(s)[0];
   if(before!==s.day){
     const change=(v,u)=>(v<0?'−':'+')+fmt(Math.abs(v))+u;
     s.report=(s.day-before)+' 天　口粮 '+change(s.cans+s.fish-old.food,' 份')+'　水 '+change(s.water-old.water,' L')+'　油 '+change(s.fuel-old.fuel,' L')+'　电量 '+change(s.batt-old.batt,' kWh');
     log(s,s.report)
   }
   if(risk||s.event){until=0;note=''}else notify(before!==s.day?'第 '+s.day+' 天 · 已结算配给和休息':'现在是 '+time(s.m),2.6);refresh()
 }
 function dismiss(){dialog='';confirmation='';root.querySelector('#dialog').innerHTML='';hot.inert=false}
 function close(){if(confirmation){confirmation='';popup(dialog);return}if(dialog==='resume'||s.end||s.event)return;dismiss()}
 function act(id,yes=false){
   const where=dialog;if(!where)return;
   if(!yes&&['risk','force','stay','hunt','alone','kitchen','engine','yield','ring','release'].includes(id)){
     confirmation=id;popup(where);return
   }
   confirmation='';
   let old=dialog,scroll=root.querySelector('.scroll')?.scrollTop;
   let r=S.take(s,where,id);if(!r)return;
   aimX=null;to='';
   if(id==='dry'&&!s.event){x=Math.min(x,315);aimX=603;dir=1;notify('衣物已挂好 · 先检查物资架和配电墙',4)}
   else notify(r.label+(r.t?'　'+duration(r.t):''),2);
   if(id==='swim'){
     dismiss();syncHero();save();root.hidden=true;document.querySelector('#hud').hidden=false;
     dive={elapsed:0,task:''};G.state='sea';ocean.depart();return
   }
   if(r.mode==='sea'&&r.t){climb=1;x=190;aimX=null;cam=-52;selected='';}
   refresh(id==='dry'||where==='story'||climb?'':where);
   if(dialog&&dialog===old&&where!=='story')root.querySelector('.scroll').scrollTop=scroll||0;
 }
 function metrics(where){
   const a=systems(s),n=a.n,w=s.wear,p=v=>fmt(v,0)+'%',days=d=>fmt(d)+' 天',val=(v,u)=>fmt(v)+' '+u;
   const available=a.oxygen?'运转中':'已中断';
   const book={
    air:[['供气',available],['氧储备',p(s.o2),s.o2],['CO₂',s.co2.toFixed(2)+'%',s.co2*25,s.co2>=.5],['洗脱',a.scrub+' / '+n+' 人'],['吸收罐',s.lime+' 罐'],['已接入',val(s.chem/60,'人·时')],['气瓶 / 氧烛',s.air+' / '+s.wax],['应急气',s.oxygen+' 人·分'],['软管',p(w.hose),w.hose],['备用管',s.backup?'已铺设':'无'],['零件',s.spare],['塔数',s.towers],['增压泵',p(w.tower),w.tower],['油箱',fmt(s.fuel)+' L']],
    water:[['水箱',val(s.water,'L'),s.water/1.8],['日产',val(a.rate,'L')],['日需求',3*n+(s.plants?n:0)+' L'],['滤膜',p(w.filter),w.filter],['冷凝水',val(s.wetWater,'L')],['备用膜',s.mem+' 根'],['缺水',fmt(s.dry)+' / 72 h',s.dry*100/72,true]],
    food:[['罐头',s.cans+' 罐'],['当前可供',days((s.cans+s.fish)/(s.ration*n))],['鲜鱼',s.fish+' 份'],['果蔬',s.vit+' 份'],['缺 C',days(s.c),s.c*100/90,true],['缺 D',days(s.d),s.d,true],['热量赤字',fmt(s.hungry*2500,0)+' kcal',s.hungry*100/14,true],['配给',s.ration*1250+' kcal']],
    power:[['电量',val(s.batt,'kWh'),s.batt*10],['实时净功率',(a.net>0?'+':'')+a.net+' W'],['发电',a.input+' W'],['负载',a.draw+' W'],['光伏',a.solar+' W'],['风机',a.wind+' W'],['压气机',!a.oxygen?'已停':s.eco?'电动':'柴油'],['当前续航',a.net<0?fmt(s.batt*1000/-a.net)+' h':'充电中']],
    gear:[['应急瓶',s.air],['站内压力','3 atm'],['装备',s.wet?'湿衣':'干燥'],['体力',p(s.energy),s.energy]],
    gate:[['走尸聚集',p(s.threat),s.threat,true],['防线余量',p(100-s.breach),100-s.breach],['栅栏',p(w.gate),w.gate],['步枪弹药',s.rounds],['声光强度',a.noise],['暴露',p(s.expose),s.expose,true]],
    pool:[['体力',p(s.energy),s.energy],['零件',s.spare],['软管',s.tube],['鲜鱼',s.fish],['月池',s.seal?'封闭':'开放'],['位置暴露',p(s.expose)]],
    desk:[['种子',s.seeds],['花园',s.plants+' 天'],['精神',p(s.mind),s.mind],['淡水',val(s.water,'L')]],
    heat:[['油量',val(s.fuel,'L')],['日耗',val(a.use,'L')],['可供',a.use?days(s.fuel/a.use):'未耗油'],['舱温',val(s.temp,'°C')],['失温',fmt(s.cold)+' / 38',s.cold*100/38,true],['保温板',s.ice]],
    med:[['健康',p(s.hp),s.hp],['创伤',p(s.wound),s.wound,true],['感染',p(s.ill),s.ill,true],['抗生素',s.med],['减压病',s.dcs?'发作中':'无'],['活动',s.limp?'永久受损':'正常']],
    radio:[['电台',a.radio?'在线':'离线'],['暴露',p(s.expose),s.expose,true],['平台',s.trade?'交易中':'无协议'],['淡水',val(s.water,'L')]],
    aft:[['后舱',s.room||(s.bunk?'床铺':s.crack?'开裂':'空闲')],['密封',p(w.aft),w.aft],['耐压壳',p(w.hull),w.hull],['占用',duration(s.busy)]],
    bed:[['体力',p(s.energy),s.energy],['精神',p(s.mind),s.mind],['已休息',val(s.rest,'h')],['轮班',s.watch?'是':'否']],
    care:[['备用零件',s.spare],['应急锌块',s.zincs],...Object.entries(w).filter(([k])=>!(k==='wind'&&!s.wind||k==='tower'&&!s.towers)).map(([k,v])=>[S.parts[k],p(v),v,v<25])],
    log:[['生命',p(s.hp),s.hp],['精神',p(s.mind),s.mind],['体力',p(s.energy),s.energy],['暴露',p(s.expose),s.expose,true],['在站',n+' 人'],['状态',s.limp?'行动受限':s.wet?'湿衣':'干燥']],
    plan:[['供气',available],['电量',val(s.batt,'kWh')],['天亮用餐',s.ration*n+' 份'],['每日用水',3*n+(s.plants?n:0)+' L'],['柴油',a.use?days(s.fuel/a.use):'未耗油'],['空气',s.co2.toFixed(2)+'% CO₂']]
   };
   if(!book[where])return '';
   return '<div class="data">'+book[where].map(([k,v,g,b])=>'<div>'+k+'<b '+(b&&g>65?'class="hot"':'')+'>'+v+'</b>'+(g===undefined?'':bar(g,b))+'</div>').join('')+'</div>'
 }
 function popup(k){
   if(s.wet&&['care','plan'].includes(k))k='gear';
   dialog=k;aimX=null;to='';hot.inert=true;
   let {title,desc,opts,art}=S.menu(s,k),body=metrics(k),footer='',locked=['story','end','resume'].includes(k),clocks='';
   const choice=(id,l,d='')=>btn(id,'<strong>'+l+'</strong>'+(d?'<small>'+d+'</small>':''),'choice');
   panelArt=art;
   if(k==='nav'){
     title='舱内设备';desc='点击目标自动走近。按 Q 隐藏或显示设备名。';
     body='<div class="spread">'+Art.zones.map(([id,l])=>choice('@'+id,l)).join('')+choice('care','检修记录')+'</div>'+choice('tags',lit?'隐藏设备名':'显示设备名');
   }
   if(k==='plan'){
     title='安排时间';desc='只有执行动作才消耗时间。按日推进包含夜间休息，遇到事件或危险会自动停下。';
     body+=choice('tick','观察一小时','白昼从 06:00 开始，夜班从 22:00 开始。')+choice('day','执行日程到明早','结算食物、饮水、体温、设备与睡眠。')+choice('week','沿用日程，最多七天','遇到报警或抉择，立即交还操作。');
   }
   if((k==='log'||k==='plan')&&s.report)body='<div class="record">上次结算　'+s.report+'</div>'+body;
   if(k==='guide'){
     title='驻站手册';desc='LAB 04　/　政府深水生存技术验证站';
     const chapters=[
       ['第一天','挂好湿衣。在储物架查口粮，用空气站确认通风，最后到配电墙看净功率。点上方的数字也能走到对应设备。'],
       ['补给','罐头 700 份，单人每天两份。鱼和果蔬能补充不同的营养。餐桌可泡豆芽，物资架可给杰弗瑞留鱼。水箱只装得下 180 L。'],
       ['先保呼吸','柴油机每昼夜消耗 3 L。改电后，每人都需要一座淋雨塔。CO₂ 达 0.5% 会头痛，1% 时操作变慢，2% 时恐慌，4% 持续半小时致命。备用气瓶不能清除 CO₂。'],
       ['抵挡冰期','昼夜发电不同。电力不足可关掉低优先级负载，或改用柴油。冰封后检查风机，靠密闭柴油炉、保温层与干式服过冬。'],
       ['舱外作业','月池可直接派出一趟限时作业，也能自由游泳靠近作业点。R 导航返舱。搜救、渡轮深潜、攻防和手术通过图文抉择结算。'],
       ['一张床','工程师能缩短维修时间，医生能提高治疗效果。后舱铺床后，复压治疗与上浮通道会被占用。'],
       ['时间与存档','按 N 查看日程。晨检时听舱底，入夜前控制声光。风险持续时，下一天会缩短为短时观察。游戏自动保存在此浏览器。']
     ];
     body=chapters.map(([a,b])=>'<div class="record"><b>'+a+'</b><br>'+b+'</div>').join('')+choice('log','返回日志')
   }
   if(k==='log'||k==='plan'){
     let v=inspect(s);if(v.length)body+=v.map(([a,m])=>choice('@'+a,ic('warning')+'　'+m)).join('');
   }
   if(k==='end'){
     title=s.end.title;desc=s.end.desc;
     body=metrics('log')+'<p class="note">驻守 '+s.day+' 天　·　做出 '+s.history.length+' 次抉择</p>'+s.notes.slice(0,4).map(v=>'<div class="record">'+v+'</div>').join('')+(read(checkpoint)?choice('retry','回到最近一次晨检存档'):'')+choice('again','重新从月池开始');
   }
   if(k==='restart'){title='重新入舱？';desc='新旅程会覆盖此浏览器中的驻站存档。';body=choice('new','确认重新开始')+choice(s.end?'end':'log','返回')}
   if(k==='resume'){title='已有驻站记录';desc='从桥上带来的装备和伤势会随新旅程写入。';body=choice('load','继续第 '+read().day+' 天的驻站记录')+choice('fresh','保留本次入水状态并覆盖旧记录')}
   if(k==='story'){
     if(s.clock){
       let labels=s.event==='surgery'?['医生','鲨鱼']:s.event==='rescue'?['船只停留','最短还需']:['窗口','瓶内余气'];
       const other=s.event==='rescue'?[810,810,750,330,30][s.stage]:s.sub;
       clocks='<div class="clocks"><span>'+labels[0]+'　'+duration(s.clock)+bar(100*s.clock/(s.event==='rescue'?840:45))+'</span>'+(other?'<span>'+labels[1]+'　'+duration(other)+bar(100*other/(s.event==='rescue'?840:s.event==='surgery'?15:45))+'</span>':'')+'</div>'
     }
     footer='剩余资源　'+fmt(s.water)+' L 水　·　'+s.cans+' 罐　·　'+fmt(s.fuel)+' L 油　·　'+s.spare+' 零件'
   }
   if(confirmation){
     let item=opts.find(i=>i.id===confirmation);
     body=choice('ok','确认 · '+item.label,item.info)+choice('undo','再想一想');
   }else body+=opts.map(({label,id,info,t,cost,why})=>'<button class="choice" data-go="!'+id+'" '+(why?'disabled':'')+'>'+(t?'<em>'+duration(t)+'</em>':'')+(k==='power'&&Object.hasOwn(s.sw,id)?'<span class="switch '+(s.sw[id]?'on':'')+'"></span>':'')+'<strong>'+label+'</strong><small>'+info+'</small>'+(S.price(cost)?'<span class="cost">'+S.price(cost)+'</span>':'')+(why?'<span class="why">'+why+'</span>':'')+'</button>').join('');
   if(k==='log'){
     body+=choice('guide','翻阅驻站手册','晨检、配电、取水、人员与出舱须知');
     body+='<p class="help">A / D 或方向键移动，E 互动。点击物件、顶部读数或 Tab 选择设备。保存按浏览器和网址区分。Esc 返回舱内。</p>'+choice('again','重新入舱')+'<h3>值班记录</h3>'+s.notes.map(v=>'<div class="record">'+v+'</div>').join('')
   }
   root.querySelector('#dialog').innerHTML='<div class="shade '+(locked?'story':'')+'"><section class="sheet" role="dialog" aria-modal="true" aria-label="'+title+'">'+(art?'<canvas class="strip" width="1072" height="228"></canvas>':'')+'<div class="head"><div class="eyebrow">'+ic(k==='story'?'book':'clock')+' 第 '+s.day+' 天　'+time(s.m)+'　/　'+S.phase(s)+'</div>'+(locked?'':btn('leave',ic('exit'),'close'))+'<h2>'+title+'</h2><p>'+desc+'</p>'+clocks+'</div><div class="scroll">'+body+'</div><div class="sheetfooter">'+(footer||(!saved?'本次存档仅保留在内存中':locked?'LAB 04　·　深水生存技术验证站':'体力 '+fmt(s.energy,0)+'　 精神 '+fmt(s.mind,0)+'　 零件 '+s.spare+'　 ·　 Esc 返回'))+'</div></section></div>';
 }
 function tick(dt){
   clock+=dt;
   const manual=dialog?0:+key.r-key.l;
   const prev=x;
   if(climb>0){climb=clamp(climb-dt*.88,0,1);if(!climb){aimX=291;to=''}}
   else if(manual){selected='';aimX=null;to='';dir=manual;x+=manual*dt*(s.limp?155:270);if(s.wet&&x>330){x=329;key.r=false;popup('gear')}}
   else if(aimX!==null&&!dialog){
     const d=aimX-x;
     if(Math.abs(d)<3){x=aimX;aimX=null;if(to){const k=to;selected=k;to='';popup(k)}}
     else {dir=Math.sign(d);x+=dir*Math.min(Math.abs(d),dt*(s.limp?220:395))}
   }
   x=clamp(x,49,s.wet?334:1752);move=Math.abs(x-prev)>.1;walk+=Math.abs(x-prev);
   zoom=clamp(.94*Math.min(1,VIEWW/750),.56,1);wide=VIEWW/zoom;off=310.5/zoom-198;
   let target=clamp(x-wide*(dialog&&!s.event?.29:.45),Math.min(-52,905-wide/2),Math.max(1864-wide,905-wide/2));
   if(wide>1920)target=905-wide/2;
   cam+=(target-cam)*(1-Math.exp(-dt*6));
   if(Math.abs(cam-target)<.03)cam=target;
   Art.draw(ctx,s,{time:clock,x,cam,zoom,off,dir,walking:move,walk,climb,wide});
   if(dialog&&panelArt)Art.incident(root.querySelector('.strip'),panelArt,s.stage);
   let active=nearest(),scale=SC*zoom;
   for(let i=0;i<Art.zones.length;i++){
     const [k,l,u,v,w,h]=Art.zones[i],b=hot.children[i],tag=b.firstChild;
     const left=(u-cam)*scale,right=left+w*scale;
     b.hidden=!!dialog||climb>0||right<10||left>W-10;
     b.style.display=b.hidden?'none':'flex';if(b.hidden)continue;
     b.style.left=left+'px';b.style.top=(off+v)*scale+'px';b.style.width=w*scale+'px';b.style.height=h*scale+'px';
     let on=(s.wet?k==='gear':active===k&&!move);
     b.classList.toggle('active',on&&lit);tag.style.display=lit&&left>-8&&right<W+8?'flex':'none';
     if(tag.textContent!==(on?'E　':'')+l)tag.textContent=(on?'E　':'')+l;
   }
   const room=x<385?0:x<1500?1:2;
   root.querySelectorAll('.rooms button').forEach((b,i)=>{if(b.getAttribute('aria-current')!==String(i===room))b.setAttribute('aria-current',i===room)});
   updateNote()
 }
 function excursion(dt){
   if(!dive)return null;
   dive.elapsed+=dt*.35;
   if(dive.elapsed>=40){S.finish(s,'气瓶里的最后一点空气','出舱超过了四十分钟。月池就在身后。');enter();return null}
   return 40-dive.elapsed
 }
 function task(id,left){
   const r=S.menu(s,id.startsWith('fix')?'care':'pool').opts.find(q=>q.id===id);
   if(!r||r.why||left<r.t)return r?.why||'剩余时间不足，先回月池';
   dive.task=id;enter();return ''
 }
 return {enter,tick,excursion,task,get state(){return s},get outside(){return !!dive},get position(){return {x,cam,dialog}}}
})();
