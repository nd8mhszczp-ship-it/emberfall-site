function drawSlackZombie(ctx,zombie,reach,floating){
  const time=T*(2.6+zombie.phase)+zombie.phase*11;
  const style=zombie.attackPattern;
  const coat=['#426066','#595066','#796353','#496452','#455572'][style];
  const outline='#181a25';
  ctx.save();ctx.translate(0,-99);ctx.lineJoin=ctx.lineCap='round';
  function stroke(points,color,w){
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
  }
  function disc(x,y,r,color,weight=1.8){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();ctx.lineWidth=weight;ctx.strokeStyle=outline;ctx.stroke()
  }
  for(let side of [-1,1]){
    const foot=side*14+(floating?Math.sin(time*.67+side)*14:0);
    stroke([[side*10,21],[side*13+Math.sin(time*.5)*4,59],[foot,94],[foot+side*5,96]],outline,5)
  }
  ctx.rotate(.05*Math.sin(time*.72));
  ctx.fillStyle=coat;ctx.strokeStyle=outline;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.roundRect(-23,-40,46,68,4);ctx.fill();ctx.stroke();
  ctx.fillStyle='#a6a995';ctx.beginPath();ctx.moveTo(-12,-40);ctx.lineTo(0,-18);ctx.lineTo(12,-40);ctx.fill();ctx.stroke();
  for(let side of [-1,1]){
    ctx.lineWidth=1.4;ctx.strokeRect(side*14-5,8,10,11);
    const phase=time*1.56+side*1.79;
    const lift=floating?Math.max(0,Math.sin(phase)):0;
    const elbow=[side*(floating?44:24),floating?-32+6*Math.sin(phase):-6];
    const hand=[side*(floating?49+8*Math.cos(phase):25),floating?-15-51*lift:20];
    if(reach>0){
      hand[0]+=reach*(zombie.grabSide*34-hand[0]);
      hand[1]+=reach*(47-hand[1]);elbow[1]+=reach*36
    }
    const arm=[[side*20,-32],elbow,hand];
    stroke(arm,outline,12);stroke(arm,coat,7);disc(...hand,5,'#352e33')
  }
  ctx.translate(2,-63);ctx.rotate(.15*Math.sin(time)+.08);
  const hair=['#352d2c','#513e32','#372b2b','#685441','#352b2b'][style];
  if(style===3)disc(0,-28,10,hair);
  disc(0,0,29,'#a5ad89',2.7);
  if(style!==0){
    ctx.beginPath();ctx.arc(0,0,29,Math.PI*1.01,Math.PI*2);
    ctx.lineTo(12,-12);ctx.lineTo(3,-9);ctx.lineTo(-12,-14);ctx.closePath();
    ctx.fillStyle=hair;ctx.fill();ctx.stroke();
    if(style===2)for(let i=0;i<10;i++)disc(-28*Math.cos(i*.347),-28*Math.sin(i*.347),6,hair,.3)
  }
  for(let a of [-7,8]){disc(a,6,3,'#8a9278',.7);disc(a,6,1,'#e3e3bc',.2)}
  ctx.fillStyle=outline;ctx.beginPath();ctx.ellipse(3,19,8,5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#dad7bb';for(let i=0;i<3;i++)ctx.fillRect(-2+i*4,16,2.5,3);
  ctx.restore()
}
// 港口坐标以码头尽头、水面交点为原点。落水后只受浮力和港内水流影响。
const harbor=(()=>{
  let lanes=[], cast=[], elapsed=0;
  function start(preview=false){
    elapsed=0;
    lanes=HORDE_ROWS.map((row,i)=>{
      const queue=HORDE.filter(z=>z.row===row&&z.hp>0).sort((a,b)=>b.zx-a.zx);
      const limit=[1,1,1,2,2][i];
      return {queue,i,limit,count:0,pressure:0,
        speed:Math.max(330,Math.min(660,(CFG.deckEnd-(queue[0]?.zx||0))/1.65))+i*9};
    });
    cast=[];
    for(const {queue,i} of lanes) queue.forEach((z,k)=>{
      z.portStart=preview?CFG.deckEnd-418-k*z.row.gap:z.zx;
      z.zx=z.portStart;z.portPose='run';z.stepLift=0;
    });
  }
  function restart(){
    for(const z of HORDE)if(z.portStart!==undefined)z.zx=z.portStart;
    start()
  }
  function advance(dt){
    elapsed+=dt;
    for(const lane of lanes){
      const {queue,i}=lane;
      const front=queue[0];
      if(!front)continue;
      const edge=CFG.deckEnd+24-i*3;
      let cap=edge;
      for(let k=0;k<queue.length;k++){
        const z=queue[k],remaining=Math.max(0,cap-z.zx);
        const brake=k===0?Math.min(1,.18+remaining/99):1;
        const step=Math.min(remaining,lane.speed*dt*brake);
        z.zx+=step;z.dist+=step;
        z.portPose=remaining<3?'stop':k===0&&remaining<64?'brake':'run';
        cap=z.zx-(k===0?34:Math.max(39,z.row.gap*.69));
      }
      if(front.zx<edge-2||queue.length<2||lane.count>=lane.limit)continue;

      const contact=front.zx-queue[1].zx<=37;
      if(!contact)continue;
      lane.pressure+=dt;
      queue[1].portPose='push';
      const delay=.27+(.13*((i*3)%5))+.06*lane.count;
      if(lane.pressure<delay)continue;
      const z=queue.shift(), n=[2,5,1,0,3][i];
      const slot=lane.count? (i===3?4:6):n;
      z.portPose='fall';
      cast.push({z,slot,age:0,impact:0,x:z.zx-CFG.deckEnd-57*z.s,
        y:z.row.y-493-99*z.s,vx:214+slot*56,vy:-66-slot*9,
        angle:-.12,phase:i*2.13+lane.count});
      lane.count++;lane.pressure=0;
    }
    for(const b of cast){
      b.age+=dt;
      if(!b.impact){
        b.vy+=1290*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        b.angle+=dt*(1.7+.15*b.slot);
        if(b.y>=-36){
          b.impact=elapsed;b.hitX=b.x;b.vy*=.6;b.z.portPose='float';
        }
      }else{
        const u=elapsed-b.impact,p=b.phase;
        // 海流在港口坐标中计算。先滑开，再受相邻漂浮身体的排斥。
        const rank=cast.filter(other=>other.impact && other.x<b.x).length;
        const target=84+rank*103+42*Math.sin(.57*elapsed)+22*Math.sin(.91*u+p);
        for(const other of cast){
          if(other===b||!other.impact||u<.4||elapsed-other.impact<.4)continue;
          const gap=b.x-other.x;
          const spacing=88+22*Math.abs(Math.sin(b.angle)-Math.sin(other.angle));
          if(Math.abs(gap)<spacing)b.vx+=Math.sign(gap)*(spacing-Math.abs(gap))*dt*8
        }
        const level=32*b.z.s+4*Math.sin(2.65*u+p)+3*Math.sin(5*u+p);
        b.vx+=(2.8*(target-b.x)-3*b.vx)*dt;
        b.vy+=(56*(level-b.y)-8*b.vy)*dt;
        b.x+=b.vx*dt;b.y+=b.vy*dt;
        const tilt=.12+.14*Math.sin(.86*u+p)+.07*Math.sin(2.8*u+p);
        b.angle+=(tilt-b.angle)*dt*3.8
      }
    }
  }
  function render(c){
    for(const b of cast){
      const {z,x,y,angle,phase}=b;
      if(x+160<0)continue;
      const u=elapsed-b.impact;
      // Short, uneven bursts of slapping, with a recovery pause.
      const armPhase=(T*(2.6+z.phase)+z.phase*11)*1.56;
      const handTime=side=>((armPhase+side*1.79)/(2*Math.PI)+.59)%1;
      const side=handTime(-1)<handTime(1)?-1:1;
      const cycle=handTime(side);
      const fi=4;
      const im=ZSPR[z.spr].frames[fi],h=198*z.s,w=im.width/im.height*h;
      function body(){
        c.save();c.translate(x,y);c.rotate(angle);
        if (b.impact) {
          c.scale(z.s,z.s);c.translate(0,99);
          drawSlackZombie(c,z,b.grabSince ? Math.sin(Math.min(1,(elapsed-b.grabSince)/.66)*Math.PI) : 0,true);
        } else c.drawImage(im,-w*.5,-h*.5,w,h);
        c.restore()
      }
      if(!b.impact&&y<-115){body();continue}
      c.save();c.beginPath();c.rect(-300,-500,1500,500);c.clip();body();c.restore();
      c.save();c.beginPath();c.rect(-300,0,1500,400);c.clip();
      c.globalAlpha=.88;body();c.restore();
      if(!b.impact)continue;
      const splash=u<.68;
      const f=splash?u/.68:Math.min(1,cycle/.23);
      const a=splash?b.hitX:x+z.s*(side*46*Math.cos(angle)+29*Math.sin(angle));
      c.save();c.lineWidth=2;
      c.strokeStyle='#ffdabaaa';c.beginPath();c.ellipse(x,1,43+8*Math.sin(u*6),4,0,0,Math.PI*2);c.stroke();
      if(f>0&&f<1){
        c.globalAlpha=1-f;c.strokeStyle='#fff1d4';c.beginPath();
        c.ellipse(a,0,12+f*(splash?123:56),3+6*f,0,0,Math.PI*2);c.stroke();
        c.fillStyle='#ffe8c8';
        for(let j=0;j<(splash?26:9);j++){
          const dx=Math.sin(j*37+phase)*(splash?111:43);
          const dy=(.3+.7*Math.cos(j*19)**2)*(splash?94:39);
          c.beginPath();c.ellipse(a+dx*f,-dy*4*f*(1-f),2+j%3,3+j%4,dx*.01,0,Math.PI*2);c.fill()
        }
      }
      c.restore()
    }
  }
  function grab(x,y){
    const target=cast.find(b=>b.impact && elapsed-b.impact>.65 &&
      Math.hypot(b.x-x,b.y+66-y)<70);
    if(target){target.grabSince=elapsed;target.z.grabSide=Math.sign(x-target.x)}
    return target
  }
  return {start,restart,advance,render,grab, get crowd(){return cast}}
})();
// 海港水下区域 · canvas units are 70 px per metre
const ocean=(()=>{
 const {sin,cos,hypot,atan2,PI}=Math, keys=new Set();
 let repair=0, repairAt=0, action=false, grabbed=null, grabAt=0, nextGrab=0;
 let facing=1,effort=0, x,y,vx,vy,side,angle,t,beat,air,gear,finish,drag,cam,top,wear;
 let zoom=1,wide=0,high=621;
 const floor=a=>{
   const k=clamp((a-760)/2870,0,1);
   return 510+1440*k*k*(3-2*k)+13*sin(a*.005)+6*sin(a*.009)
 };
 let entryHP,marks=[],tripNote='',tripUntil=0,approach=false;
 const ladderX=3938,ladderY=1850;
 const byLadder=()=>gear&&Math.abs(x-ladderX)<153&&y>1815&&G.hp>0;
 function headHome(){approach=true;drag=null}
 function board(){
   vx=vy=0;drag=null;action=false;marks=[];approach=false;keys.clear();Cabin.enter()
 }
 function touch(q){
   if(!q.id){headHome();return}
   if(hypot(x-q.x,y-q.y)<151){tripNote=Cabin.task(q.id,remaining);tripUntil=t+2}else{tripNote='再游近一些，靠近后按 E 作业';tripUntil=t+2}
 }
 let remaining=40;

 function reset(landing=false){
   x=landing?P.x-CFG.deckEnd:92;y=landing?P.y-563:-70;vx=148;vy=590;zoom=1;wide=VIEWW;high=621;repair=repairAt=grabAt=nextGrab=0;action=false;grabbed=null;G.hp=entryHP;side=facing=1;angle=0;effort=0;breath.length=0;t=beat=0;air=24;gear=false;finish=wear=0;drag=null;cam=landing?camX-CFG.deckEnd:x-VIEWW*.68;top=-493;
 }
 addEventListener('keydown',e=>{
   keys.add(e.code);
   if(e.code==="KeyE"&&!e.repeat)action=true;
   if(G.state==='sea'&&e.code==='KeyR'&&Cabin.outside){headHome();return}
   if(G.state==='sea' && e.code==='KeyR'&&!e.repeat){approach=false;marks=[];harbor.restart();reset()}
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',()=>{keys.clear();drag=null});
 function steer(e){if(G.state==='sea'&&!repair) drag=[e.clientX/SC,e.clientY/SC]}
 addEventListener('pointerdown',e=>{
   if(G.state==='sea'&&repair){
     if(Math.abs(e.clientX/SC-VIEWW/2)<130&&Math.abs(e.clientY/SC-477)<35) action=true;
   }else if(G.state==='sea'&&gear&&G.hp>0){
     const hit=marks.find(q=>Math.abs(e.clientX/SC-q.u)<q.w/2&&Math.abs(e.clientY/SC-q.v)<29);
     if(hit){touch(hit);return}
     approach=false;steer(e)
   }else steer(e)
 });
 addEventListener('pointermove',e=>{if(drag)steer(e)});
 for(const name of ['pointerup','pointercancel'])addEventListener(name,()=>drag=null);
 let seed=168;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const array=(n,f)=>Array.from({length:n},(_,i)=>f(i));

 const dust=array(290,()=>[rand(),rand(),rand()]);
 const fish=array(122,i=>[i%5,rand()*405,rand()*145,rand()*.77+.38,0,0]);
 const ink='#081e30',gold='#ffc356',white='#ddf7ed';
 let c;
 function oval(a,b,w,h,color,r=0){
   c.beginPath();c.ellipse(a,b,w,h,r,0,PI*2);c.fillStyle=color;c.fill()
 }
 function line(color,w,...p){
   c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
   if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function box(a,b,w,h,color,r=0){
   c.beginPath();c.roundRect(a,b,w,h,r);c.fillStyle=color;c.fill()
 }
 function glow(a,b,r,color){
   const g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');oval(a,b,r,r,g)
 }
 function label(str,a,b,size,color=white,align='left'){
   c.textAlign=align;c.fillStyle=color;c.font='600 '+size+'px "PingFang SC",sans-serif';c.fillText(str,a,b)
 }
 function local(a,b,s,r,f){
   c.save();c.translate(a,b);c.rotate(r);c.scale(s,Math.abs(s));f();c.restore()
 }
 function bottle(){
   box(-23,-26,44,19,ink,8);box(-21,-24,38,15,gold,6);box(-18,-22,32,4,'#fff3a1',2);
   for(let i of [-15,7])box(i,-24,4,15,'#584837');
   line(ink,4,17,-17,24,-17,34,-6,37,5)
 }
 // In local space the coat hangs down, exactly as in the pier atlas.
 // Fixed fine grain and larger patches of suspended sediment.
 let paper;
 function grain(){
   if(!paper){
     const tile=document.createElement('canvas');
     tile.width=tile.height=256;
     const paint=tile.getContext('2d'), data=paint.createImageData(256,256);
     for(let i=0;i<data.data.length;i+=4){
       const value=rand()<.5?0:255;
       data.data[i]=data.data[i+1]=data.data[i+2]=value;
       data.data[i+3]=rand()*13
     }
     paint.putImageData(data,0,0);
     paper=c.createPattern(tile,'repeat')
   }
   c.fillStyle=paper;c.fillRect(0,0,VIEWW,621)
 }
 const breath=[];
 function diver(dt){
   const swim=clamp((t-.25)/.75,0,1), kick=sin(beat);
   const drive=.26+.74*effort;
   const tilt=(grabbed ? .48*sin((t-grabAt)*23):0)+swim*(.32+effort*Math.abs(facing)*(1.25+angle*.77)+.055*sin(beat*.5)*drive);
   const brown='#52392e';
   function limb(w,color,...pts){
     line(brown,w+4,...pts);line(color,w,...pts)
   }
   function arm(j){
     // Reach, catch, pull and bent-elbow recovery. The two hands alternate.
     const phase=beat*.5+(j<0?PI:0), u=(phase/(2*PI))%1;
     const poses=[[2.56,3.03],[2.55,2.84],[2.16,1.44],[1.48,.31],[.45,.04],[.14,1.09],[.59,2.69],[1.78,3.15],[2.56,3.03]];
     const k=Math.floor(u*8),f=u*8-k;
     function sample(n){
       const a=poses[(k+7)%8][n],b=poses[k][n],d=poses[k+1][n],e=poses[(k+2)%8][n];
       return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))
     }
     const r=.25*(1-swim)+swim*((1-effort)*(.8+.4*sin(phase))+effort*sample(0));
     const ex=j*8+25*sin(r),ey=-18+25*cos(r);
     const fr=swim*((1-effort)*(1.45+.65*cos(phase))+effort*sample(1));
     const hx=ex+25*sin(fr),hy=ey+25*cos(fr);
     limb(10,j<0?'#84634e':'#c09872',j*8,-18,ex,ey,hx,hy);
     oval(hx,hy,8,8,brown);oval(hx,hy,6,6,'#795640')
   }
   local(x,y,side,tilt*side,()=>{
     if(t<.18){
       if(gun.owned)local(-18,-6,1,-1.3,()=>c.drawImage(IMG['gun/rifle'],-46,-11,100,24));
       c.translate(0,70);drawUnarmedJump(6,1);return
     }
     for(let j of [-1,1]){
       let r=.13+j*(.12+.33*kick*drive)*swim;
       let kx=7*j+30*sin(r),ky=20+30*cos(r);
       let shin=.01+j*(.13+.46*sin(beat-.87)*drive)*swim-.24*swim;
       let fx=kx+29*sin(shin),fy=ky+29*cos(shin);
       limb(9,j<0?'#76543e':'#966e51',7*j,17,kx,ky,fx,fy);
       local(fx,fy,1,-shin+swim*(1.19+.18*j*sin(beat-1.35)),()=>{
         box(-7,-8,23,15,brown,5);box(-5,-6,19,11,'#87634b',4);
         line('#c89d76',1,-2,-4,5,-4,-2,-1,5,-1)
       })
     }
     arm(-1);
     if(gun.owned)local(gear?-32:-22,2,1,-1.34,()=>c.drawImage(IMG['gun/rifle'],-46,-11,100,24));
     if(gear)local(-4,1,1.26,-PI/2,bottle);
     const atlas=IMG['gun/aim_torso'];
     c.drawImage(atlas,256,117,256,118,-62.4,-31,133.12,61.36);
     local(0,-50,1,-tilt*.57,()=>{
       c.drawImage(atlas,256,0,256,121,-62.4,-38,133.12,62.92);
       if(gear){
         line('#493932',3,-19,8,6,7);
         box(5,0,20,15,'#352f31',6);box(7,2,16,11,'#77cada88',4);
         line('#e6f9ec',1.5,9,7,13,3);
         oval(16,17,5,5,'#3a3031');
       }
     });
     if(gear){
       line('#493833',5,-18,-22,10,-14,14,-5);
       line('#624935',4,-18,12,11,15);
       box(4,12,6,6,'#c49e66',1);
       c.beginPath();c.moveTo(-25,-21);const neck=tilt*.57;
       c.bezierCurveTo(-21,-9,20,-5,16*cos(neck)+17*sin(neck),-50+17*cos(neck)-16*sin(neck));
       c.strokeStyle='#302934';c.lineWidth=4;c.stroke()
     }
     arm(1)
   });
   // Store exhalations in world space so old bubbles do not turn with the head.
   const mouth=tilt*.43;
   if(t<.65 || (gear && (t-wear)%2.15<.64)){
     const rate=t<.65?58:17;
     for(let i=Math.floor((t-dt)*rate);i<Math.floor(t*rate);i++){
       breath.push({x:x+side*(50*sin(tilt)+16*cos(mouth)-17*sin(mouth)),
         y:y-50*cos(tilt)+16*sin(mouth)+17*cos(mouth),
         age:0,r:1.7+1.4*(1+sin(i*23)),dx:sin(i*17)*31})
     }
   }
   for(let i=breath.length-1;i>=0;i--){
     const q=breath[i];q.age+=dt;q.y-=dt*(78+13*q.r);q.x+=dt*(q.dx+14*cos(6*q.age));
     if(q.age>1.35||q.y<0){breath.splice(i,1);continue}
     c.save();c.globalAlpha=Math.min(1,(1.35-q.age)*3);
     oval(q.x,q.y,q.r,q.r,'#cef7fd47');oval(q.x-1,q.y-1,1,1,white);c.restore()
   }
 }
 function water(){
   const g=c.createLinearGradient(0,-100,0,2120);
   ['#96d4dc','#5092ba','#225f94','#124775','#082c59'].forEach((col,i)=>g.addColorStop(i/4,col));
   box(cam,top,wide,high,g);
   for(let i=-2;i<wide/340+3;i++){
     const a=cam+i*340-cam*.12%340+sin(t*.33+i)*37;
     c.save();c.translate(a,top);c.transform(1,0,.16+.07*sin(i),1,0,0);
     const ray=c.createLinearGradient(-104,0,104,0);
     ray.addColorStop(0,'#e7ffff00');ray.addColorStop(.47,'#d6ffff21');
     ray.addColorStop(.62,'#f4ffff16');ray.addColorStop(1,'#e7ffff00');
     box(-104,0,208,high,ray);c.restore()
   }
   for(const [a,b,s] of dust){
     const dx=cam+((a*wide+wide*100-cam*s*.7+18*sin(t*s))%wide);
     const dy=top+((b*high+high*100-top*.6-t*6*s)%high+high)%high;
     if(s>.95)glow(dx,dy,21/zoom,'#ccefff24');
     else oval(dx,dy,(.3+s)/zoom,(.3+s)/zoom,'#dbfff66b')
   }
   for(let i=-8;i<=1;i++){
     const a=i===1?676:17.5+(70+i)*CFG.legGap-CFG.deckEnd;
     box(a-120,0,25,540,'#14344736');
     plate(a-15,-2,30,546,'#514b47',0);
     box(a-12,0,6,532,'#897b67');
     for(let j=0;j<21;j++){
       const h=20+j*24;
       disk(a+11*sin(j),h,2,'#acaa9c','#413934');
       if(j%4===0)line('#475a43',1.5,a+14,h,a+27,h-10,a+51,h-18)
     }
   }
   if(top<100){
     c.beginPath();
     for(let a=cam;a<=cam+wide+9;a+=8)c.lineTo(a,3*sin(a*.026+t*2)+1.5*sin(a*.085-t));
     c.lineWidth=1.5;c.strokeStyle='#ebfcffa6';c.stroke()
   }
 }
 function kelp(a,b,h){
   for(let j=0;j<3;j++){
     const len=h*(1-j*.17),root=a+j*28;
     let prev=[root,b];
     for(let i=1;i<=13;i++){
       const tip=[root+(j-1)*i*3+sin(i*.42+t*.7+j)*i*1.4,b-len*i/13];
       line('#243b39',5,...prev,...tip);line('#87915d',2,...prev,...tip);
       const direction=i%2?1:-1;
       oval(tip[0]+direction*13,tip[1]-18,3.3,24,'#7e8d59',direction*.62);
       c.lineWidth=1.3;c.strokeStyle='#263a37';c.stroke();
       disk(...tip,3.2,'#b0ad78','#344841');prev=tip
     }
   }
 }
 function reef(){
   const sand=c.createLinearGradient(0,0,0,2250);
   sand.addColorStop(0,'#a0bebe');sand.addColorStop(.45,'#86a7a8');sand.addColorStop(1,'#627879');
   c.save();c.beginPath();
   for(let a=cam-16;a<cam+wide+28;a+=12)c.lineTo(a,floor(a));
   c.lineTo(cam+wide+40,top+high+80);c.lineTo(cam-20,top+high+80);c.closePath();
   c.fillStyle=sand;c.fill();c.strokeStyle='#163444';c.lineWidth=2;c.stroke();c.clip();
   for(let i=0;i<230;i++){
     const a=Math.floor(cam/37)*37+i*37;
     if(a>cam+wide)break;
     for(let row=0;row<9;row++){
       const b=floor(a)+row*93+40*sin(a+row)+37;
       line('#d5e0c91c',2,a,b,a+19,b+1,a+51+12*sin(a),b-1)
     }
   }
   c.restore();
   for(let i=Math.floor(cam/95)-1;i<(cam+wide)/95+1;i++){
     for(let j=0;j<5;j++){
       const a=i*95+38*sin(i*36+j*67);
       const b=floor(a)+18+j*166+53*(1+sin(i*234+j*344));
       if(b>top+high+140 || (a>3600&&a<5500&&j===0))continue;
       const hash=sin(i*47.13+j*73.77);
       if(hash>.42)continue;
       const type=Math.floor(Math.abs(sin(i*123+j*223))*10.95);
       if(type<5){
         for(let k=-4;k<=4;k++){
           const end=a+k*9+sin(t+i+k)*7,h=50+sin(i+k)*24;
           line('#346855',0,a+k*4,b,end-3,b-h*.65,end,b-h,a+k*4+5,b);
           line('#23483d',1,a+k*4,b,end-3,b-h*.65,end,b-h)
         }
       }else if(type<7){
         for(let k=0;k<5;k++)local(a+k*14,b,1,.1*k-.2,()=>{
           const h=26+17*(1+sin(i+k));
           plate(-7,-h,14,h,type===5?'#847897':'#998268',6,'#302e36');
           disk(0,-h+5,4,'#493e4a')
         })
       }else if(type<9){
         for(let k=-4;k<=4;k++){
           const end=a+k*12,h=b-60+2*k*k;
           line('#443d56',3,a,b,a+k*5,b-24,end,h);
           for(let n=-2;n<=2;n++)line('#544660',2,end,h,end+n*6,h-17)
         }
       }else{
         line('#435963',0,a-46,b,a-31,b-18,a-7,b-23,a+17,b-20,a+41,b-2);
         c.lineWidth=1.5;c.strokeStyle='#24333b';c.stroke()
       }
     }
   }
   for(let a of [250,932,2630,3460,5560,6290])if(a>cam-145&&a<cam+wide+145)kelp(a,floor(a)+105,355+87*sin(a))
 }
 function creatures(dt){
   const schools=[[274,195],[1080,335],[1680,675],[2400,977],[3200,1260]];
   for(let f of fish){
     let [i,u,v,s]=f,[a,b]=schools[i];
     a+=u+104*sin(t*.55+i);b+=v+19*sin(t*1.6+u);
     let dx=a+f[4]-x,dy=b+f[5]-y,d=hypot(dx,dy)||1;
     f[4]+=dt*((d<135?dx/d*195:0)-f[4]*1.4);
     f[5]+=dt*((d<135?dy/d*195:0)-f[5]*1.4);
     a+=f[4];b+=f[5];
     if(a<cam-40||a>cam+wide+40||b>floor(a)-18||hypot(a-676,b-262)<62)continue;
     local(a,b,s*(cos(t*.55+i)>0?1:-1),.13*sin(t*3+u),()=>{
       let q=sin(t*10+u)*3;
       line('#4b3634',0,-5,0,-18+q,-8,-16+q,0,-18+q,8);
       line('#d9925b',0,-7,0,-16+q,-5,-14+q,0,-16+q,5);
       oval(0,0,12.5,6.5,'#44333a');
       oval(0,0,11,5,i%2?'#8eb2ac':'#e3a65c');oval(1,2,8,2,'#fff1cc');oval(6,-1,1.6,1.6,ink);oval(-3,1,3,1.5,'#8f5945',-.48)
     })
   }
   local(2310+145*sin(t*.4),890+36*sin(t),1.3,-.12,()=>{
     oval(27,0,15,11,'#313039');oval(27,0,13,9,'#96a071');oval(32,-2,2,2,ink);
     oval(0,0,29,18,'#313039');oval(0,0,27,16,'#b4b67a');oval(-1,-3,26,14,'#37665b');
     for(let i=-1;i<2;i++)oval(i*14,-5,6,8,'#628656');
     oval(9,13,22,8,'#313039',-.7+.6*sin(t*3));oval(9,13,20,6,'#839463',-.7+.6*sin(t*3));oval(-23,9,11,4,'#76a888',-.6)
   })
 }
 function landmark(){
   // The emergency unit is attached to the last submerged pile.


   box(642,214,69,94,'#392c31',6);box(646,218,61,86,'#69493a',4);
   box(650,222,53,78,'#473b3a',3);
   for(let a of [647,706])for(let b of [220,302])oval(a,b,2,2,'#dbb881');
   for(let i=0;i<22;i++){
     const a=647+(i*37)%59,b=222+(i*19)%77;
     line(i%2?'#a2674d':'#281f22',1+i%3,a,b,a+4+i%4,b+2);
   }
   if(!gear){
     glow(676,262,110,'#ffd875a6');

     local(666,263,1,PI/2,bottle);
     box(651,246,19,31,ink,6);box(654,250,13,22,'#7de5f5',4);
     label('应急呼吸器',676,194+4*sin(t*3),16,'#fff4b6','center')
   }
   for(let a of [1220,1840,2690,3240]){
     let b=floor(a);
     line('#133949',7,a,b,a,b-74);
     box(a-11,b-85,22,18,'#193743',4);oval(a,b-79,6,5,gold);
     glow(a,b-79,62,'#ffba5059')
   }
   for(let a of [894,1580,2790,3090,4160,4740,5700]){
     const b=floor(a)-7;
     local(a,b,1,0,()=>{
       for(let j of [-1,1]){
         for(let l=0;l<3;l++)line('#892f31',3,j*5,l*2,j*(14+l*3),l*3-1,j*(17+l*3),7+l*3);
         let h=-10-4*sin(3*t+a);
         line('#a74334',4,j*8,0,j*18,h);oval(j*19,h,6,5,'#ff8752');
         oval(j*5,-7,3,4,ink)
       }
       oval(0,0,13,7,'#dd6243');oval(-3,-2,6,2,'#ffac6b')
     })
   }
   for(let a of [1010,1940,2900]){
     local(a,floor(a)-18,1,a===2900?-.15:.38,()=>{
       box(-34,-31,68,57,'#173343',5);box(-30,-27,60,49,'#755b46');
       for(let j of [-1,1])line('#a88861',6,-26,j*20,26,-j*20);
       box(-10,-7,20,13,'#ccb483');box(-7,-4,14,3,ink)
     })
   }
   if(cam+wide<3140||cam>5960)return;
   drawLaboratory();if(Cabin.outside)CabinArt.outside(c,Cabin.state,t);

 }
 // Coordinates in the side elevation are measured from the upper left of LAB 04.
 const lab={left:3750,roof:1330,scale:2.16};
 const steel='#182330';
 function plate(a,b,w,h,fill,r=2,edge=steel,weight=1.5){
   box(a,b,w,h,fill,r);
   c.strokeStyle=edge;c.lineWidth=weight;c.stroke()
 }
 function disk(a,b,r,fill,edge=steel,weight=1){
   oval(a,b,r,r,fill);c.lineWidth=weight;c.strokeStyle=edge;c.stroke()
 }
 function pipe(points,size=6){
   line('#101923',size+4,...points);
   line('#545f6b',size,...points)
 }
 function windowGlass(index){
   const light=c.createRadialGradient(-4,-4,2,0,0,24);
   light.addColorStop(0,'#ffefad');light.addColorStop(1,'#deb05a');
   disk(0,0,25,'#b39552',steel,1.8);
   disk(0,0,20.5,light,'#613f25');
   for(let n=0;n<8;n++)oval(23*cos(n*PI/4),23*sin(n*PI/4),1,1,'#59452d');
   c.save();c.beginPath();c.arc(0,0,20,0,2*PI);c.clip();
   const shade='#976035c9';
   if(index===0){
     for(let row of [-12,-1,10]){
       for(let j=-18;j<19;j+=5)box(j,row,3,7,shade);
       box(-20,row+7,40,1.8,shade)
     }
   }else if(index===1){
     line(shade,1,-5,-21,-5,-10);
     line(shade,0,-10,-6,-5,-11,0,-6);
     box(5,5,7,15,shade);
     for(let j=-2;j<=2;j++)oval(8+j*2,2,1.8,5,shade,j*.45)
   }else if(index===2){
     box(-11,-12,12,29,shade);box(1,-9,9,3,shade);box(9,-9,3,25,shade);
     oval(-5,-4,2.3,2.3,'#a1d280')
   }else if(index===3){
     oval(0,6,20,3.5,'#c37840');box(-20,-15,40,2,shade)
   }else{
     for(let i=-1;i<=1;i++)for(let j=-1;j<=0;j++)box(10*i-4,j*11,8,9,shade)
   }
   oval(-10,-9,2,9,'#fffde59c',.67);c.restore();
   glow(0,0,60,'#ffe59b47')
 }
 function searchLight(a,b,angle){
   local(a,b,1,angle,()=>{
     const beam=c.createLinearGradient(0,0,0,270);
     beam.addColorStop(0,'#daffffac');beam.addColorStop(1,'#8de7ff00');
     line(beam,0,-6,0,6,0,91,280,-91,280);
     plate(-9,-10,18,17,'#576674',3);
     plate(-8,3,16,5,'#e2f7eb',1);
     glow(0,7,32,'#b3f6ffb5')
   })
 }
 function drawLaboratory(){
   local(lab.left,lab.roof,lab.scale,0,()=>{
     const bed=a=>(floor(lab.left+a*lab.scale)-lab.roof)/lab.scale;
     const height=bed(0);
     line('#1b2630',6,437,-6,461,-680);
     c.save();c.setLineDash([8,11]);line('#b89d47',4,437,-6,461,-680);c.restore();
     c.beginPath();c.moveTo(115,-670);c.quadraticCurveTo(-19,-200,-48,231);
     c.strokeStyle='#182f45a6';c.lineWidth=1.2;c.stroke();
     for(const [a,b] of [[30,145],[348,558]]){
       line('#5a7180',4,a,189,b,bed(b)-4);
       line('#5a7180',4,b,189,a,bed(a)-4)
     }
     for(const a of [29,145,348,558,715]){
       plate(a-6,180,12,bed(a)-180,'#778693',0);
       plate(a-19,bed(a)-5,38,6,'#90999d',0);
       for(let j=0;j<7;j++)disk(a-4+8*sin(j*30),199+j*9,1.3,'#b0bec3','#4d646f',.5)
     }
     for(let j=0;j<6;j++)line('#879793',1,73,203+j*10,101,203+j*10);
     for(let a of [73,101])line('#879793',1,a,199,a,256);
     const hull=c.createLinearGradient(0,0,0,194);
     for(let [v,col] of [[0,'#9caeb9'],[.29,'#c2d0d0'],[.66,'#aebfc9'],[.86,'#8295a5'],[1,'#546574']])hull.addColorStop(v,col);
     c.beginPath();c.moveTo(155,0);c.lineTo(699,0);
     c.bezierCurveTo(772,0,779,186,699,186);c.lineTo(155,186);c.closePath();
     c.fillStyle=hull;c.fill();c.lineWidth=2;c.strokeStyle=steel;c.stroke();
     c.save();c.clip();
     for(let a=163;a<755;a+=73){
       line('#53657491',.7,a,0,a,186);
       for(let j=5;j<184;j+=9)disk(a+3,j,.85,'#d3d6ce','#677784',.5)
     }
     line('#7b8a93',.7,163,39,760,39);
     for(let a=165;a<752;a+=9)oval(a,42,1,1,'#647484');
     box(163,102,600,21,'#d3ad3e');
     for(let i=0;i<34;i++){
       let a=174+(137*i)%578;
       oval(a,109+i%12,2+i%4,2,'#644a2534');
       oval(a,18+(i*47)%138,8+i%14,5+i%7,'#3f544f0e',i);
       line('#57321945',1.1,a,185,a+6,177)
     }
     for(let j=0;j<29;j++)disk(604,43+2*j,1.8,'#b8c5c9','#647381',.5);
     c.restore();
     plate(0,9,166,188,hull,13);
     plate(21,39,74,56,'#94825d',8);
     plate(26,45,64,44,'#ddc38b',4,'#79623d');
     for(let j=0;j<3;j++)box(33+j*18,52,11,28+j%2*6,'#775331');
     line('#fff9cb66',4,33,76,49,47);
     plate(111,44,41,33,'#ecd594',6);
     box(124,59,4,14,'#946139');box(133,54,4,19,'#946139');
     glow(131,59,32,'#ffe6a458');
     label('LAB 04',129,107,16,'#48596b','center');
     plate(46,189,83,12,'#c1b88e',3);
     glow(87,201,48,'#f8f3c46a');
     for(let i=0;i<5;i++)local(250+103*i,82,1,0,()=>windowGlass(i));
     plate(488,117,49,39,'#b7c6cc',2);
     for(let a of [494,512,531])for(let b of [122,150])disk(a,b,2,'#768797');
     for(let j=0;j<21;j++)disk(487+2.5*j,116,1.6,'#b9c8d0','#5f6c80',.55);
     pipe([22,7,22,-10,671,-10,671,6],5);
     pipe([167,171,703,171],4);
     for(let i=0;i<7;i++){
       plate(67+93*i,-15,6,13,'#80919a',1);
       plate(194+82*i,166,5,10,'#8796a1',1)
     }
     for(let i=0;i<58;i++){
       const a=36+(i*97)%622;
       line('#60705a',.8,a,0,a+2*sin(i),-4-i%7);
       disk(174+(i*31)%525,175+3*sin(i),.9+i%2*.6,'#abb7bb','#46566a',.5)
     }
     plate(422,-17,29,19,'#8598a3',3);
     plate(430,-31,14,16,'#a5b1b5',2);
     disk(456,-26,7,'#98503b');line('#402e2b',1,450,-26,462,-26);
     pipe([610,4,610,-37],6);oval(610,-37,13,6,'#52616f');
     if(Cabin.outside){
       const s=Cabin.state,lights=Station.systems(s).lamp;
       if(!lights||s.red){
         for(let i=0;i<5;i++)disk(250+103*i,82,20,s.red&&lights?'#943934':'#24465a');
         box(27,46,62,42,'#183649db');box(112,46,38,30,'#183649db')
       }else{searchLight(11,11,.77);searchLight(747,79,-.79)}
     }else{searchLight(11,11,.77);searchLight(747,79,-.79)}
     plate(216,bed(240)-32,52,32,'#725d45',1);
     for(let i=0;i<3;i++)line('#342f2d',1,217,bed(240)-8-i*8,267,bed(240)-8-i*8);
     for(let a of [226,258])line('#2f3332',3,a,bed(240)-32,a,bed(240));
     // Sand-dwelling animals sit in front of the support feet.
     local(317,bed(317)+13,1,0,()=>{
       for(let j=-3;j<=3;j++){
         const end=j*12,drop=7+4*sin(t*1.8+j);
         line('#251f29',4,0,0,end*.5,drop*.3,end,drop);
         line('#a46955',2,0,0,end*.5,drop*.3,end,drop)
       }
       oval(0,-9,9,16,'#97594d');c.strokeStyle=steel;c.lineWidth=1;c.stroke();
       for(let j of [-1,1])disk(4*j,-3,2,'#e9d2ab')
     });
     for(let a of [-150,360,551,795]){
       const b=bed(a)+4;
       for(let j=0;j<5;j++){
         line('#1a262a',5,a+j*3,b,a+j*5-5,b-14+6*cos(j));
         line('#bfa576',3,a+j*3,b,a+j*5-5,b-14+6*cos(j))
       }
     }
     for(let i=0;i<10;i++){
       const a=490+i*9+35*sin(t*.63+i),b=212+16*sin(t*.93+i*23);
       local(a,b,cos(t*.63+i)>0?1:-1,0,()=>{
         line('#a2a184',0,-3,0,-8,-3,-8,3);
         oval(0,0,5,2.7,i%2?'#bbb04b':'#85a6a4');
         c.lineWidth=.8;c.strokeStyle=steel;c.stroke();oval(3,-.5,.7,.7,ink)
       })
     }
     plate(-95,height-32,39,24,'#536a74',1);
     for(let a=-94;a<-60;a+=5)line('#849899',.7,a,height-31,a+4,height-9);
     line('#899384',1,-56,height-23,-31,height-40,28,height-36)
   })
 }
 function labCollision(px,py,nx,ny){
   // The inflated outline accounts for the diver's head, feet and tank.
   function overlaps(a,b){
     const u=(a-lab.left)/lab.scale,v=(b-lab.roof)/lab.scale;
     if(u<-39||u>796||v< -61||v>237)return false;
     if(u<200)return v<237 && v> -53;
     if(u<=699)return v<226;
     return ((u-699)/97)**2+((v-93)/134)**2<1
   }
   const a=overlaps(nx,py)?px:nx;
   return {x:a,y:overlaps(a,ny)?py:ny}
 }
 function repairPanel(mid){
   box(0,0,VIEWW,621,'#100d12d9');
   box(mid-201,112,402,405,'#342b2b',12);
   label('应急呼吸器故障',mid,152,24,white,'center');
   label('剩余屏息 '+Math.ceil(air)+' 秒',mid,187,19,air<9?'#ff836e':gold,'center');
   local(mid,292,3.7,-.14,bottle);
   local(mid+54,245,2.4,repair===3?-.3:.48,()=>{
     oval(0,0,11,11,'#49312a');
     line('#b37a56',4,-14,0,14,0);line('#b37a56',4,0,-10,0,10)
   });
   const loose=repair===1?23:0;
   line('#322423',13,mid-87-loose,325,mid-51,354,mid+24,352,mid+77,321);
   line(repair>1?'#7e9581':'#a35743',6,mid-87-loose,325,mid-51,354,mid+24,352,mid+77,321);
   for(let i=0;i<13;i++)line('#a46b49',2,mid-71+i*11,272+i%4*9,mid-65+i*11,270+i%4*9);
   const steps=['接回脱落的软管','拧紧漏气的接头','打开供氧阀'];
   label(repair+' / 3   '+steps[repair-1],mid,419,21,white,'center');
   box(mid-130,447,260,60,'#704a35',7);
   label('按 E 或点击修理',mid,483,19,white,'center');
 }
 function frame(dt,landing=false){
   if(!frame.started){
     frame.started=true;entryHP=G.hp;if(!landing)harbor.start(true);reset(landing);
     if(!landing && location.hash==='#lab'){
       x=4160; y=1170; vx=vy=0;
       gear=true; wear=0; t=12; finish=1;
       zoom=.43; cam=x-VIEWW*.5/zoom; top=1510-310/zoom;
     }
     document.querySelector('#hud p').textContent='WASD / 拖动游泳 · 空格加速';
     cv.classList.remove('aiming')
   }
   c=ctx;t+=dt;harbor.advance(dt);
   G.flash=Math.max(0,G.flash-dt);
   let ax=+key.r-key.l,ay=+(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'));
   if(drag){ax=drag[0]/zoom+cam-x;ay=drag[1]/zoom+top-y;if(hypot(ax,ay)<18)ax=ay=0}
   if(Cabin.outside){
     remaining=Cabin.excursion(dt);if(G.state!=='sea')return;
     if(!G.hp){Station.finish(Cabin.state,'没能游回来','你在月池外遇到了走尸。');board();return}
   }
   if(gear&&action&&G.hp>0&&finish){
     if(byLadder()&&Math.abs(x-ladderX)<32){board();return}
     const q=marks.find(q=>q.id&&hypot(x-q.x,y-q.y)<151);
     if(q){touch(q);action=false;if(G.state!=='sea')return}
     else if(x>3080&&x<5800)headHome()
   }
   if(approach&&gear){
     if(byLadder()&&Math.abs(x-ladderX)<32){board();return}
     if(y<1818){ax=x>3590?-5100:Math.max(-60,3575-x);ay=1855-y;
       if(x>5475&&y>1220){ax=5580-x;ay=1900-y}
       else if(x>3595&&y>1250&&y<1815)ay=-1450;
     }else{ax=ladderX-x;ay=ladderY-y}
   }
   let len=hypot(ax,ay)||1, speed=gear?(keys.has('Space')?345:222):158;
   if(air>0&&G.hp>0){
     if(!gear)air=Math.max(0,air-dt);
     if(t>.34&&!repair&&!grabbed){
       const moving=!!(ax||ay);
       effort+=((moving?1:0)-effort)*dt*(moving?5.6:2.35);
       const surge=speed*(1-.17*cos(beat-.6));
       const dragRate=t<1.18?5.65:moving?5.7:3.1;
       vx+=(ax/len*surge-vx)*dt*dragRate;
       vy+=(ay/len*surge+sin(t*2)*7-vy)*dt*dragRate
     }
     const nextX=clamp(gear?x+vx*dt:Math.min(837,x+vx*dt),Cabin.outside?3020:72,6150);
     const nextY=clamp(y+vy*dt,Cabin.outside?940:t<.34?-85:90,floor(nextX)-85);
     if(Cabin.outside&&x<3026&&ax<0){tripNote='安全绳已放到尽头 · R 返回月池';tripUntil=t+2}
     if(Cabin.outside&&y<945&&ay<0){tripNote='驻站后上浮需先进入后舱减压';tripUntil=t+2}
     ({x,y}=labCollision(x,y,nextX,nextY));
     // Tuck before reversing instead of flipping the extended body in one frame.
     const targetSide=Math.abs(ax)>.01?Math.sign(ax):side;
     facing+=clamp(targetSide-facing,-dt*6.8,dt*6.8);
     if(facing*side<0)side=-side;
     angle+=((t<.76?0:atan2(vy,Math.abs(vx)+22))-angle)*dt*6;
     beat+=dt*(2.5+effort*4.3+Math.min(345,hypot(vx,vy))*.015);
     if(!gear&&!repair&&hypot(x-676,y-262)<79){
       repair=1;repairAt=t;action=false;drag=null;vx=vy=0
     }
     if(repair&&action&&t-repairAt>.32&&air>0){
       if(repair===3){repair=0;gear=true;wear=t}
       else {repair++;repairAt=t}
     }
     if(!repair&&t>1.7&&!grabbed&&t>=nextGrab){
       grabbed=harbor.grab(x,y);
       if(grabbed){grabAt=t;vx=vy=0;effort=0}
     }
     if(grabbed){
       if(Math.hypot(x-grabbed.x,y-grabbed.y-66)>125)grabbed=null;
       else if(t-grabAt>.62){
         G.hp=Math.max(0,G.hp-3500);G.flash=.55;nextGrab=t+1.35;
         vx=x<grabbed.x?-175:175;vy=175;grabbed=null
       }else{
         x+=(grabbed.x+(x<grabbed.x?-36:36)-x)*dt*5;
         y+=(grabbed.y+70-y)*dt*5;
       }
     }
     if(!finish&&gear&&x>3300&&y>965&&x<5680)finish=t;
   }
   action=false;
   if(!air||!G.hp){effort=Math.max(0,effort-dt*2);angle+=(1.1-angle)*dt*2}
   const follow=clamp(t*2,0,1);
   const watch=clamp((5.4-t)/1.6,0,1)*clamp((540-y)/160,0,1);
   const deep=clamp((y-520)/600,0,1);
   const overview=clamp((x-2030)/1050,0,1)*deep;
   const proximity=clamp((x-3160)/1120,0,1);
   const desired=1-.25*deep-overview*(.45-.15*proximity);
   zoom+=(desired-zoom)*(1-Math.exp(-dt*3));
   wide=VIEWW/zoom;high=621/zoom;
   const followX=x-wide*.36;
   const frameStation=overview*clamp(1-Math.abs(x-4520)/1420,0,1);
   const aimX=followX+(lab.left+378*lab.scale-wide*.5-followX)*frameStation;
   cam+=(aimX-Math.min(wide*.43,Math.max(0,aimX+295))*watch-cam)*dt*3.5*follow;
   cam=clamp(cam,x-wide+Math.min(108,wide*.25),x-Math.min(108,wide*.25));
   const center=y+overview*clamp(1510-y,-high*.24,high*.24);
   const viewY=clamp(center-high*.5,-175,1610);
   top+=(viewY+(Math.max(y-516,-332+100*clamp((t-1.95)/1.24,0,1))-viewY)*watch-top)*dt*5*follow;
   camX=CFG.deckEnd+cam;
   if(top<0){
     c.save();c.translate(0,-493-top);draw(true);c.restore()
   }
   c.save();c.lineCap=c.lineJoin='round';
   c.scale(zoom,zoom);c.translate(-cam,-top);
   c.save();c.beginPath();c.rect(cam,0,wide,top+high+10);c.clip();
   water();reef();landmark();creatures(dt);
   c.restore();if(top<180&&cam<900)harbor.render(c);diver(dt);
   if(t<.85){
     const u=t/.85;
     c.globalAlpha=1-u;
     for(let i=0;i<40;i++){
       const h=36+74*sin(i*79)**2;
       oval(91+sin(i)*u*154,-4*u*(1-u)*h,3+i%4,4+i%7,'#ffe5c7')
     }
     oval(91,1,142*u,6,'#fff1d6')
   }
   c.restore();
   grain();
   const shade=c.createRadialGradient(VIEWW*.5,310,110,VIEWW*.5,310,Math.hypot(VIEWW*.53,310));
   shade.addColorStop(0,'transparent');
   shade.addColorStop(1,(!gear&&air<9)||grabbed?'#54140ed9':'#09172a68');
   box(0,0,VIEWW,621,shade);
   drawHUD();
   marks=[];
   if(gear&&G.hp>0&&(finish||Cabin.outside)){
     const show=(a,b,title,id,w=135,raise=0)=>{
       let u=(a-cam)*zoom,v=(b-top)*zoom+raise;
       if(u<0||u>VIEWW||v<0||v>618)return;
       u=clamp(u,w/2+4,VIEWW-w/2-4);v=clamp(v,97,596);
       const close=id?hypot(x-a,y-b)<151:byLadder();
       marks.push({x:a,y:b,u,v,w,id});box(u-w/2,v-22,w,44,close?'#ffc560':'#0a1d2edd',7);
       label((close?'E  ':'')+title,u,v+6,15,close?ink:white,'center')
     };
     show(ladderX,ladderY,byLadder()?'爬进月池':approach?'正在靠近…':'游向入口','',134,54);
     if(Cabin.outside){
       show(4280,1850,'搜寻木箱','scrap',124,49);show(4710,1845,'鱼叉捕鱼','fish',124,49);
       show(4690,1153,'维护软管','fixhose');show(5160,1130,'检修电缆','fixcable');
       label(t<tripUntil?tripNote:'出舱余气 '+remaining.toFixed(1)+' 分钟  ·  R 导航返舱',VIEWW/2,47,16,remaining<8?'#ffb08a':white,'center');
     }
   }
   const mid=VIEWW/2,bw=Math.min(220,VIEWW*.62),left=VIEWW-bw-26;
   if(t<.6)return;
   box(left-4,48,bw+8,42,'rgba(45,30,35,.76)',7);
   label(Cabin.outside?'作业气瓶 · '+remaining.toFixed(1)+' 分':gear?'呼吸器 · 供氧正常':'屏息  '+Math.ceil(air)+' 秒',left+8,68,14,'#ffecc9');
   label((y/92.5).toFixed(1)+' m',left+bw-8,68,14,'#ffecc9','right');
   box(left+8,76,(bw-16)*(Cabin.outside?remaining/40:gear?1:air/24),5,gear?'#96c8bd':gold,2);
   c.save();c.shadowColor='#211724';c.shadowBlur=5;
   if(!air||!G.hp){
     label(air?'被丧尸拖住了':'屏息时间耗尽',mid,247,36,white,'center');
     label('按 R 回到入水点',mid,288,18,gold,'center')
   }else if(repair){
     repairPanel(mid);
   }else if(grabbed){
     label('被抓住了',mid,128,24,'#ffc6ad','center')
   }else if(finish){
     if(!Cabin.outside&&x>3150&&!approach&&!byLadder())label('LAB 04　·　按 E 沿左侧游到舱底梯口',mid,596,17,'#ffe9c9','center')
   }else{
     const dir=atan2((gear?1390:262)-y,(gear?3670:676)-x);
     local((x-cam)*zoom,(y-top)*zoom,zoom,dir,()=>line(gold,0,114,0,101,-7,104,0,101,7));
     let msg=t<3.9?'':!gear?'靠近黄色气瓶，检查呼吸器':t-wear<3?'面罩已密封 · 开始供氧':t-wear<7?'沿信标下潜，寻找灯光':'';
     if(msg)label(msg,mid,t<6?575:116,19,'#ffe9c9','center')
   }
   c.restore()
 }
 frame.depart=()=>{
   if(!frame.started){frame.started=true;entryHP=G.hp;harbor.start(true);reset()}
   gear=true;t=12;wear=0;finish=1;vx=vy=0;action=false;drag=null;keys.clear();approach=false;
   x=ladderX;y=1850;cam=x-VIEWW*.36/.45;top=1510-310/.45;zoom=.45;air=24;marks=[];tripUntil=0;
   document.querySelector('#hud p').textContent='WASD 游泳 · E 作业 · R 返舱'
 };
 frame.surface=()=>{
   c=ctx;cam=camX-CFG.deckEnd;top=-493;t=0;wide=VIEWW;high=621;
   c.save();c.translate(-cam,493);c.beginPath();c.rect(cam,0,VIEWW,128);c.clip();
   c.globalAlpha=clamp((T-G.takeoff)*2.6,0,1);
   water();c.restore()
 };
 return frame
})();
