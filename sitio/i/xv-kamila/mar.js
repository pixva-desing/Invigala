/* Fondo vivo de la invitación: agua de piscina con luz neón, medusas que nadan y burbujas (WebGL).
   MAR(canvas, anclas) → {ok, start(), onda(x,y,fuerza), burbujas(x,y,n)} */
window.MAR = (cv, seres) => {
  const VS = `attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
  // Luz de piscina de verdad: 12 olas refractan una malla de luz hacia el fondo; donde la malla se junta, brilla
  const V_LUZ = `precision highp float;attribute vec2 a;uniform vec4 w[12];uniform float t,asp,sc;varying float det;
  void main(){vec2 p=vec2(a.x*1.4-.2,a.y*(asp+.4)-.2),x=p+vec2(0.,sc),d=vec2(0.);float xx=0.,xy=0.,yy=0.;
    for(int i=0;i<12;i++){vec2 k=w[i].xy;float q=dot(k,k),f=dot(x,k)+w[i].w+t*w[i].z,A=.34/q;d+=cos(f)*A*k;float s=sin(f)*A;xx+=s*k.x*k.x;xy+=s*k.x*k.y;yy+=s*k.y*k.y;}
    det=(1.+xx)*(1.+yy)-xy*xy;p-=d;gl_Position=vec4(p.x*2.-1.,1.-p.y/asp*2.,0.,1.);}`;
  const F_LUZ = `precision highp float;varying float det;void main(){gl_FragColor=vec4(vec3(.24/(abs(det)+.2)),1.);}`;
  const NX = 64, NY = 150, OLAS = new Float32Array(Array.from({length: 12}, (_, i) => { const k = 16 * Math.pow(2.9, i / 11), a = i * 2.39996 + .3 * Math.sin(i * 7); return [k * Math.cos(a), k * Math.sin(a), Math.sqrt(k) * .3, i * 1.7 + Math.sin(i * 3) * 2]; }).flat());
  const F_DES = `precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 d;void main(){float c=0.,w=0.;for(int i=-7;i<=7;i++){float f=float(i),k=exp(-f*f*.05);c+=texture2D(s,v+d*f).r*k;w+=k;}gl_FragColor=vec4(vec3(c/w),1.);}`;
  const F_AGUA = `precision highp float;varying vec2 v;uniform sampler2D s,s2;uniform vec2 res;uniform float t,hondo,sup;uniform vec4 o[5];
  void main(){vec2 px=vec2(v.x,1.-v.y)*res;vec2 d=vec2(0.);float an=0.;
    for(int i=0;i<5;i++){float e=t-o[i].z;if(o[i].w>0.&&e<4.){vec2 q=(px-o[i].xy)/res.x;float r=length(q)+1e-4,k=r-e*.42;
      float w=sin(k*46.)*exp(-k*k*70.)*exp(-e*1.1)*o[i].w;d+=q/r*w*.03;an+=max(w,0.)*.5;}}
    vec2 u=v+vec2(d.x,-d.y*res.x/res.y);vec2 ca=vec2(.0026,.0007)+d*.35;
    vec3 l=vec3(0.);
    for(int i=0;i<4;i++){float f=float(i);vec2 q=(vec2(mod(f,2.),floor(f*.5))-.5)*1.1/res;l+=vec3(texture2D(s,u+ca+q).r,texture2D(s,u+q).r,texture2D(s,u-ca+q).r);}
    l=max(l*.25-.17,0.)*1.5;float bl=max(texture2D(s2,u).r-.17,0.)*2.3; // resplandor
    vec2 g=vec2(v.x,(1.-v.y)*res.y/res.x);
    float n1=.5+.5*sin(g.x*2.6+g.y*1.7+t*.17+hondo*5.),n2=.5+.5*sin(g.y*2.3-g.x*3.1-t*.13+2.+hondo*7.);
    vec3 col=mix(vec3(.42,.16,1.),vec3(.05,.72,1.),n1);col=mix(col,vec3(1.,.12,.72),n2*n2*.8);
    float lado=smoothstep(.12,.5,abs(v.x-.5));float cen=mix(.3,1.,lado);
    float arriba=exp(-g.y*1.5)*sup;
    vec3 base=mix(vec3(.022,.012,.05),vec3(.045,.02,.12),lado)+vec3(.05,.03,.17)*arriba;
    vec3 c=base+col*(l*.62+bl*.62)*(cen*.85+arriba*.35)+col*an;
    c+=vec3(.8,.9,1.)*pow(min(l.g,1.),3.)*.34*cen;
    gl_FragColor=vec4(c,1.);}`;
  const V_SER = `attribute vec2 a;varying vec2 u;uniform vec2 res,c,tam;uniform float rot;
  void main(){u=a*.5+.5;vec2 p=a*.5*tam;float s=sin(rot),k=cos(rot);p=vec2(p.x*k-p.y*s,p.x*s+p.y*k)+c;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);}`;
  // la campana late y el pulso baja por los tentáculos
  const F_MED = `precision highp float;varying vec2 u;uniform sampler2D s;uniform float t,ph,op,flip;
  void main(){vec2 q=u;float k=smoothstep(.14,1.,q.y),b=sin(t*1.7+ph-q.y*2.6);b=b*.75+.25*b*abs(b);
    q.x=.5+(q.x-.5)/(1.+.085*b*(1.-.45*q.y));q.y+=.022*sin(t*1.7+ph)*(1.-q.y);
    q.x+=k*(.06*sin(q.y*5.5-t*1.15+ph)+.028*sin(q.y*12.-t*1.9+ph*2.));
    q.x=mix(q.x,1.-q.x,flip);
    vec2 m=step(vec2(0.),q)*step(q,vec2(1.));
    gl_FragColor=vec4(texture2D(s,q).rgb*m.x*m.y*op*(1.12+.16*b),1.);}`;
  const F_BUR = `precision highp float;varying vec2 u;uniform sampler2D s;uniform float op,flip;
  void main(){vec2 q=u;q.x=mix(q.x,1.-q.x,flip);gl_FragColor=vec4(texture2D(s,q).rgb*op,1.);}`;

  let gl, P, buf, malla, idx, fbo, fb1, fb2, luz, b1, b2, T = {}, W = 0, H = 0, R = 1, tope = 2, vivo = false, raf = 0, listo = false, lw = 0, lh = 0, nIdx = 0, bw = 0, bh = 0, paso = 0, alto = 1;
  const ondaF = new Float32Array(20).fill(0); let io = 0;
  const seg = () => performance.now() / 1000 + 20;
  const az = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const fijas = Array.from({length: 13}, (_, i) => ({x: az(i + 1), r: 4 + 15 * az(i + 40) ** 2, v: 16 + 20 * az(i + 70), f: az(i + 9), k: i}));
  let golpe = [];

  const prog = (vs, fs) => { const p = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    const u = {}; return {usar() { gl.useProgram(p); }, u: n => n in u ? u[n] : u[n] = gl.getUniformLocation(p, n)}; };
  const tex = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return x; };
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  function medir(fuerza) {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(tope, devicePixelRatio || 1);
    if (!fuerza && w === W && h === H && r === R) return;
    W = w; H = h; R = r; cv.width = Math.round(w * r); cv.height = Math.round(h * r);
    lw = Math.round(w * 1.4); lh = Math.round(h * 1.4); bw = Math.round(w / 4); bh = Math.round(h / 4);
    for (const [x, a, c] of [[luz, lw, lh], [b1, bw, bh], [b2, bw, bh]]) { gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, a, c, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
  }
  async function armar() {
    gl = cv.getContext('webgl', {alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance'});
    if (!gl) throw Error('sin webgl');
    P = {luz: prog(V_LUZ, F_LUZ), des: prog(VS, F_DES), agua: prog(VS, F_AGUA), med: prog(V_SER, F_MED), bur: prog(V_SER, F_BUR)};
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const v = new Float32Array(NX * NY * 2), ix = new Uint16Array((NX - 1) * (NY - 1) * 6); let n = 0;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { v[n++] = x / (NX - 1); v[n++] = y / (NY - 1); }
    n = 0; for (let y = 0; y < NY - 1; y++) for (let x = 0; x < NX - 1; x++) { const o = y * NX + x; ix.set([o, o + 1, o + NX, o + 1, o + NX + 1, o + NX], n); n += 6; }
    malla = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, malla); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); nIdx = ix.length;
    gl.enableVertexAttribArray(0);
    luz = tex(); b1 = tex(); b2 = tex(); medir(true);
    [fbo, fb1, fb2] = [luz, b1, b2].map(x => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return f; });
    await Promise.all([['m1', 'media/medusa-1.webp'], ['m2', 'media/medusa-2.webp'], ['b', 'media/burbuja.webp']].map(async ([k, s]) => {
      const i = await img(s); T[k] = tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); }));
    listo = true; cuadro();
  }
  const cuadrado = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  function ser(p, x, y, w, h, rot) { gl.uniform2f(p.u('c'), x, y); gl.uniform2f(p.u('tam'), w, h); gl.uniform1f(p.u('rot'), rot); cuadrado(); }

  function cuadro() {
    if (!listo || gl.isContextLost()) return;
    if (!(paso++ % 45)) { medir(); alto = Math.max(1, document.documentElement.scrollHeight - innerHeight); for (const m of seres) m.top = m.y0(); } // el resto de los cuadros no toca el diseño
    const t = seg(), sy = Math.max(0, scrollY), hondo = sy / alto;
    gl.disable(gl.BLEND);
    let p = P.luz; p.usar(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, lw, lh);
    gl.uniform1f(p.u('t'), t); gl.uniform1f(p.u('asp'), H / W); gl.uniform1f(p.u('sc'), sy / W * .5); gl.uniform4fv(p.u('w[0]'), OLAS);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindBuffer(gl.ARRAY_BUFFER, malla); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.BLEND); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    p = P.des; p.usar(); gl.viewport(0, 0, bw, bh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb1); gl.bindTexture(gl.TEXTURE_2D, luz); gl.uniform2f(p.u('d'), 1.1 / bw, 0); cuadrado();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb2); gl.bindTexture(gl.TEXTURE_2D, b1); gl.uniform2f(p.u('d'), 0, 1.1 / bh); cuadrado();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    p = P.agua; p.usar(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b2); gl.uniform1i(p.u('s2'), 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, luz);
    gl.uniform2f(p.u('res'), W, H); gl.uniform1f(p.u('t'), t); gl.uniform1f(p.u('hondo'), hondo); gl.uniform1f(p.u('sup'), Math.max(0, 1 - sy / H));
    gl.uniform4fv(p.u('o[0]'), ondaF); cuadrado();
    // todo lo que brilla se suma a la luz del agua (modo «pantalla»)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    p = P.med; p.usar(); gl.uniform2f(p.u('res'), W, H); gl.uniform1f(p.u('t'), t);
    for (const m of seres) {
      const h = m.alto * Math.min(H, 900), w = h * m.prop, d = (m.top - sy) * (m.par || .7);
      const pul = Math.sin(t * 1.7 + m.ph + .9);
      const x = m.x * W + Math.sin(t * .31 + m.ph) * 9, y = m.y * H + d + h / 2 + Math.sin(t * .43 + m.ph * 2) * 11 - pul * 5;
      if (y + h * .6 < 0 || y - h * .6 > H) continue;
      gl.bindTexture(gl.TEXTURE_2D, T[m.tex]); gl.uniform1f(p.u('ph'), m.ph); gl.uniform1f(p.u('flip'), m.flip ? 1 : 0); gl.uniform1f(p.u('op'), m.op);
      ser(p, x, y, w, h, (m.rot || 0) + Math.sin(t * .37 + m.ph) * .07);
    }
    p = P.bur; p.usar(); gl.uniform2f(p.u('res'), W, H); gl.bindTexture(gl.TEXTURE_2D, T.b);
    const bola = (x, y, r, op, k) => { gl.uniform1f(p.u('op'), op); gl.uniform1f(p.u('flip'), k % 2); const e = 1 + .05 * Math.sin(t * 5 + k); ser(p, x, y, r * 2.2 * e, r * 2.2 / e, .5 * Math.sin(t * .6 + k)); };
    for (const b of fijas) { const L = H + 80, y = H + 40 - ((b.f * L + t * b.v + sy * .25 * (1 + b.r / 20)) % L);
      bola(b.x * W + Math.sin(t * .9 + b.k * 2) * (6 + b.r * .5), y, b.r, .85 * Math.min(1, (y + 40) / 120), b.k); }
    golpe = golpe.filter(b => t - b.t < b.d);
    for (const b of golpe) { const e = t - b.t; if (e < 0) continue; const s = 1 - Math.exp(-e * 2.2);
      bola(b.x + b.vx * s + Math.sin(e * 3 + b.k) * 7, b.y + b.vy * s - e * e * 26 - e * b.r * 3, b.r * Math.min(1, e * 5), Math.min(1, (b.d - e) * 1.6), b.k); }
  }
  // si el teléfono no llega a ~45 cuadros por segundo, baja la resolución y no se nota
  let ant = 0, suma = 0, n = 0;
  function bucle(ts) { if (!vivo) return; raf = requestAnimationFrame(bucle); cuadro();
    const d = ts - ant; ant = ts; if (d > 0 && d < 200) { suma += d; if (++n === 50) { if (suma / n > 22 && tope > 1) tope = Math.max(1, tope - .5); suma = n = 0; } } }
  const arrancar = () => { if (!vivo && listo) { vivo = true; ant = performance.now(); raf = requestAnimationFrame(bucle); } };
  const parar = () => { vivo = false; cancelAnimationFrame(raf); };
  let pedido = false; const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const go = () => { pedido = true; if (quieto) { cuadro(); addEventListener('scroll', () => requestAnimationFrame(cuadro), {passive: true}); } else if (!document.hidden) arrancar(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); else if (pedido && !quieto) arrancar(); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); parar(); listo = false; });
  cv.addEventListener('webglcontextrestored', () => armar().then(() => pedido && go()).catch(() => {}));
  const lista = armar().then(() => { if (pedido) go(); return true; }).catch(e => { console.warn('MAR', e); document.body.classList.add('sin-mar'); return false; });
  return {lista, start: go,
    onda(x, y, f = 1) { ondaF.set([x, y, seg(), f], (io++ % 5) * 4); },
    burbujas(x, y, c) { const t = seg(); for (let i = 0; i < c; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 190;
      golpe.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, r: 2.5 + Math.random() ** 2.5 * 17, t: t + Math.random() * .25, d: 1.8 + Math.random() * 1.7, k: i}); } }};
};
