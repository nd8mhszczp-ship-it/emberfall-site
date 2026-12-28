'use strict';
const assert=require('node:assert/strict');
const S=require('../survival.js');require('../campaign.js');
function voyage(seed,verbose=false) {
 const s=S.create(100,43,true,seed);
 const pick=(where,id,optional=false)=>{
   const r=S.take(s,where,id);
   if(!optional && !r) throw Error([s.day,s.event,where,id,S.menu(s,where).opts.find(o=>o.id===id)?.why].join(' / '));
   return r
 }
 const f=(k,id)=>!s.event&&pick(k,id,true);
 pick('gear','dry');
 const choices={whisper:'ignore',quiet:'ignore',voice:'ignore',leak:'fix',tide:'guard',diesel:'swap',siege:'guard',tower:'convert',shark:'tame',visitor:'deal',trade:'deal',anchor:'chain',engineer:'save',wreck:'engine',mold:'wipe',scurvy:'tomato',garden:'grow',surgery:['prep','turn',null,'stitch'],zinc:'weld',raid:'wall',ice:'rope',silence:'ring',missing:'find',doctor:'doctor',request:'keep',split:'drill',rescue:['bargain','cage','ten','five','records']};
 let i=0,actions=0,lastDay=0;
 while(!s.end&&i++<900){
   const d=s.day,n=S.crew(s);
   if(verbose&&(s.event||d%10===0||s.co2>.5||d===123))console.log(d,S.time(s.m),s.event,s.stage,'fuel',S.fmt(s.fuel),'water',S.fmt(s.water),'kWh',S.fmt(s.batt),'can',s.cans,'CO2',S.fmt(s.co2),'mind',S.fmt(s.mind),'HP',S.fmt(s.hp),'C',s.c,'E',S.fmt(s.energy),S.inspect(s).slice(0,3));
   if(s.event){
     let p=choices[s.event];
     if(typeof p==='object')p=p[s.stage];
     if(s.event==='rescue'&&!s.stage&&!S.systems(s).radio)p='sos';
     if(s.event==='trade'&&s.water<100)p=s.water>=35?'fruit':'refuse';
     if(s.event==='missing'&&s.fish<1)p='remember';
     if(!p)throw Error('No choice for '+s.event+' at '+s.stage);
     pick('story',p);actions++;continue
   }
   if(d===lastDay&&s.m>1000){if(s.ill)f('med','medicine');f('bed','nap');continue}
   lastDay=d;
   if(s.energy<12)f('bed','sleep');
   if(d===2&&!s.pet){f('pool','fish');f('desk','jimmy')}
   if(d===28)f('pool','fish');
   if(d===30)f('pool','fish');
   if(d===95||d===116||d===119)f('pool','fish');
   if(d>=59&&!s.wind)f('pool','wind');
   if(d>=21&&s.sw.lamp&&!s.red)f('power','red');
   if(d>=123&&s.ration===2)f('food','ration');
   if(s.wound>4)f('med','bandage');
   if(s.ill>1)f('med','medicine');
   if(s.spare<4)f('pool','scrap');
   if(s.towers<n&&s.blueprint)f('air','tower');
   if(s.c>=29)f('food','vit');
   if(s.c>8&&!s.vit&&!s.sprout){if(!s.seeds)f('desk','seedbag');f('desk','seed')}
   if(s.mind<50)f('desk','waterpot');
   if(s.wear.zinc<2&&s.day<120)f('care','fixzinc');
   if(Object.entries(s.wear).some(([k,v])=>v<30&&k!=='zinc'))f('care','round');
   if(s.wear.gate<38)f('care','fixgate');
   if(s.wear.hose<23)f('care','fixhose');
   if(s.wear.cable<23)f('care','fixcable');
   if(s.batt<2&&s.eco&&s.fuel>4)f('air','mode');
   if(s.batt>=6&&!s.eco&&s.towers>=n)f('air','mode');
   if(d>=123){
     if(!s.sw.heat)f('heat','heat');
     if(!s.suit)f('heat','drySuit');
     if(!s.foam)f('heat','foam');
     if(s.fuel<18)f('pool','deep');
   }
   if(s.hungry>2)f('food','extra');
   if(s.threat>60)f('gate','spear');
   if(s.crack&&s.repair)f('aft','patch');
   if(s.batt<2&&s.eco&&s.fuel<=12&&d>=59)f('pool','deep');
   if(n>1&&!s.bunk&&d<192)f('bed','bunk');
   if(s.bunk&&d>=192)f('bed','bunk');
   if(s.event)continue;
   const start=s.m;
   S.routine(s,1);
   if(s.m===start&&s.day===d&&!s.end)throw Error('Stuck at '+d);
 }
 if(verbose||s.end?.kind!=='escape')console.log(s.end,seed,i,s.day,s.wear,s.notes.slice(0,5));
 assert.equal(s.end?.kind,'escape');assert.equal(s.day,200);assert.equal(S.crew(s),3);
 return s
}
if(require.main===module)for(const n of [1,2,12,49,80,113,666,2222,777777,909])voyage(n,n===1&&!!process.env.DETAIL);
module.exports=voyage;
