import { pointAt, trackLength } from './track.js';
import { angleDifference, clamp } from './config.js';
export function driveRacingLine(car,world,autopilot=false) {
  const s=car.near.s,look=52+car.speed*.25;
  const target=pointAt(s+look,car.offset*(autopilot?.25:1));
  const error=angleDifference(Math.atan2(target.y-car.y,target.x-car.x)-car.angle);
  const bend=Math.abs(angleDifference(pointAt(s+look+85).angle-pointAt(s+20).angle));
  const gap=world.cars[0].progress-car.progress;
  let desired=clamp(310-bend*155,115,300)*(1+clamp(gap/trackLength,-.06,.07));
  for(const other of world.cars){if(other===car)continue;const dx=other.x-car.x,dy=other.y-car.y,ahead=dx*Math.cos(car.angle)+dy*Math.sin(car.angle),side=Math.abs(-dx*Math.sin(car.angle)+dy*Math.cos(car.angle));if(ahead>0&&ahead<55&&side<22)desired=Math.min(desired,other.speed*.94);}
  return {steer:clamp(error*2.7,-1,1),throttle:car.speed<desired,brake:car.speed>desired+16,handbrake:autopilot&&bend>.58&&car.speed>155&&Math.abs(error)>.15};
}
