import { line,pointAt,trackLength,anchors } from './track.js';
import { position,formatTime } from './race.js';
import { clamp } from './config.js';
import { mulberry32 } from './random.js';
const C={ink:'#10262c',cream:'#fff0cc',muted:'#a8bbb7',teal:'#44ead4',orange:'#ff9c62'};
const scenery=document.createElement('canvas');scenery.width=1800;scenery.height=1100;
const g=scenery.getContext('2d');
function path(ctx,points=line,closed=true){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));if(closed)ctx.closePath();}
function text(ctx,value,x,y,size=16,color=C.cream,align='left',weight=500){ctx.fillStyle=color;ctx.font=`${weight} ${size}px "Trebuchet MS",Arial,sans-serif`;ctx.textAlign=align;ctx.fillText(value,x,y);}
function rect(ctx,x,y,w,h,fill,r=0){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function stroke(ctx,color,width,dash=[]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function buildScenery(){
 const rng=mulberry32(19);
 g.fillStyle='#455a44';g.fillRect(0,0,1800,1100);
 const sea=g.createLinearGradient(0,0,1450,650);sea.addColorStop(0,'#e6b487');sea.addColorStop(.4,'#598f91');sea.addColorStop(1,'#204f64');
 g.beginPath();g.moveTo(0,0);g.lineTo(1800,0);g.lineTo(1800,1100);g.lineTo(1640,1100);g.bezierCurveTo(1630,400,1530,70,1000,68);g.bezierCurveTo(600,25,300,150,0,160);g.closePath();g.fillStyle=sea;g.fill();stroke(g,'#c4b38a',42);stroke(g,'#ddd1a7',9);
 for(let i=0;i<180;i++){const x=rng()*1800,y=rng()*1000;if(y<70||x>1635){g.beginPath();g.moveTo(x,y);g.lineTo(x+20+rng()*60,y);stroke(g,'#d7e5cd30',2);}}
 for(let i=0;i<2000;i++){const x=rng()*1650,y=120+rng()*950;rect(g,x,y,1+rng()*3,1,'#b3b77520');}
 path(g);g.shadowColor='#172b2a';g.shadowBlur=15;stroke(g,'#243b32',126);g.shadowBlur=0;stroke(g,'#b2b18a',110);stroke(g,'#293b40',98);stroke(g,'#35474b',89);
 for(let i=0;i<line.length;i+=2){const p=line[i],q=line[(i+2)%line.length],turn=Math.abs(Math.atan2(Math.sin(q.angle-p.angle),Math.cos(q.angle-p.angle)));if(turn<.035)continue;
 for(const side of [-1,1]){const a=pointAt(p.s,side*49),b=pointAt(q.s,side*49);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);stroke(g,i%4?'#ebd9b6':'#d75943',8);}}
 for(const side of [-1,1]){path(g,line.map(p=>pointAt(p.s,side*42)));stroke(g,'#d8dbc2',1.5);}
 path(g);stroke(g,'#c9d6c42e',2,[16,23]);
 const start=pointAt(0);g.save();g.translate(start.x,start.y);g.rotate(start.angle);for(let x=-6;x<6;x+=6)for(let y=-48;y<48;y+=8)rect(g,x,y,6,8,(x/6+y/8)%2?'#15272c':'#f9ebce');g.restore();
 for(let i=0;i<6;i++){const p=pointAt(-45-Math.floor(i/2)*58,i%2?21:-21);g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.beginPath();g.moveTo(15,-13);g.lineTo(-16,-13);g.lineTo(-16,13);g.lineTo(15,13);stroke(g,'#cbd7c57a',1.5);g.restore();}
 rect(g,470,889,535,75,'#273b3d',5);rect(g,480,896,515,8,'#e0c591');
 for(let i=0;i<9;i++){rect(g,488+i*56,915,42,38,i===0?'#19a99e':'#41565a',3);text(g,String(i+1).padStart(2,'0'),508+i*56,940,14,'#e4d8b7','center');}
 rect(g,600,680,360,48,'#182e34',3);for(let y=0;y<4;y++)for(let x=0;x<65;x++)rect(g,607+x*5.4,686+y*8,3,4,['#e8c99a','#bf6c4a','#5da39b'][Math.floor(rng()*3)]);rect(g,591,668,378,9,'#e2af77',2);
 text(g,'SUNSET COAST MOTOR CLUB',778,657,14,'#d9c89a','center',700);
 for(let i=0;i<140;i++){const x=90+rng()*1430,y=140+rng()*770;let min=Infinity;for(const p of line)min=Math.min(min,Math.hypot(x-p.x,y-p.y));if(min<82||y>650&&x>430&&x<1040)continue;g.beginPath();g.ellipse(x+5,y+7,13,9,0,0,7);g.fillStyle='#1b332f65';g.fill();for(let j=0;j<3;j++){g.beginPath();g.arc(x+j*4-4,y-j*4,11-j,0,7);g.fillStyle=['#294c3c','#365d43','#52714c'][j];g.fill();}}
 for(const s of [.18,.28,.42,.66,.85]){const p=pointAt(s*trackLength,76);for(let i=0;i<7;i++){g.beginPath();g.arc(p.x+i*8,p.y,5,0,7);g.fillStyle=i%2?'#283738':'#c6c3a2';g.fill();}}
 text(g,'01  /  THE HOOK',1370,440,17,'#d6c79c','center',700);text(g,'02  /  SALT ESSES',870,310,17,'#bac9a1','center',700);text(g,'03  /  COASTAL SWEEP',335,125,17,'#f3d9ac','center',700);
 text(g,'D U S K L I N E',820,475,48,'#b7c59824','center',800);text(g,'COASTAL GRAND PRIX   •   3.9 KM',820,512,16,'#c7c8a05c','center',700);
 g.beginPath();g.arc(1475,70,35,0,7);g.fillStyle='#ffe0a2';g.fill();
 for(let i=0;i<12;i++)rect(g,1440-i*4,118+i*17,70+i*8,2,'#f9cf8b30');
 g.beginPath();g.moveTo(1680,380);g.lineTo(1680,324);g.lineTo(1710,380);g.closePath();g.fillStyle='#f8dbaf';g.fill();g.beginPath();g.moveTo(1666,385);g.lineTo(1715,385);g.lineTo(1703,394);g.lineTo(1672,394);g.closePath();g.fillStyle='#253d47';g.fill();
 rect(g,1514,236,16,51,'#f1d8ae');rect(g,1514,247,16,10,'#c76549');rect(g,1510,229,24,10,'#233c40');
}
buildScenery();
export function drawCar(ctx,car,player=false){
 ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.angle);
 ctx.shadowColor='#091d25aa';ctx.shadowBlur=6;ctx.shadowOffsetY=4;
 for(const x of [-12,11])for(const y of [-12,9])rect(ctx,x-4,y-3,10,6,'#0d2028',2);
 const nose=[25,32,23,21,29,28][car.shape],front=[5,4,8,9,3,11][car.shape],rear=[9,11,7,10,12,8][car.shape];
 ctx.beginPath();ctx.moveTo(nose,-front);ctx.lineTo(10,-front-rear*.35);ctx.lineTo(-15,-rear);ctx.lineTo(-21,0);ctx.lineTo(-15,rear);ctx.lineTo(10,front+rear*.35);ctx.lineTo(nose,front);ctx.closePath();ctx.fillStyle=car.color;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 const wing=[18,25,15,22,20,28][car.shape];rect(ctx,-21,-wing/2,5,wing,'#14292f',2);rect(ctx,-20,-wing/2+1,2,wing-2,car.color);
 rect(ctx,nose-7,-front-3,4,front*2+6,car.color,1);
 const glassX=[-6,-5,-8,-4,-2,-7][car.shape],glassW=[16,17,14,14,17,12][car.shape];
 rect(ctx,glassX,-6,glassW,12,'#102b38',car.shape===2?2:4);rect(ctx,glassX+glassW*.58,-4,4,8,'#badfd7a0',2);
 if(car.shape===1||car.shape===3){rect(ctx,-10,-13,11,3,'#182d32',1);rect(ctx,-10,10,11,3,'#182d32',1);}
 if(car.shape===2||car.shape===5){rect(ctx,-24,-5,4,10,'#172a30',1);}
 rect(ctx,11,-2,9,4,'#f6ead7');rect(ctx,-15,-7,4,14,'#ffffff25');
 ctx.save();ctx.rotate(Math.PI/2);text(ctx,car.number,0,15,10,'#10262c','center',900);ctx.restore();
 rect(ctx,-21,-9,2,5,'#ffb164');rect(ctx,-21,4,2,5,'#ffb164');
 if(player){ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(-6,-38);ctx.lineTo(6,-38);ctx.closePath();ctx.fillStyle=C.teal;ctx.fill();}
 ctx.restore();
}
function drawMinimap(ctx,world){
 rect(ctx,1064,26,188,128,'#0d262cdd',12);text(ctx,'SUNSET COAST',1080,48,11,C.muted,'left',700);
 ctx.save();ctx.translate(1074,51);ctx.scale(.106,.098);path(ctx);stroke(ctx,'#a9c5b4',22);const p=pointAt(0);rect(ctx,p.x-8,p.y-40,16,80,C.cream);
 for(const c of [...world.cars].reverse()){ctx.beginPath();ctx.arc(c.x,c.y,c.index===0?36:28,0,7);ctx.fillStyle=c.color;ctx.fill();if(c.index===0){ctx.strokeStyle='#fff4cb';ctx.lineWidth=8;ctx.stroke();}}ctx.restore();
}
function button(ctx,buttons,label,x,y,w,action,primary=false){rect(ctx,x,y,w,44,primary?C.teal:'#253e45',6);text(ctx,label,x+w/2,y+28,15,primary?C.ink:C.cream,'center',800);buttons.push({x,y,w,h:44,action});}
function drawHud(ctx,w,buttons,muted){
 const player=w.cars[0];rect(ctx,28,25,214,105,'#10282ddd',10);rect(ctx,28,25,5,105,C.teal,2);
 text(ctx,'LAP',47,50,12,C.muted,'left',800);text(ctx,`${Math.min(3,player.laps+1)} / 3`,47,89,38,C.cream,'left',800);text(ctx,`P${position(w)} / 6`,166,89,24,C.teal,'center',800);text(ctx,'DUSKLINE GP  /  COASTAL GRAND PRIX',270,44,14,C.cream,'left',800);
 text(ctx,`RACE  ${formatTime(w.time)}`,270,68,15,C.muted);text(ctx,`LAST  ${formatTime(player.lapTimes.at(-1))}     BEST  ${formatTime(w.best)}`,270,90,13,C.muted);
 drawMinimap(ctx,w);
 rect(ctx,1052,580,200,112,'#10282de8',12);text(ctx,Math.round(player.speed*.84).toString().padStart(3,'0'),1071,644,57,C.cream,'left',800);text(ctx,'KM/H',1229,641,12,C.muted,'right',700);
 for(let i=0;i<23;i++)rect(ctx,1072+i*7,660,4,12,i<player.speed/14?(i>18?C.orange:C.teal):'#426064',1);
 text(ctx,player.drift>.25?'DRIFT  /  HOLD THE LINE':'COMET  #7',1072,686,11,player.drift>.25?C.orange:C.muted,'left',800);
 rect(ctx,28,635,392,57,'#10282ddd',9);text(ctx,'↑ ↓  THROTTLE / BRAKE     ← →  STEER',44,657,12,C.cream,'left',700);text(ctx,'SPACE  DRIFT     P  PAUSE     R  RESTART',44,678,12,C.muted);
 text(ctx,'DUSKLINE  /  SUNSET COAST',640,697,11,'#e3cf9b','center',700);
 button(ctx,buttons,muted?'SOUND OFF':'SOUND ON',1140,166,112,'mute');
 if(w.lapFlash>0){rect(ctx,468,120,344,52,'#10282ded',10);text(ctx,`LAP ${player.laps} COMPLETE · ${formatTime(player.lapTimes.at(-1))}`,640,153,19,C.teal,'center',800);}
}
export function render(ctx,w,muted=false){
 const buttons=[],p=w.cars[0];ctx.clearRect(0,0,1280,720);
 const zoom=w.screen==='race'?.695-clamp(p.speed/330,0,1)*.025:.69;
 const cx=810+clamp((p.x-810)*.17+Math.cos(p.angle)*p.speed*.08,-190,190),cy=510+clamp((p.y-510)*.14+Math.sin(p.angle)*p.speed*.05,-75,75);
 ctx.save();ctx.translate(640,354);ctx.scale(zoom,zoom);ctx.translate(-cx,-cy);ctx.drawImage(scenery,0,0);
 for(const s of w.skids){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.beginPath();ctx.moveTo(-12,-10);ctx.lineTo(3,-10);ctx.moveTo(-12,10);ctx.lineTo(3,10);stroke(ctx,'#101e24a0',2.5);ctx.restore();}
 for(const c of [...w.cars].sort((a,b)=>a.y-b.y))drawCar(ctx,c,c.index===0);
 for(const f of w.particles){ctx.globalAlpha=f.life*(f.kind==='spark'?1:.45);ctx.fillStyle=f.kind==='spark'?'#ffcd79':f.kind==='dust'?'#d7bd85':'#e5e3d3';ctx.beginPath();ctx.arc(f.x,f.y,f.size*(2-f.life),0,7);ctx.fill();}ctx.globalAlpha=1;
 const start=pointAt(0);rect(ctx,start.x-6,start.y-77,12,16,'#e6d7b5');rect(ctx,start.x-6,start.y+61,12,16,'#e6d7b5');
 ctx.restore();
 const shade=ctx.createLinearGradient(0,0,0,720);shade.addColorStop(0,'#071e273a');shade.addColorStop(.3,'#071e2700');shade.addColorStop(1,'#071e2730');ctx.fillStyle=shade;ctx.fillRect(0,0,1280,720);
 drawHud(ctx,w,buttons,muted);
 if(w.screen==='countdown'){
  rect(ctx,458,132,364,130,'#10282def',12);const lights=Math.ceil(w.countdown);for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(590+i*50,168,15,0,7);ctx.fillStyle=i<lights?'#f46c50':'#36474a';ctx.shadowColor='#ff7554';ctx.shadowBlur=i<lights?16:0;ctx.fill();ctx.shadowBlur=0;}
  text(ctx,w.countdown<.8?'GO':String(Math.min(3,lights)),640,242,60,w.countdown<.8?C.teal:C.cream,'center',900);text(ctx,'BUILD YOUR MOMENTUM',640,292,15,C.cream,'center',700);
 }
 if(w.screen==='title'){
  const grad=ctx.createLinearGradient(0,0,900,0);grad.addColorStop(0,'#0c252bf5');grad.addColorStop(.7,'#10282de8');grad.addColorStop(1,'#10282d00');ctx.fillStyle=grad;ctx.fillRect(0,0,940,720);
  text(ctx,'S U N S E T   C O A S T   /   0 1',64,175,15,C.orange,'left',700);text(ctx,'DUSKLINE',59,265,90,C.cream,'left',900);text(ctx,'GP',61,350,90,C.teal,'left',900);text(ctx,'CHASE THE LAST LIGHT.',66,397,23,C.cream,'left',700);text(ctx,'Six rivals. Three laps. One ribbon of coast.',66,430,17,C.muted);
  button(ctx,buttons,'START RACE  →',66,466,220,'confirm',true);text(ctx,'Press Enter or click Start',66,539,16,C.cream);text(ctx,'WASD / ARROWS  Drive    SPACE  Handbrake',66,574,14,C.muted);text(ctx,`PERSONAL BEST  ${formatTime(w.best)}`,66,605,14,C.orange,'left',700);
 }
 if(w.screen==='pause'||w.screen==='results'){
  ctx.fillStyle='#092129bb';ctx.fillRect(0,0,1280,720);rect(ctx,390,110,500,500,'#102b32f5',18);rect(ctx,414,132,452,3,C.teal);
  if(w.screen==='pause'){text(ctx,'TAKE A BREATHER',640,215,32,C.cream,'center',800);text(ctx,'The coast can wait.',640,258,18,C.muted,'center');button(ctx,buttons,'RESUME  →',498,320,284,'pause',true);button(ctx,buttons,'RESTART',498,380,284,'restart');}
  else {text(ctx,'CHECKERED FLAG',640,174,16,C.orange,'center',800);text(ctx,`P${w.finishPosition} / 6`,640,244,64,C.cream,'center',900);text(ctx,`COMET #7   ·   ${formatTime(w.time)}`,640,282,19,C.teal,'center',800);
   p.lapTimes.forEach((lap,i)=>{text(ctx,`LAP 0${i+1}`,442,337+i*42,16,C.muted);text(ctx,formatTime(lap),835,337+i*42,21,C.cream,'right',700);});text(ctx,`BEST LAP  ${formatTime(Math.min(...p.lapTimes))}`,640,475,16,C.orange,'center',700);button(ctx,buttons,'RACE AGAIN  →',498,509,284,'restart',true);text(ctx,'R / ENTER  Restart',640,584,13,C.muted,'center');}
 }
 return buttons;
}
