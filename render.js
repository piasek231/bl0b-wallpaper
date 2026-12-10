'use strict';
// Extract the warm reflection as coverage. CSS supplies the colour beneath
// this translucent graphite layer, so palette changes never touch the pixels.
function separateLight(pixels) {
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
    if (!pixels[i+3] || r <= g || r <= b) continue;
    const light = Math.min(1, (r-b)/132, (r-g)/100, r/202, (255-b)/185);
    const alpha = 1 - light;
    pixels[i+3] *= alpha;
    if (alpha < .004) continue;
    const shade = Math.max(0, (g - light * 78) / alpha);
    pixels[i] = pixels[i+1] = pixels[i+2] = shade;
  }
}

const contour = 'M126 672 C126 514 216 407 340 311 C450 227 493 111 701 88 ' +
  'C872 69 1023 184 1059 309 C1103 458 947 514 941 681 ' +
  'C938 773 1053 803 1045 957 C1037 1109 783 1200 563 1176 ' +
  'C392 1157 126 904 126 672Z';

async function prepare() {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = vortexImage;
  await img.decode();
  const texture = document.createElement('canvas');
  const size = texture.width = texture.height = 960;
  const ctx = texture.getContext('2d', {willReadFrequently:true});
  const scale = size / 1254;
  ctx.scale(scale, scale);
  ctx.clip(new Path2D(contour));
  ctx.drawImage(img, 0, 0);
  const buffer = ctx.getImageData(0,0,size,size);
  separateLight(buffer.data);
  ctx.putImageData(buffer,0,0);
  return texture;
}

let base, lastColor;
function tinted(texture, color) {
  if (base && color === lastColor) return base;
  base ??= document.createElement('canvas');
  base.width = base.height = texture.width;
  const ctx = base.getContext('2d');
  ctx.scale(base.width/1254,base.height/1254);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(contour));
  ctx.drawImage(texture,0,0,1254,1254);
  lastColor = color;
  return base;
}
// One mesh draw per frame. Row coordinates use the same flow as Steam.
// Displace the vertices, so both the rim and the reflected light move together.
function gpuRenderer(canvas, gl) {
  function shader(type, text) {
    const s=gl.createShader(type);
    gl.shaderSource(s,text);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`
    attribute vec4 row;
    uniform vec4 wave[3];
    varying vec2 uv;
    void main() {
      vec2 p=row.xy;
      vec2 offset=vec2(0.);
      for(int i=0;i<3;i++) {
        if(wave[i].w>0.) {
          vec2 delta=p-wave[i].xy;
          float d=length(delta);
          float z=d-wave[i].z;
          offset+=delta/max(d,.08)*wave[i].w*cos(z*16.)*exp(-z*z*32.);
        }
      }
      gl_Position=vec4((p+offset-.5)*vec2(2.,-2.),0.,1.);
      uv=row.zw;
    }`));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    uniform sampler2D surface;
    varying vec2 uv;
    void main() { gl_FragColor=texture2D(surface,uv); }`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
  const n=96, vertices=new Float32Array((n+1)**2*4);
  const triangles=new Uint16Array(n*n*6);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const a=y*(n+1)+x, b=a+n+1;
    triangles.set([a,b,a+1,b,b+1,a+1],6*(y*n+x));
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
  const attr=gl.getAttribLocation(program,'row');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,4,gl.FLOAT,false,0,0);
  const wave=gl.getUniformLocation(program,'wave[0]'), params=new Float32Array(12);
  return {
    upload(source) {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    },
    paint(t,waves) {
      let k=0;
      for(let j=0;j<=n;j++){
        const y=j/n, f=flow(y,t);
        for(let i=0;i<=n;i++){
          const x=i/n;
          vertices[k++]=.5+f.x+(x-.5)*f.width;
          vertices[k++]=y;
          vertices[k++]=x;
          vertices[k++]=f.v;
        }
      }
      params.fill(0);
      waves.forEach((w,i)=>params.set([w.x,w.y,w.radius,w.amp],4*i));
      gl.uniform4fv(wave,params);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
    }
  };
}

// A software renderer for machines where Chromium disables WebGL.
function flatRenderer(canvas) {
  const ctx=canvas.getContext('2d');
  let source;
  return {
    upload(image) { source=image; },
    paint(t,waves) {
      const n=canvas.width;
      ctx.clearRect(0,0,n,n);
      let top=0;
      for(let row=0;row<n;row++){
        const y=(row+1)/n, f=flow(y,t);
        const bottom=f.v*source.height;
        for(const w of waves) {
          const d=Math.abs(y-w.y)-w.radius;
          const amount=w.amp*Math.cos(16*d)*Math.exp(-32*d*d);
          f.x+=amount*(w.x-.5);
          f.width+=amount;
        }
        ctx.drawImage(source,0,top,source.width,bottom-top,n*(.5-f.width/2+f.x),row,n*f.width,1);
        top=bottom;
      }
    }
  };
}
