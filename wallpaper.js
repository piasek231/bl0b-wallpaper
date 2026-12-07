// Keep the original ease-in-out trajectory, with a single CSS timing curve
// per duration. Only the slow background advances at 30 Hz. No JS frame loop.
function sampledEase(seconds, hz) {
  const n = seconds * hz;
  const stops = [];
  for (let i = 0; i <= n; i++) {
    // Invert the x coordinate of CSS ease-in-out (.42,0,.58,1).
    let lo = 0, hi = 1;
    for (let j = 0; j < 18; j++) {
      const t = (lo + hi) / 2;
      if (t * (1.26 + t * (-.78 + .52 * t)) < i / n) lo = t;
      else hi = t;
    }
    const y = hi * hi * (3 - 2 * hi);
    const from = Math.max(0, i - .5) * 100 / n;
    const to = Math.min(n, i + .5) * 100 / n;
    stops.push(`${+y.toFixed(6)} ${+from.toFixed(5)}% ${+to.toFixed(5)}%`);
  }
  return "linear(" + stops.join(",") + ")";
}
(() => {
  const get = id => document.getElementById(id);
  const orb = get('orb');
  const rings = [0, 1, 2].map(i => ({image: get('ring' + i), fade: get('fade' + i)}));
  const settings = {cursor: true, audio: false, strength: 50, sensitivity: 50};
  const clamp = (v, max = 1) => Math.max(0, Math.min(max, v));
  let paused = false, fps = 30, frame = null, previous = -Infinity;
  let waves = [], lastPoint = null;
  let bass = 0, mid = 0, lowTarget = 0, midTarget = 0, audioTime = -Infinity;

  // A single radial displacement texture. R and G encode signed x/y offsets.
  // SVG scales and fades three instances without encoding images on each frame.
  function makeRing() {
    const canvas = document.createElement('canvas');
    const n = canvas.width = canvas.height = 384;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const x = (i % n + .5) * 2 / n - 1;
      const y = (Math.floor(i / n) + .5) * 2 / n - 1;
      const r = Math.sqrt(x*x + y*y);
      if (r >= 1) continue;
      const z = r - .56;
      const pulse = Math.cos(11*z) * Math.exp(-17*z*z);
      const gain = Math.sign(pulse) * 127 / Math.max(.12, r);
      image.data[4*i] = 128 + x*gain;
      image.data[4*i+1] = 128 + y*gain;
      image.data[4*i+3] = 255 * Math.abs(pulse) * clamp((1-r)*10);
    }
    ctx.putImageData(image, 0, 0);
    const url = canvas.toDataURL();
    for (const ring of rings) ring.image.setAttribute('href', url);
  }

  function schedule() {
    if (!paused && frame === null) frame = requestAnimationFrame(draw);
  }

  orb.addEventListener('mousemove', e => {
    if (paused || !settings.cursor || !settings.strength) return;
    const t = performance.now();
    const x = e.offsetX / orb.offsetWidth, y = e.offsetY / orb.offsetHeight;
    if (lastPoint && ((lastPoint.cx === e.clientX && lastPoint.cy === e.clientY) ||
        t - lastPoint.t < 110 || (t - lastPoint.t < 1200 &&
        Math.hypot(x-lastPoint.x, y-lastPoint.y) < .09))) return;
    lastPoint = {x, y, cx:e.clientX, cy:e.clientY, t};
    waves.push(lastPoint);
    if (waves.length > rings.length) waves.shift();
    schedule();
  });

  function ripple(t) {
    waves = waves.filter(w => t - w.t < 1200);
    if (!waves.length || !settings.strength) {
      orb.style.filter = '';
      return 0;
    }
    const side = orb.offsetWidth;
    let spring = 0;
    rings.forEach(({image, fade}, i) => {
      const w = waves[i];
      if (!w) return fade.setAttribute('slope', 0);
      const a = clamp((t - w.t) / 1200);
      const radius = (.215 + a * 1.43) * side;
      // The fourth impulse can arrive 220 ms after the second one.
      const next = waves[i+1];
      const overlap = next ? clamp((t-next.t)/220) : 0;
      const weight = 1 - overlap*overlap*(3 - 2*overlap);
      const envelope = (1-a)**1.6 * clamp(a*8) * weight;
      image.setAttribute('x', w.x*side - radius);
      image.setAttribute('y', w.y*side - radius);
      image.setAttribute('width', 2*radius);
      image.setAttribute('height', 2*radius);
      fade.setAttribute('slope', envelope);
      // A short squash followed by a slower, damped rebound.
      spring += Math.sin(16*a) * Math.exp(-4*a) * (1-a) * weight;
    });
    const strength = settings.strength / 50;
    get('warp').setAttribute('scale', side * .135 * Math.sqrt(strength));
    orb.style.filter = 'url(#wave)';
    return .042 * Math.tanh(spring * strength);
  }

  function listen(samples) {
    if (paused || !settings.audio || !settings.sensitivity || samples?.length !== 128) return;
    let low = 0, middle = 0;
    for (let i = 0; i < 32; i++) {
      const value = (clamp(+samples[i] || 0) + clamp(+samples[i+64] || 0)) / 2;
      if (i < 8) low += value;
      else middle += value;
    }
    const gain = settings.sensitivity / 50;
    lowTarget = clamp((low/8 - .008) * 2.5 * gain);
    midTarget = clamp((middle/24 - .005) * 4 * gain);
    audioTime = performance.now();
    if (lowTarget || midTarget || bass || mid) schedule();
  }

  function smooth(value, target, dt) {
    const next = target + (value-target) * Math.exp(-dt / (target > value ? 42 : 205));
    return next < .001 ? 0 : next;
  }

  function draw(t) {
    frame = null;
    const interval = 1000 / fps;
    if (t - previous < interval - .5) return schedule();
    const dt = Number.isFinite(previous) ? t - previous : Math.min(interval, 100);
    previous = t - previous >= 2*interval ? t : previous + interval;
    if (t - audioTime > 100) lowTarget = midTarget = 0;
    bass = smooth(bass, lowTarget, dt);
    mid = smooth(mid, midTarget, dt);
    const wobble = ripple(t);
    const size = 1 + .04*bass;
    orb.style.scale = wobble ? (size+wobble) + ' ' + (size-wobble) : String(size);
    orb.style.setProperty('--light', mid * .32);
    if (waves.length || bass || mid || lowTarget || midTarget) schedule();
  }

  function applyUserProperties(props) {
    const color = props.schemecolor?.value;
    if (typeof color === 'string') {
      const rgb = color.trim().split(/\s+/).map(Number);
      if (rgb.length === 3 && rgb.every(Number.isFinite)) {
        document.documentElement.style.setProperty('--sb-accent',
          'rgb(' + rgb.map(v => Math.round(clamp(v)*255)).join(', ') + ')');
      }
    }
    for (const key of ['audio', 'cursor']) {
      if (props[key]) settings[key] = [true, 1, 'true'].includes(props[key].value);
    }
    for (const key of ['strength', 'sensitivity']) {
      if (props[key] && Number.isFinite(+props[key].value))
        settings[key] = clamp(+props[key].value, 100);
    }
    if (!settings.audio || !settings.sensitivity) lowTarget = midTarget = 0;
    if (!settings.cursor || !settings.strength) {
      waves = [];
      lastPoint = null;
    }
  }

  function setPaused(value) {
    paused = value;
    orb.style.animationPlayState = paused ? 'paused' : 'running';
    if (!paused) return;
    if (frame !== null) cancelAnimationFrame(frame);
    frame = lastPoint = null;
    previous = -Infinity;
    waves = [];
    bass = mid = lowTarget = midTarget = 0;
    orb.style.scale = '1';
    orb.style.filter = '';
    orb.style.setProperty('--light', 0);
  }

  function applyGeneralProperties(props) {
    if (!(+props.fps > 0)) return;
    fps = Math.max(1, Math.min(60, Math.round(+props.fps)));
    orb.style.animationTimingFunction = sampledEase(4, Math.min(30, fps));
  }

  window.wallpaperPropertyListener = {applyUserProperties, applyGeneralProperties, setPaused};
  window.wallpaperRegisterAudioListener?.(listen);
  applyGeneralProperties({fps});
  makeRing();
})();
