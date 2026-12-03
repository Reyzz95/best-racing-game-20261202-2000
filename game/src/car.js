import { MAX_SPEED, ACCELERATION, BRAKING, clamp } from './config.js';
import { nearest, pointAt } from './track.js';
export function createCar(spec,index) {
  const p=pointAt(-45-Math.floor(index/2)*58,index%2?21:-21);
  return {...spec,index,x:p.x,y:p.y,angle:p.angle,vx:0,vy:0,speed:0,drift:0,near:nearest(p.x,p.y),previousS:p.s,progress:0,sectors:0,laps:0,lapTimes:[],lapStart:0,finished:false,offset:(index%2?1:-1)*(10+index*2)};
}
export function stepCar(car,control,dt,world) {
  let forward=car.vx*Math.cos(car.angle)+car.vy*Math.sin(car.angle);
  const abs=Math.abs(forward);
  car.angle+=control.steer*(2.5-1.1*clamp(abs/MAX_SPEED,0,1))*clamp(abs/38,0,1)*dt*(forward<0?-1:1);
  if(control.throttle)forward+=ACCELERATION*car.power*dt;
  if(control.brake)forward-=BRAKING*dt;
  if(!control.throttle&&!control.brake)forward*=Math.exp(-.32*dt);
  forward=clamp(forward,-65,MAX_SPEED*car.power);
  const lateral=-car.vx*Math.sin(car.angle)+car.vy*Math.cos(car.angle);
  const grip=control.handbrake?1.8:9;
  const slide=lateral*Math.exp(-grip*dt);
  car.vx=Math.cos(car.angle)*forward-Math.sin(car.angle)*slide;
  car.vy=Math.sin(car.angle)*forward+Math.cos(car.angle)*slide;
  car.drift=control.handbrake&&abs>85?1:Math.min(1,Math.abs(slide)/55);
  car.x+=car.vx*dt;car.y+=car.vy*dt;
  car.near=nearest(car.x,car.y);
  if(car.near.distance>48){car.vx*=Math.exp(-1.6*dt);car.vy*=Math.exp(-1.6*dt);if(world.tick%5===0)world.emit(car,'dust');}
  if(car.near.distance>94){const n=car.near;car.x=n.x+(car.x-n.x)*.94;car.y=n.y+(car.y-n.y)*.94;car.vx*=.65;car.vy*=.65;world.emit(car,'spark');}
  car.speed=Math.hypot(car.vx,car.vy);
  if(car.drift>.22&&car.speed>65&&car.near.distance<55){
    if(world.tick%3===0){world.skids.push({x:car.x,y:car.y,a:car.angle,life:1});world.emit(car,'smoke');}
  }
}
export function resolveCars(cars) {
  for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){
    const a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d>0&&d<25){const n=(25-d)/2;a.x-=dx/d*n;a.y-=dy/d*n;b.x+=dx/d*n;b.y+=dy/d*n;a.vx*=.985;b.vx*=.985;a.vy*=.985;b.vy*=.985;}
  }
}
