import { updateRace,STEP } from './race.js';
import { trackLength } from './track.js';
export function stageShot(name,world) {
 world.screen='countdown';
 if(name==='start'){for(let i=0;i<38;i++)updateRace(world,STEP,{},true);return;}
 let found=false;
 for(let i=0;i<60*360;i++){
  updateRace(world,STEP,{},true);
  const p=world.cars[0];
  if(name==='finish'&&world.screen==='results'){found=true;break;}
  if(name==='battle'&&world.time>1.8){found=true;break;}
  if(name==='race'&&p.laps===1&&p.near.s/trackLength>.20&&p.drift>.25){found=true;break;}
  if(world.screen==='results')break;
 }
 if(!found&&name!=='finish')console.warn('Shot target not reached',name);
 console.log('Shot simulation',JSON.stringify({name,time:world.time,screen:world.screen,lap:world.cars[0].laps,sectors:world.cars[0].sectors,drift:world.cars[0].drift,progress:world.cars[0].progress}));
}
