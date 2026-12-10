'use strict';
// Two independent waves squeeze the waist and redistribute volume along the rim.
// The centre stays anchored and the highlights travel with their source rows.
function flow(y, t) {
  const d = y - .5;
  return {
    x: .026 * Math.sin(2*t + 8*d) * Math.sin(6*d) + .012 * Math.sin(3*t) * d,
    // Sample a continuous vertical wave with pinned edges and centre.
    v: y + .019 * Math.sin(2*Math.PI*y) * Math.sin(2*t + 4*d),
    width: 1 + .052 * Math.sin(2*t - 7*d) + .026 * Math.sin(3*t + 11*d)
  };
}
function motion() {
  return {waves:[], spring:0, bass:0, mid:0, peak:[0,0], sensitivity:50,
    strength:50, cursor:true, lastAudio:-Infinity, lastStep:null};
}

function color(value) {
  const rgb = value.trim().split(/\s+/).map(Number);
  if (rgb.length===3 && rgb.every(Number.isFinite))
    return 'rgb('+rgb.map(x=>Math.round(255*Math.max(0,Math.min(1,x)))).join(',')+')';
}

// WE delivers 64 bands per channel. Hold transients until the next display frame.
function spectrum(state, samples, now) {
  if (!state.sensitivity || samples?.length !== 128) return;
  for (let band=0;band<2;band++) {
    let energy=0;
    const start=band ? 8 : 0, end=band ? 40 : 8;
    for (let i=start;i<end;i++) {
      const l=Math.min(1,Math.max(0,samples[i]||0));
      const r=Math.min(1,Math.max(0,samples[i+64]||0));
      energy+=l*l+r*r;
    }
    const rms=Math.sqrt(energy/(2*(end-start)));
    const level=1-Math.exp(-Math.max(0,rms-.0008)*state.sensitivity*(band ? .55 : .32));
    state.peak[band]=Math.max(state.peak[band],level);
  }
  state.lastAudio=now;
}

function impulse(state,x,y,now) {
  const last=state.waves.at(-1);
  if (last && (now-last.time<115 || Math.hypot(x-last.x,y-last.y)<.055)) return;
  state.waves.push({x,y,time:now});
  if (state.waves.length>3) state.waves.shift();
}

function step(state,now) {
  const dt=state.lastStep===null ? 66 : now-state.lastStep;
  state.lastStep=now;
  for (const [i,key] of ['bass','mid'].entries()) {
    const target=state.sensitivity && now-state.lastAudio<250 ? state.peak[i] : 0;
    const release=target<state[key];
    state[key]+=(target-state[key])*(1-Math.exp(-dt/(release?235:60)));
    if (state[key]<.001) state[key]=0;
    state.peak[i]=0;
  }
  state.waves=state.waves.filter(w=>now-w.time<1350);
  let spring=0;
  state.waves.forEach((w,i)=>{
    const a=Math.max(0,(now-w.time)/1350);
    const next=state.waves[i+1];
    const blend=next ? Math.min(1,Math.max(0,(now-next.time)/230)) : 0;
    const weight=(1-blend*blend*(3-2*blend))*(1-a)**2;
    w.radius=.11+.78*a;
    w.amp=.046*weight*Math.min(1,a*6)*state.strength/50;
    spring+=Math.sin(a*13)*weight*Math.exp(-2*a);
  });
  state.spring=.042*Math.tanh(spring*state.strength/50);
}
if (typeof module!=='undefined') module.exports={flow, motion, color, spectrum, impulse, step};
