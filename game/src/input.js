export function createInput(canvas,onAction) {
  const keys=new Set();let buttons=[];
  addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(!keys.has(e.code)){if(e.code==='Enter')onAction('confirm');if(e.code==='KeyR')onAction('restart');if(e.code==='KeyP'||e.code==='Escape')onAction('pause');if(e.code==='KeyM')onAction('mute');}keys.add(e.code);});
  addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();onAction('blur');});
  canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height;onAction('audio');for(const b of buttons)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)onAction(b.action);});
  return {read:()=>({throttle:keys.has('ArrowUp')||keys.has('KeyW'),brake:keys.has('ArrowDown')||keys.has('KeyS'),steer:Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')),handbrake:keys.has('Space')}),setButtons:b=>buttons=b};
}
