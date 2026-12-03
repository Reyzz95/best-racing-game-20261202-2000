import { createRace,updateRace,STEP } from './race.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { RaceAudio } from './audio.js';
import { stageShot } from './shots.js';
const canvas=document.getElementById('race'),ctx=canvas.getContext('2d');
const query=new URLSearchParams(location.search),seed=Number(query.get('seed'))||7;
let world=createRace(seed),previous=0,accumulator=0;
const audio=new RaceAudio();
function action(name){
 audio.start();
 if(name==='mute'){audio.toggle();return;}
 if(name==='restart'||name==='confirm'&&(world.screen==='title'||world.screen==='results')){world=createRace(seed);world.screen='countdown';return;}
 if(name==='pause'||name==='confirm'&&world.screen==='pause'){if(world.screen==='race'||world.screen==='countdown'){world.resume=world.screen;world.screen='pause';}else if(world.screen==='pause')world.screen=world.resume||'race';}
 if(name==='blur'&&world.screen==='race'){world.resume='race';world.screen='pause';}
}
const input=createInput(canvas,action);
window.duskline={get world(){return world;},step:(n=1,auto=false)=>{for(let i=0;i<n;i++)updateRace(world,STEP,input.read(),auto);},action};
function paint(){input.setButtons(render(ctx,world,audio.muted));}
if(query.has('shot')){stageShot(query.get('shot'),world);paint();requestAnimationFrame(()=>{paint();window.__shotReady=true;});}
else requestAnimationFrame(function loop(now){
 if(!previous)previous=now;accumulator+=Math.min(.1,(now-previous)/1000);previous=now;
 while(accumulator>=STEP){const before=world.screen;updateRace(world,STEP,input.read());if(before!=='results'&&world.screen==='results')audio.finish();accumulator-=STEP;}
 audio.update(world);paint();requestAnimationFrame(loop);
});
