import { TRACK_WIDTH } from './config.js';
export const anchors = [[450,800],[1020,800],[1330,745],[1450,600],[1360,515],[1190,570],[1090,440],[1220,290],[1020,180],[720,190],[570,320],[390,230],[220,300],[160,500],[245,690]];
export const line = [];
for (let i=0;i<anchors.length;i++) {
  const a=anchors[(i+anchors.length-1)%anchors.length], b=anchors[i], c=anchors[(i+1)%anchors.length], d=anchors[(i+2)%anchors.length];
  for(let j=0;j<24;j++) {
    const t=j/24,t2=t*t,t3=t2*t;
    const axis=k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3);
    line.push({x:axis(0),y:axis(1)});
  }
}
let distance=0;
for(let i=0;i<line.length;i++) {
  const p=line[i],q=line[(i+1)%line.length];p.s=distance;p.length=Math.hypot(q.x-p.x,q.y-p.y);p.angle=Math.atan2(q.y-p.y,q.x-p.x);distance+=p.length;
}
export const trackLength=distance;
export function pointAt(s, offset=0) {
  s=((s%trackLength)+trackLength)%trackLength;
  let p=line[0];for(const q of line){if(q.s>s)break;p=q;}
  const t=(s-p.s)/p.length;
  return {x:p.x+Math.cos(p.angle)*p.length*t-Math.sin(p.angle)*offset,y:p.y+Math.sin(p.angle)*p.length*t+Math.cos(p.angle)*offset,angle:p.angle,s};
}
export function nearest(x,y) {
  let best={distance:Infinity};
  for(const p of line){const dx=Math.cos(p.angle),dy=Math.sin(p.angle),t=Math.max(0,Math.min(p.length,(x-p.x)*dx+(y-p.y)*dy));const qx=p.x+t*dx,qy=p.y+t*dy,d=Math.hypot(x-qx,y-qy);if(d<best.distance)best={distance:d,s:p.s+t,x:qx,y:qy,angle:p.angle,side:Math.sign((x-qx)*-dy+(y-qy)*dx)};}
  return best;
}
export const checkpoints=[0,.25,.5,.75].map(t=>pointAt(t*trackLength));
export const onTrack=(x,y)=>nearest(x,y).distance<TRACK_WIDTH/2;
