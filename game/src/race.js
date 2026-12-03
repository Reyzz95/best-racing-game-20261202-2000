import { CAR_SPECS,LAPS,STEP } from './config.js';
import { createCar,stepCar,resolveCars } from './car.js';
import { driveRacingLine } from './ai.js';
import { trackLength } from './track.js';
import { mulberry32 } from './random.js';
export function createRace(seed=7) {
  const rng=mulberry32(seed);
  const world={cars:CAR_SPECS.map(createCar),rng,time:0,tick:0,countdown:3.8,screen:'title',skids:[],particles:[],best:0,lapFlash:0};
  try{world.best=Number(localStorage.getItem('duskline-best'))||0;}catch{}
  world.emit=(car,kind)=>{for(let i=0;i<(kind==='spark'?6:2);i++)world.particles.push({x:car.x-Math.cos(car.angle)*18,y:car.y-Math.sin(car.angle)*18,vx:(rng()-.5)*35-car.vx*.12,vy:(rng()-.5)*35-car.vy*.12,life:1,size:kind==='spark'?2:5+rng()*6,kind});};
  return world;
}
export function updateRace(world,dt,input,autopilot=false) {
  if(world.screen==='title'||world.screen==='pause'||world.screen==='results')return;
  world.tick++;
  if(world.countdown>0){world.countdown-=dt;return;}
  world.screen='race';world.time+=dt;world.lapFlash=Math.max(0,world.lapFlash-dt);
  for(const car of world.cars){stepCar(car,car.index===0&&!autopilot?input:driveRacingLine(car,world,autopilot&&car.index===0),dt,world);validateProgress(car,world);}
  resolveCars(world.cars);
  for(const p of world.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*.85;}world.particles=world.particles.filter(p=>p.life>0);
  if(world.skids.length>2200)world.skids.splice(0,world.skids.length-2200);
}
export function validateProgress(car,world) {
  const s=car.near.s;let delta=s-car.previousS;
  if(delta>trackLength/2)delta-=trackLength;if(delta<-trackLength/2)delta+=trackLength;
  car.progress+=delta;car.previousS=s;
  const sector=Math.floor(s/trackLength*4);
  if(sector===1&&car.sectors===0)car.sectors=1;
  if(sector===2&&car.sectors===1)car.sectors=2;
  if(sector===3&&car.sectors===2)car.sectors=3;
  if(sector===0&&car.sectors===3&&delta>0){
    car.sectors=0;car.laps++;const lap=world.time-car.lapStart;car.lapTimes.push(lap);car.lapStart=world.time;
    if(car.index===0){world.lapFlash=2;if(!world.best||lap<world.best){world.best=lap;try{localStorage.setItem('duskline-best',String(lap));}catch{}}}
    if(car.laps>=LAPS){car.finished=true;if(car.index===0){world.screen='results';world.finishPosition=position(world);}}
  }
}
export function position(world){return 1+world.cars.filter(c=>c.index!==0&&c.progress>world.cars[0].progress).length;}
export function formatTime(t){if(!t)return '—';const m=Math.floor(t/60);return `${m}:${(t%60).toFixed(2).padStart(5,'0')}`;}
export { STEP };
