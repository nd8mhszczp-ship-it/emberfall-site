'use strict';
const assert=require('node:assert/strict');
const S=require('../survival.js');require('../campaign.js');
function start(){const s=S.create(100,0,false,303);s.wet=false;return s}
function story(key){const s=start();s.queue=[key];S.next(s);return s}
const doIt=(s,id)=>assert.ok(S.take(s,'story',id),id);
let s=start();
S.advance(s,1440);assert(Math.abs(s.fuel-57)<.001);assert.equal(s.cans,698);assert(Math.abs(s.water-41)<.001);
s=start();s.wear.buoy=0;let a=S.systems(s);assert(!a.air&&!a.grid&&!a.radio&&!a.solar);
s=start();s.backup=true;s.wear.hose=0;assert(S.systems(s).air);s.wear.cable=0;assert(!S.systems(s).grid);
s=start();s.eco=true;s.towers=1;s.eng=true;S.advance(s,60);assert(s.co2>=.5);assert(S.take(s,'air','lime'));S.advance(s,60);assert(s.co2<.5&&s.chem===1380);
s=start();s.sw.pump=false;S.take(s,'air','air');S.advance(s,40);assert.equal(s.o2,100);assert.equal(s.oxygen,0);S.advance(s,30);assert(s.o2<100);
s=start();s.wet=true;assert.equal(S.take(s,'power','lamp'),false);assert.equal(S.take(s,'gear','dry').t,5);
s=start();s.seal=true;assert(!S.take(s,'pool','scrap'));assert(S.take(s,'gate','seal'));assert(S.take(s,'pool','scrap'));assert(!S.take(s,'pool','scrap'));
s=start();s.day=34;assert.equal(S.deco(s),36);s.bunk=true;assert(!S.take(s,'aft','surface'));s.bunk=false;s.dcs=1;S.take(s,'aft','treat');assert(!s.dcs);
s=start();s.day=31;assert.equal(S.deco(s),24);s.day=8;assert.equal(S.deco(s),17);
for(const [title,init,t] of [
 ['最后一次头痛',s=>s.sw.pump=false,540],
 ['最后一口气',s=>{s.sw.pump=false;s.chem=1440},700],
 ['干涸',s=>{s.water=0;s.sw.ro=false},4320],
 ['失温',s=>{s.day=124;s.temp=2;s.batt=0},3000],
 ['久不愈合',s=>s.c=89,1440],
 ['最后一级梯子',s=>{s.threat=100;s.wear.gate=0},240],
 ['海水越过床沿',s=>{s.wear.zinc=0;s.wear.hull=1},600],
 ['值班人不再是你',s=>s.mind=.2,1440],
 ['肺炎',s=>{s.ill=50;s.hp=2},360]
]){s=start();init(s);S.advance(s,t);assert.equal(s.end?.title,title)}
s=story('surgery');doIt(s,'prep');doIt(s,'turn');assert.equal(s.sub,15);assert.equal(s.clock,25);doIt(s,'stitch');assert.equal(s.shark,3);
s=story('surgery');doIt(s,'turn');doIt(s,'stitch');assert.equal(s.shark,0);
s=story('trade');s.water=120;doIt(s,'filter');assert(!S.take(s,'story','deal'));doIt(s,'fruit');
for(const [id,v] of [['force','dcs'],['stay','stay']]){s=story('rescue');doIt(s,id);assert.equal(s.end.kind,v)}
s=story('rescue');for(const id of ['begin','ten'])doIt(s,id);assert(!S.take(s,'story','five'));
s=story('rescue');s.day=200;for(const id of ['bargain','cage','ten','five','records'])doIt(s,id);
assert.equal(s.end.kind,'escape');assert.equal(s.m,810);
for(let key of [...Object.values(S.timeline),'tide','voice','trade','leak']){
 let q=story(key);const m=S.menu(q,'story');assert(m.title&&m.opts.some(o=>!o.why),key);
 for(let o of m.opts)assert(!S.price(o.cost).includes('undefined'))
}
console.log('Daily budgets, access, equipment failures, health, dual clocks, encounters and endings passed.');
