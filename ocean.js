// Reuse the original head and coat, with independently animated joints.
function drawSlackZombie(ctx, zombie, reach, floating) {
  const atlas = ZSPR[zombie.spr].frames[7];
  const tick = T * 2.4 + zombie.phase * 7;
  const sway = Math.sin(tick);
  ctx.save();
  ctx.translate(0, -99);
  function limb(points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const joint of points.slice(1)) ctx.lineTo(...joint);
    ctx.strokeStyle = '#302525';
    ctx.lineWidth = width + 3;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    const foot = side * 14 + (floating ? sway * side * 9 : 0);
    limb([[side*7,20],[side*11+4,54],[foot,94],[foot+8,96]], '#514238', 5);
  }
  const w = atlas.width, h = atlas.height;
  const scale = 198 / h;
  const slap = offset => floating ? Math.sin(tick*2.1+offset) : -1;
  function arm(side, offset) {
    const stroke=slap(offset);
    const elbowX=side*(floating?33:13), elbowY=floating?-22:-3;
    const handX=elbowX+side*(floating?14:3)+reach*26;
    const handY=elbowY+(floating?-16-18*stroke:25)+reach*30;
    limb([[side*10,-35],[elbowX,elbowY],[handX,handY]], '#55776a', 9);
  }
  ctx.rotate(.035*sway);
  arm(-1,1.65);
  ctx.fillStyle='#405d55';
  ctx.strokeStyle='#2c2927';
  ctx.lineWidth=3;
  ctx.beginPath();
  ctx.roundRect(-16,-40,32,69,7);
  ctx.fill();ctx.stroke();
  ctx.strokeStyle='#789286';
  ctx.strokeRect(-10,7,9,12);
  arm(1,0);
  // Keep the full source width and identical X/Y scale, including hair.
  ctx.drawImage(atlas,0,0,w,h*.285,-w*scale*.48,-99,w*scale,h*.285*scale);
  ctx.restore();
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
        const level=44+6*Math.sin(2.65*u+p)+3*Math.sin(5*u+p);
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
      const cycle=(u*(.94+z.phase*.44)+phase+.073*Math.sin(3*u+phase))%1;
      const fi=4;
      const im=ZSPR[z.spr].frames[fi],h=198*z.s,w=im.width/im.height*h;
      function body(){
        c.save();c.translate(x,y);c.rotate(angle);
        if (b.impact) {
          c.scale(z.s,z.s);c.translate(0,99);
          drawSlackZombie(c,z,b.grabSince ? Math.sin(Math.min(1,(elapsed-b.grabSince)/.62)*Math.PI*.78) : 0,true);
        } else c.drawImage(im,-w*.5,-h*.5,w,h);
        c.restore()
      }
      if(!b.impact&&y<-115){body();continue}
      c.save();c.beginPath();c.rect(-300,-500,1500,500);c.clip();body();c.restore();
      c.save();c.beginPath();c.rect(-300,0,1500,400);c.clip();
      c.globalAlpha=.55;c.translate(2*Math.sin(elapsed*7+phase),0);body();c.restore();
      if(!b.impact)continue;
      const splash=u<.68;
      const f=splash?u/.68:Math.max(0,(cycle-.32)/.68);
      const a=splash?b.hitX:x+z.s*(49*Math.cos(angle)+25*Math.sin(angle));
      c.save();c.lineWidth=2;
      c.strokeStyle='#ffdabaaa';c.beginPath();c.ellipse(x,1,43+8*Math.sin(u*6),4,0,0,Math.PI*2);c.stroke();
      if(f>0){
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
    if(target) target.grabSince=elapsed;
    return target
  }
  return {start,restart,advance,render,grab, get crowd(){return cast}}
})();
// 海港水下区域 · canvas units are 70 px per metre
const ocean=(()=>{
 const {sin,cos,hypot,atan2,PI}=Math, keys=new Set();
 let repair=0, repairAt=0, action=false, grabbed=null, grabAt=0, nextGrab=0;
 let facing=1,effort=0, x,y,vx,vy,side,angle,t,beat,air,gear,finish,drag,cam,top,wear;
 const floor=x=>495+Math.min(1350,Math.max(0,(x-920)*.54))+21*sin(x*.009)+9*sin(x*.024);
 let entryHP;
 function reset(landing=false){
   x=landing?P.x-CFG.deckEnd:92;y=landing?P.y-563:-70;vx=148;vy=590;repair=repairAt=grabAt=nextGrab=0;action=false;grabbed=null;G.hp=entryHP;side=facing=1;angle=0;effort=0;breath.length=0;t=beat=0;air=24;gear=false;finish=wear=0;drag=null;cam=landing?camX-CFG.deckEnd:x-VIEWW*.68;top=-493;
 }
 addEventListener('keydown',e=>{
   keys.add(e.code);
   if(e.code==="KeyE"&&!e.repeat)action=true;
   if(G.state==='sea' && e.code==='KeyR'&&!e.repeat){harbor.restart();reset()}
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',()=>{keys.clear();drag=null});
 function steer(e){if(G.state==='sea'&&!repair) drag=[e.clientX/SC,e.clientY/SC]}
 addEventListener('pointerdown',e=>{
   if(G.state==='sea'&&repair){
     if(Math.abs(e.clientX/SC-VIEWW/2)<130&&Math.abs(e.clientY/SC-477)<35) action=true;
   }else steer(e)
 });
 addEventListener('pointermove',e=>{if(drag)steer(e)});
 for(const name of ['pointerup','pointercancel'])addEventListener(name,()=>drag=null);
 let seed=168;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const array=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const plants=array(203,i=>[i*24-300,18+rand()**2*146,rand(),rand()]);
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
   const g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');oval(a,b,r,r,g)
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
   let g=c.createLinearGradient(0,-40,0,1760);
   ['#686477','#496a7d','#30576d','#233d56','#15283d'].forEach((v,i)=>g.addColorStop([0,.19,.44,.72,1][i],v));
   box(cam,top,VIEWW,621,g);
   for(let i=-3;i<20;i++){
     let a=i*256+cam*.22+32*sin(t*.32+i);
     for(let j of [0,1,3]){
       let b=a+j*29;
       line('#ffddb810',0,b,0,b+15+j*18,0,b+770+j*60,1800,b+590,1800)
     }
   }
   for(let i=0;i<2;i++){
     let p=[];
     for(let a=-50;a<VIEWW+80;a+=40){
       let q=a+cam*(.3+.17*i);
       p.push(cam+a,Math.max(214,top+405)+i*82+65*sin(q*.006+i)+31*sin(q*.019)+16*sin(q*.05))
     }
     line(i?'#17233961':'#4337514d',0,...p,cam+VIEWW+100,Math.max(500,top+650),cam-60,Math.max(500,top+650))
   }
   for(let [a,b,s] of dust)oval(cam+((a*VIEWW+VIEWW*10-cam*s*.7+18*sin(t*s))%VIEWW),top+((b*621+6210-top*.6-t*5*s)%621+621)%621,.5+s,.5+s,'#dbfff64a');
   // Continue the original wooden supports below the same waterline.
   for(let i=60;i<=70;i++){
     let a=17.5+i*CFG.legGap-CFG.deckEnd;
     box(a-8,0,16,540,'#302b39');box(a-6,0,12,540,'#675055');
     for(let j=0;j<12;j++)line('#392f3c',1,a+sin(j)*6,40*j,a+cos(j)*6,40*j+30);
     for(let h of [75,351]){box(a-15,h,30,14,'#362f38',2);oval(a,h+6,3,3,'#ad8565')}
     if(i<70)for(let j of [1,-1]){
       let yy=j===1?16:288;
       line('#362b37',13,a,yy,a+148,304-yy);line('#644d4f',8,a,yy,a+148,304-yy)
     }
   }
   if(top<100){
     for(let i=-1;i<VIEWW/57+1;i++)oval(cam+i*57,1+3*sin(i+t),45,3,'#ffe1ba91');
   }
 }
 function reef(){
   for(let [dy,color] of [[-3,'#313040'],[0,'#bcab8e'],[8,'#827769'],[39,'#504c51'],[95,'#282b3d']]){
     let p=[];
     for(let a=Math.floor(cam/12)*12-12;a<cam+VIEWW+24;a+=12)p.push(a,floor(a)+dy+sin(a*1.7)*dy*.16);
     line(color,0,...p,cam+VIEWW+30,2100,cam-24,2100)
   }
   for(let i=0;i<43;i++){
     let a=Math.floor(cam/30)*30+i*30;
     let b=floor(a)+10+5*sin(t+a);
     line('#e2ffd644',1.5,a,b,a+14,b+5*sin(t+i),a+30,floor(a+30)+12);
   }
   for(let [a,h,s,r] of plants){
     if(a<cam-90||a>cam+VIEWW+90)continue;
     let b=floor(a)+13;
     oval(a,b+34*r,11+25*s,5+10*r,'#322e39');
     oval(a-1,b+33*r,9+24*s,3+9*r,'#756e6a');
     oval(a-3,b+28*r,6+17*s,1+4*r,'#a39884');
     if(s<.38){
       for(let j=-2;j<=2;j++){
         let l=h*(1-Math.abs(j)*.21),z=a+10*j+sin(t*1.3+a)*l*.11;
         c.beginPath();c.moveTo(a,b);
         c.bezierCurveTo(a-7,b-l*.4,z-10,b-l*.55,z+6,b-l);
         c.bezierCurveTo(z-1,b-l*.6,a+14,b-l*.3,a+4,b);
         c.fillStyle=j%2?'#486153':'#798459';c.fill();
         c.strokeStyle='#303b38';c.lineWidth=1.8;c.stroke();
         line('#b2aa7288',1.4,a+2,b,a+1,b-l*.31,z-1,b-l*.65)
       }
     }else if(s>.88){
       for(let j=-2;j<=2;j++){
         let end=a+j*11,d=b-27-r*28+Math.abs(j)*9;
         line('#533b41',9,a,b,end,d+10,end,d);
         line('#c37157',5,a,b,end,d+10,end,d);line('#e9976d',3,end,d+10,end+6,d+4)
       }
     }
   }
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
     if(a<cam-40||a>cam+VIEWW+40||b>floor(a)-18)continue;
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
   // Pier rescue station hangs from a mooring chain.
   line('#392c31',5,676,0,676,490);
   for(let j=0;j<40;j++)oval(676,j*12,3,5,'#a78361');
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
   for(let a of [894,1580,2790,3090]){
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
   if(cam+VIEWW<3550||cam>4800)return;
   drawLaboratory();

 }
 // Modules share the same solid envelope. Piles and braces sit in the background.
 const lab={left:3750,right:4550,roof:1330,keel:1545};
 function drawLaboratory(){
   const {left,right,roof,keel}=lab;
   line('#233441',5,4148,0,4148,roof+12);
   for(let a of [3810,4020,4250,4470]){
     line('#202e39',18,a,keel,a+12,floor(a));
     line('#697573',5,a+2,keel,a+13,floor(a)-12);
     box(a-15,floor(a)-19,58,23,'#455156',4);
   }
   for(let a of [3820,4030,4260]){
     line('#364955',8,a,keel+12,a+185,keel+174,a+185,keel+12,a,keel+174);
   }
   const hull=c.createLinearGradient(0,roof,0,keel);
   hull.addColorStop(0,'#b9c3bd');hull.addColorStop(.38,'#889c9f');
   hull.addColorStop(.8,'#586c76');hull.addColorStop(1,'#303e4d');
   box(left,roof,right-left,keel-roof,'#172a39',65);
   box(left+5,roof+5,right-left-10,keel-roof-10,hull,60);
   c.save();c.beginPath();c.roundRect(left+5,roof+5,right-left-10,keel-roof-10,60);c.clip();
   box(left,1450,right-left,22,'#9d7e46');
   for(let a of [3905,4059,4250,4420]){
     box(a,roof,8,keel-roof,'#334750');
     box(a+8,roof+7,3,keel-roof-14,'#b7c4b6');
     for(let b=1357;b<1533;b+=24)oval(a+4,b,2,2,'#c0afa0');
   }
   for(let i=0;i<130;i++){
     let a=left+12+(i*97)%773,b=roof+11+(i*53)%193;
     line(i%3?'#6d463a7d':'#c3be9f75',1+i%3,a,b,a+4+i%12,b+2);
   }
   c.restore();
   box(3787,1371,105,130,'#354a53',10);
   box(3794,1378,91,116,'#677b80',7);
   box(3810,1393,57,34,'#243b44',6);
   box(3815,1398,47,24,'#ac9862',4);
   label('07',3838,1417,16,'#322c28','center');
   oval(3869,1462,6,6,'#c5a16a');
   for(let i=0;i<5;i++){
     const a=3980+i*113;
     oval(a,1421,33,33,'#33434a');oval(a,1421,28,28,'#887042');
     oval(a,1421,22,22,i===3?'#323e42':'#eec77b');
     if(i!==3)glow(a,1421,102,'#ffd48768');
     for(let j=0;j<8;j++)oval(a+26*cos(j*PI/4),1421+26*sin(j*PI/4),1.8,1.8,'#e0c18a');
   }
   line('#263845',12,3880,roof+2,3880,roof-23,4395,roof-23,4395,roof+2);
   for(let a=3940;a<4395;a+=91)line('#5d7478',5,a,roof-23,a,roof);
   box(4136,roof-43,23,41,'#425762',4);
   glow(4148,roof-39,35,'#d1764a80');
 }
 function labCollision(px,py,nx,ny){
   const inside=(a,b)=>a>lab.left-43&&a<lab.right+43&&b>lab.roof-43&&b<lab.keel+43;
   return {x:inside(nx,py)?px:nx,y:inside(inside(nx,py)?px:nx,ny)?py:ny};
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
     document.querySelector('#hud p').textContent='WASD / 拖动游泳 · 空格加速';
     cv.classList.remove('aiming')
   }
   c=ctx;t+=dt;harbor.advance(dt);
   G.flash=Math.max(0,G.flash-dt);
   let ax=+key.r-key.l,ay=+(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'));
   if(drag){ax=drag[0]+cam-x;ay=drag[1]+top-y;if(hypot(ax,ay)<18)ax=ay=0}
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
     const nextX=Math.max(72,gear?x+vx*dt:Math.min(837,x+vx*dt));
     const nextY=clamp(y+vy*dt,t<.34?-85:90,floor(nextX)-85);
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
     if(!finish&&gear&&x>3500&&y>1170)finish=t;
   }
   action=false;
   if(!air||!G.hp){effort=Math.max(0,effort-dt*2);angle+=(1.1-angle)*dt*2}
   const follow=clamp(t*2,0,1);
   const watch=clamp((5.4-t)/1.6,0,1)*clamp((540-y)/160,0,1);
   const aimX=x-VIEWW*(finish && x>3300 ? .21 : .36);
   cam+=(aimX-Math.min(VIEWW*.43,Math.max(0,aimX+295))*watch-cam)*dt*3.5*follow;
   cam=Math.max(cam,x-VIEWW+108);
   const viewY=clamp(y-314,-175,1460);
   top+=(viewY+(Math.max(y-516,-332+100*clamp((t-1.95)/1.24,0,1))-viewY)*watch-top)*dt*5*follow;
   camX=CFG.deckEnd+cam;
   if(top<0){
     c.save();c.translate(0,-493-top);draw(true);c.restore()
   }
   c.save();c.lineCap=c.lineJoin='round';
   c.translate(-cam,-top);
   c.save();c.beginPath();c.rect(cam,0,VIEWW,2100);c.clip();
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
   const shade=c.createRadialGradient(VIEWW*.5,310,110,VIEWW*.5,310,Math.hypot(VIEWW*.53,310));
   shade.addColorStop(0,'transparent');
   shade.addColorStop(1,(!gear&&air<9)||grabbed?'#54140ed9':'#100b10bd');
   box(0,0,VIEWW,621,shade);
   drawHUD();
   const mid=VIEWW/2,bw=Math.min(220,VIEWW*.62),left=VIEWW-bw-26;
   if(t<.6)return;
   box(left-4,48,bw+8,42,'rgba(45,30,35,.76)',7);
   label(gear?'呼吸器 · 供氧正常':'屏息  '+Math.ceil(air)+' 秒',left+8,68,14,'#ffecc9');
   label((y/70).toFixed(1)+' m',left+bw-8,68,14,'#ffecc9','right');
   box(left+8,76,(bw-16)*(gear?1:air/24),5,gear?'#96c8bd':gold,2);
   c.save();c.shadowColor='#211724';c.shadowBlur=5;
   if(!air||!G.hp){
     label(air?'被丧尸拖住了':'屏息时间耗尽',mid,247,36,white,'center');
     label('按 R 回到入水点',mid,288,18,gold,'center')
   }else if(repair){
     repairPanel(mid);
   }else if(grabbed){
     label('被抓住了',mid,128,24,'#ffc6ad','center')
   }else if(finish){
     if(t-finish<7 && x>3250)label('发现废弃海底实验室',mid,126,24,'#ffe9c9','center')
   }else{
     const dir=atan2((gear?1390:262)-y,(gear?3670:676)-x);
     local(x-cam,y-top,1,dir,()=>line(gold,0,114,0,101,-7,104,0,101,7));
     let msg=t<3.9?'':!gear?'靠近黄色气瓶，检查呼吸器':t-wear<3?'面罩已密封 · 开始供氧':t-wear<7?'沿信标下潜，寻找灯光':'';
     if(msg)label(msg,mid,t<6?575:116,19,'#ffe9c9','center')
   }
   c.restore()
 }
 frame.surface=()=>{
   c=ctx;cam=camX-CFG.deckEnd;top=-493;t=0;
   c.save();c.translate(-cam,493);c.beginPath();c.rect(cam,0,VIEWW,128);c.clip();
   c.globalAlpha=clamp((T-G.takeoff)*2.6,0,1);
   water();c.restore()
 };
 return frame
})();
