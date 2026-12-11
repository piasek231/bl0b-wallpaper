'use strict';
(() => {
  let canvas=document.getElementById('orb');
  let renderer, texture, accent='#8858E1', dirty=true;
  const state=motion();
  const hit=document.createElement('canvas').getContext('2d');
  const outline=new Path2D(contour);
  let frame=0, interval=1000/60, due=0, elapsed=0, last=null, paused=false;
  let pointer=null;

  function reset() {
    cancelAnimationFrame(frame);
    frame=due=0;
    last=pointer=state.lastStep=null;
    state.waves.length=0;
    state.peak.fill(0);
    state.bass=state.mid=state.spring=0;
  }
  function wake() {
    if (!frame && renderer && !paused && !document.hidden)
      frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    if (paused || document.hidden) return;
    if (now+.5<due) return wake();
    // Advance the deadline, rather than adding a frame interval to a late tick.
    due=due && now-due<interval ? due+interval : now+interval;
    if (last!==null) elapsed+=now-last;
    last=now;
    if (dirty) {
      renderer.upload(tinted(texture,accent));
      dirty=false;
    }
    step(state,now);
    const scale=1+state.bass*.072;
    canvas.style.transform='scale('+(scale+state.spring)+','+(scale-state.spring)+')';
    canvas.style.filter=state.mid ? 'brightness('+(1+state.mid*.38)+')' : '';
    renderer.paint(elapsed*Math.PI/8000,state.waves);
    wake();
  }

  window.wallpaperPropertyListener={
    applyGeneralProperties(props) {
      if (+props.fps>0) {
        interval=1000/Math.min(144,+props.fps);
        due=0;
      }
    },
    applyUserProperties(props) {
      if (typeof props.schemecolor?.value==='string') {
        const rgb=color(props.schemecolor.value);
        if (rgb && rgb!==accent) {
          accent=rgb;
          document.documentElement.style.setProperty('--sb-accent',accent);
          dirty=true;
        }
      }
      if (props.cursor) state.cursor=[true,1,'true'].includes(props.cursor.value);
      for(const key of ['strength','sensitivity']) {
        const v=Number(props[key]?.value);
        if (Number.isFinite(v)) state[key]=Math.max(0,Math.min(100,v));
      }
      if (!state.cursor || !state.strength) state.waves.length=0;
      if (!state.sensitivity || props.audioprocessing?.value===false) state.peak.fill(0);
    },
    setPaused(value) {
      paused=value;
      reset();
      wake();
    }
  };
  // Wallpaper Engine's built-in Audio recording switch controls delivery.
  window.wallpaperRegisterAudioListener?.(samples=>{
    if (!paused && !document.hidden) spectrum(state,samples,performance.now());
  });
  document.addEventListener('visibilitychange',()=>{reset(); wake();});

  function pointerMove(e) {
    if (paused || !state.cursor || !state.strength) return;
    if (pointer && pointer.x===e.clientX && pointer.y===e.clientY) return;
    pointer={x:e.clientX,y:e.clientY};
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)/box.width, y=(e.clientY-box.top)/box.height;
    const f=flow(y,elapsed*Math.PI/8000);
    if (hit.isPointInPath(outline,1254*((x-.5-f.x)/f.width+.5),1254*f.v))
      impulse(state,x,y,performance.now());
  }
  function resize() {
    const n=Math.max(1,Math.min(960,Math.ceil(canvas.clientWidth*devicePixelRatio)));
    if (canvas.width!==n || canvas.height!==n) canvas.width=canvas.height=n;
  }
  function init() {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false});
    if (gl) {
      try { renderer=gpuRenderer(canvas,gl); }
      catch (error) {
        console.warn('Using 2D renderer',error);
        const replacement=canvas.cloneNode(false);
        canvas.replaceWith(replacement);
        canvas=replacement;
      }
    }
    renderer??=flatRenderer(canvas);
    resize();
    canvas.addEventListener('mousemove',pointerMove);
    canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      renderer=null;
      reset();
    });
    canvas.addEventListener('webglcontextrestored',()=>{
      renderer=gpuRenderer(canvas,gl);
      dirty=true;
      wake();
    });
    window.addEventListener('resize',resize);
    wake();
  }
  prepare().then(image=>{texture=image;init();}).catch(error=>console.error('bl0b',error));
})();
