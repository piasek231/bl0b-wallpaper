const assert = require('node:assert/strict');
const fs = require('node:fs');
const {properties, supportsaudioprocessing, localization} = require('./project.json').general;
assert.ok(supportsaudioprocessing);
assert.ok(!properties.audio, 'native audio recording must be the only switch');
assert.ok(!properties.sensitivity.condition);
for (const language of ['pl-pl','en-us'])
  for (const {text} of Object.values(properties)) assert.ok(localization[language][text]);
const {flow, spectrum, motion, step, impulse, color} = require('./motion.js');
assert.equal(color(properties.schemecolor.value), 'rgb(136,88,225)');
assert.equal(color('0 0.5 1'), 'rgb(0,128,255)');
assert.match(fs.readFileSync(__dirname+'/style.css','utf8'), /min\(74vmin, 960px, 61vw\)/);
for(let i=0;i<100;i++){
  const y=i/100, a=flow(y,1), b=flow(y,1+2*Math.PI);
  assert.ok(Math.abs(a.x-b.x)<1e-10 && Math.abs(a.width-b.width)<1e-10);
  assert.ok(flow(y+.01,1).v>a.v);
}
for (const channel of [0,64]) {
  const state=motion(), samples=new Float32Array(128);
  samples[channel+2]=.04;
  spectrum(state,samples,0);
  spectrum(state,new Float32Array(128),33);
  step(state,67);
  assert.ok(state.bass>.05, 'retain quiet transients between frames');
  step(state,2100);
  assert.equal(state.bass,0);
  samples[channel+16]=.4;
  spectrum(state,samples,2120);
  step(state,2190);
  assert.ok(state.mid>0);
  state.sensitivity=0;
  spectrum(state,samples,2200);
  step(state,4500);
  assert.equal(state.mid,0);
}
const state=motion();
for(let i=0;i<12;i++) impulse(state,i/15,.5,20*i);
assert.ok(state.waves.length<=3 && state.waves.length>0);
step(state,2000);
assert.equal(state.waves.length,0);
assert.equal(state.spring,0);
console.log('PASS manifest, localization, color, flow, stereo, transients, silence, ripple decay');

const vm = require('node:vm');
const source = name => fs.readFileSync(__dirname+'/'+name,'utf8');
const data = source('vortex.js').match(/base64,([^']+)/)[1];
assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(data,'base64')).digest('hex'),
  'd02c27d5f37d112b7f9ab8c9bc6eb66c84822311246a0a88ff3d54e9e637bd36');
const canvas={style:{},clientWidth:800,addEventListener(){},getContext:()=>null};
const times=[];
let tick, listen, now=0;
const api={motion,step,spectrum,color,Path2D:class{},contour:'',devicePixelRatio:1,
  document:{getElementById:()=>canvas,createElement:()=>canvas,addEventListener(){},
    documentElement:{style:{setProperty(){}}}},
  performance:{now:()=>now},prepare:()=>Promise.resolve({}),tinted:()=>({}),
  flatRenderer:()=>({upload(){},paint(t){times.push(t)}}),
  wallpaperRegisterAudioListener(fn){listen=fn},addEventListener(){},
  requestAnimationFrame(fn){tick=fn;return 1},cancelAnimationFrame(){tick=null}};
api.window=api;
vm.runInNewContext(source('wallpaper.js'),api);
queueMicrotask(()=>{
  const props=api.wallpaperPropertyListener;
  props.applyGeneralProperties({fps:15});
  props.applyUserProperties(properties);
  const samples=new Float32Array(128);
  samples[2]=.04;
  listen(samples);
  tick(0);
  assert.notEqual(canvas.style.transform,'scale(1,1)');
  for(let i=1;i<=60;i++) tick(now=i*1000/60);
  assert.equal(times.length,16);
  props.setPaused(true);
  assert.equal(tick,null);
  props.setPaused(false);
  props.applyGeneralProperties({fps:60});
  for(let i=0;i<60;i++) tick(now=5000+i*1000/60);
  assert.equal(times.length,76);
  assert.ok(Math.abs(times[16]-times[15])<1e-8);
  assert.equal(canvas.style.transform,'scale(1,1)');
  console.log('PASS texture, audio callback, 15/60 FPS pacing and pause/resume');
});
