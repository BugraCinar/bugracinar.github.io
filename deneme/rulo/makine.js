/* Baskı hattı. Arkada merdanelere sarılı kesintisiz kâğıtlar, önlerinde çubuklara asılmış provalar.
   Yalnızca bir şey değiştiğinde çizer; hareket bitince döngü durur. */
const MAKINE = (() => {
  const D = 13, YARI = 3.6, DT = 8, UST = 3.15, R = .62, CUBUK = .1, ARA = .08, DUVAR = -.65, ZEMIN = [.80, .806, .81];
  // Kesintisiz kâğıtlar soldan sağa: [ad, en, akış yönü ve hızı, ilk karede üstte duran yer]
  const HAT = [["kahvecizade", 2.75, 1, 0], ["bos", 2.8, -.5], ["genuine", 2.75, -.85, .02], ["bos", 2.36, .6], ["tempo", 2.75, 1.1, 0], ["bos", 2.45, -.7], ["bos", 2.55, .5],
    ["tempo-erp", 2.75, -1, .5], ["bos", 3.65, .6], ["bos", 3.5, -.5], ["metek", 2.75, .9, 0], ["bos", 3.15, -.6], ["bos", 3.1, .7], ["bos", 3.2, -.5]];
  // Asılı provalar: [ad, hangi boş kâğıdın önünde, sol kenarın ondan uzaklığı, en, derinlik, çubuğun yüksekliği, kayma yönü]
  const ASILI = [["ad", 0, .09, 2.62, .95, 2.9, .5], ["navigasyon", 1, .1, 1.98, 1.3, 2.72, -1],
    ["retina", 2, .12, 2.2, .95, 3.02, 1], ["kamera", 2, 2.64, 2.16, 1.45, 2.5, -1],
    ["stadyum", 4, .1, 2.6, .95, 3.0, -1], ["kumas", 4, 2.98, 2.3, 1.45, 2.7, 1], ["isaret", 4, 3.3, 1.42, .95, -.72, -1], ["hastane", 4, 5.5, 1.42, .95, 2.96, 1],
    ["rbac", 6, .1, 2.0, .95, 3.02, -1], ["tahsilat", 6, 2.42, 1.92, 1.45, 2.6, 1], ["tahsilat-panel", 6, 4.7, 1.75, .95, 3.0, -1], ["bahis", 6, 4.56, 2.24, 1.45, -.3, 1], ["otopark", 6, 7.06, 2.16, 1.3, 2.1, -1]];
  const azalt = matchMedia("(prefers-reduced-motion: reduce)");
  const el = i => document.getElementById(i), tuval = el("tuval"), pres = el("pres"), sahne = el("sahne"), ana = el("ana");
  let gl, P = {}, V = {}, aniso, gren;

  let X = 0; const bosX = [];
  const S = HAT.map(([id, en, yon, bas0]) => { const o = { id, en, yon, bas0: bas0 || 0, x: X + en / 2, z: 0, yt: UST, r: R, off: 0, tut: 0, doku: null, uz: en * 3 }; if (id === "bos") bosX.push(X); X += en + ARA; return o; });
  const SAG = X - ARA;
  const A = ASILI.map(([id, b, dx, en, z, yt, yon]) => ({ id, en, z, yt, yon, asili: 1, x: bosX[b] + dx + en / 2, r: CUBUK + .012, off: 0, tut: 0, doku: null, uz: en * 1.8 }));
  const SON = { id: "sayfa", en: 9, yon: 0, x: SAG + 7, z: 0, yt: UST, r: R, off: 0, tut: 0, doku: null, uz: 14, bas0: 0, son: 1 };
  const HEP = [...S, SON, ...A];
  // Açılabilen kâğıtlar, soldan sağa
  const L = HEP.filter(k => k.id !== "bos" && !k.son).sort((a, b) => a.x - b.x);

  let gen = 0, yuk = 0, dpr = 1, dik = false, cam = 0, hedef = 0, cam0 = 0, cam1 = 0, aci0 = 0, sin = 0, cos = 1, f = 1, fx = 1, kay = 0, yol = 1, bir = 1, kir = 0, tut = 0;
  let fare = null, ust = -1, secili = -1, t = 0, tHedef = 0, t0 = 0, sure = 0, basla = 0, dikd = null, off0 = 0, off1 = 0, bitti = null, acilis = 0, bow = 0;
  let raf = 0, son = 0, kirli = true, ilk = false, uzakta = 0, fontHazir = false;

  const BAK = `uniform vec3 cam; uniform vec3 pr;
  vec3 bak(vec3 p){ float X = p.x-cam.x; return vec3(X*cam.z+p.z*cam.y, p.y, ${D.toFixed(1)}+X*cam.y-p.z*cam.z); }
  vec4 iz(vec3 v){ return vec4(v.x*pr.x, v.y*pr.y+pr.z*v.z, ((v.z-2.)/48.*2.-1.)*v.z, v.z); }`;
  // Işık soldan, yukarıdan ve önden gelir; öndeki kâğıtların gölgesi buna göre kayar
  const GOLGE = `uniform vec4 on_[5]; uniform float onz[5]; uniform int onn;
  float sg(float x){ return 1./(1.+exp(-x)); }
  float golge(vec3 p){ float g = 1.;
    for (int i=0;i<onn;i++){ float d = onz[i]-p.z; if (d<.02) continue; float s = .012+.05*d; vec2 q = p.xy+vec2(-.4,.5)*d; vec4 k = on_[i];
      g *= 1.-(.40-.05*min(d,2.))*sg((q.x-k.x)/s)*sg((k.y-q.x)/s)*sg((q.y-k.z)/s)*sg((k.w-q.y)/s); }
    return g; }`;
  const VS = `#version 300 es
  layout(location=0) in vec4 a; layout(location=1) in vec3 b;
  uniform float x,w,zc,yt,yb,r,off,uz,t,kiv,lb; uniform vec4 dk; ${BAK}
  out vec2 uv; out vec3 n; out vec3 wp; out float ss;
  void main(){
    float L = yt-yb, s = b.x*L + b.y*r - b.z*lb, k = clamp(b.x,0.,1.);
    float g = clamp(t*1.4 - .4*clamp(s/L,0.,1.),0.,1.); g = g*g*(3.-2.*g);
    float sc = mix(s, max(s,0.), g);
    vec3 p = vec3(x+(a.x-.5)*w, mix(yb,yt,a.y*.5+.5)+a.z*r-b.z*lb, zc+a.w*r + kiv*k*k*k*k); wp = p;
    vec3 v = mix(bak(p), vec3(dk.x+a.x*dk.z, dk.y-max(s,0.)*dk.z/w, dk.w), g);
    v.z -= sin(g*3.14159)*1.0*(.35+.65*sin(clamp(s/L,0.,1.)*3.14159));
    gl_Position = iz(v); uv = vec2(a.x, (sc+off)/uz); ss = sc+off;
    n = mix(vec3(0., a.z+4.*kiv*k*k*k/L*a.w, a.w), vec3(0.,.35,.94), g);
  }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; in vec3 n; in vec3 wp; in float ss; out vec4 o;
  uniform sampler2D d, gr; uniform float var,solma,t,as,w; ${GOLGE}
  void main(){
    vec3 N = normalize(n); float dif = dot(N, vec3(0.,.6,.8));
    vec3 k = mix(vec3(1.), texture(d, uv, -.4).rgb, as>.5 && (uv.y<0.||uv.y>1.) ? 0. : var);
    float pw = uv.x*w; vec2 q = vec2(pw, ss);
    float lif = texture(gr, q*.9).r-.5, dalga = texture(gr, q*.018+.3).r-.5;
    float isik = (dif>.8 ? 1.+(dif-.8)*.15 : .26+.925*max(dif,0.)) * mix(1.+lif*.045+dalga*.022, 1., as<-.5 ? 1. : t);
    float e = min(uv.x,1.-uv.x)*w, px = fwidth(pw);
    vec3 c;
    if (gl_FrontFacing) {
      c = k*vec3(.972,.972,.968)*mix(isik*golge(wp), 1., t);
      c = mix(c, uv.x<.5 ? vec3(1.)*isik : vec3(.55)*isik, (1.-smoothstep(.007,.007+px,e))*(1.-t*.5)*(uv.x<.5?.6:1.));
      if (as>.5) { float a = (1.-uv.y)*fwidth(ss)/max(fwidth(uv.y),1e-6), py = fwidth(ss); c = mix(c, vec3(.60,.595,.58), (1.-smoothstep(.010,.010+py,a))*(1.-t)); }
    } else c = mix(vec3(1.),k,.10)*vec3(.915,.90,.875)*(.50+.40*abs(N.z))*mix(1.,.9,step(.5,N.y));
    o = vec4(mix(c, vec3(1.), solma), 1.);
  }`;
  const VR = `#version 300 es
  layout(location=0) in vec3 a; layout(location=1) in vec3 b; uniform float x,w,r,cy,zc,tel; ${BAK}
  out vec3 m; out vec3 n;
  void main(){ vec3 p = tel>.5 ? vec3(x+a.y*r, cy+a.x*w, zc+a.z*r) : vec3(x+(a.x-.5)*w, cy+a.y*r, zc+a.z*r); gl_Position = iz(bak(p)); m = vec3((a.x-.5)*w, a.yz); n = b; }`;
  const FR = `#version 300 es
  precision highp float; in vec3 m; in vec3 n; out vec4 o; uniform float solma,kw,tel;
  void main(){ vec3 c;
    if (abs(n.x)>.5) c = vec3(.17+.06*m.y)*(1.-.4*smoothstep(.86,.9,length(m.yz)));
    else if (tel>.5) c = vec3(.42);
    else { float y = n.y; c = vec3(.10+.10*smoothstep(-.4,.9,y)+.26*exp(-pow((y-.6)/.13,2.))); float d = abs(m.x)-kw*.5; if (kw>0.) c *= 1.-.55*exp(-max(d,0.)*30.); }
    o = vec4(mix(c,vec3(1.),solma),1.); }`;
  const VG = `#version 300 es
  layout(location=0) in vec2 a; ${BAK} out vec3 wp; void main(){ wp = vec3(cam.x+a.x*34., a.y*9., ${DUVAR.toFixed(2)}); gl_Position = iz(bak(wp)); }`;
  const FG = `#version 300 es
  precision highp float; in vec3 wp; out vec4 o; uniform float sag,solma; ${GOLGE}
  void main(){ float k = 1.-smoothstep(sag-.1, sag+.4, wp.x); vec3 c = vec3(${ZEMIN.join(",")})*golge(wp)*(1.-.80*k); o = vec4(mix(c,vec3(1.),solma),1.); }`;

  function prog(v, fr) {
    const p = gl.createProgram();
    for (const [tur, k] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, fr]]) {
      const s = gl.createShader(tur); gl.shaderSource(s, k); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p); const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); }
    return { p, u };
  }
  function vao(veri, parca, idx) {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(veri), gl.STATIC_DRAW);
    const adim = parca.reduce((x, y) => x + y) * 4; let o = 0;
    parca.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, adim, o); o += n * 4; });
    if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); }
    gl.bindVertexArray(null); return { v, n: idx ? idx.length : veri.length / (adim / 4) };
  }

  function kur() {
    gl = tuval.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power" });
    if (!gl) return false;
    aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    P.k = prog(VS, FS); P.r = prog(VR, FR); P.g = prog(VG, FG);
    // Satırlar: arkaya sarkan uç, üst yay, ön yüz, alt yay, arka yüz
    const sat = [], N = 32, M = 64, PI = Math.PI;
    sat.push([1, 0, -1, 0, -PI, 1]);
    for (let i = 0; i <= N; i++) { const q = PI * (1 - i / N); sat.push([1, Math.sin(q), Math.cos(q), 0, -q, 0]); }
    for (let i = 1; i <= M; i++) sat.push([1 - 2 * i / M, 0, 1, i / M, 0, 0]);
    for (let i = 1; i <= N; i++) { const q = PI * i / N; sat.push([-1, -Math.sin(q), Math.cos(q), 1, q, 0]); }
    const vr = [], ix = [], C = 5;
    sat.forEach((s, i) => { for (let c = 0; c < C; c++) { vr.push(c / (C - 1), ...s); if (i && c) { const k = i * C + c; ix.push(k - C - 1, k - 1, k - C, k - C, k - 1, k); } } });
    V.k = vao(vr, [4, 3], ix); const sr = (C - 1) * 6; V.asili = [0, (1 + N + M) * sr]; V.bant = [sr, (2 * N + M) * sr];
    const m = [], K = 40;
    for (let i = 0; i < K; i++) {
      const p = i / K * 2 * PI, q = (i + 1) / K * 2 * PI, a = [Math.sin(p), Math.cos(p)], c = [Math.sin(q), Math.cos(q)];
      for (const [x, z] of [[0, a], [1, a], [0, c], [0, c], [1, a], [1, c]]) m.push(x, ...z, 0, ...z);
      for (const x of [0, 1]) for (const z of [[0, 0], a, c]) m.push(x, ...z, x * 2 - 1, 0, 0);
    }
    V.r = vao(m, [3, 3]); V.g = vao([-1, -1, 1, -1, -1, 1, 1, 1], [2]);
    // Kâğıt lifi: tekrarlanabilir gürültü, bir kez üretilir
    const B = 256, g = new Uint8Array(B * B), h = new Float32Array(B * B); let tohum = 7; const rs = () => (tohum = tohum * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < B * B; i++) h[i] = rs() - .5;
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { let s = 0; for (let j = 0; j < 4; j++) s += h[y * B + (x + j) % B] + h[((y + j) % B) * B + x] * .6; g[y * B + x] = 128 + s * 62; }
    gren = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, gren); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, B, B, 0, gl.RED, gl.UNSIGNED_BYTE, g); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    HEP.forEach(k => { k.doku = null; k.murek = 0; });
    return true;
  }

  // Doku yükleme: hareketi bölmemek için kare başına en fazla bir kâğıt
  const hazir = k => fontHazir && ((BASKI[k.id] || {}).gerek || []).every(g => RESIM[g]);
  function siradaki() { let iyi = null, u = 1e9; for (const k of HEP) if (!k.doku && hazir(k)) { const q = Math.abs(k.x - cam); if (q < u) { u = q; iyi = k; } } return iyi; }
  let bosDoku = null;
  function yukle(k) {
    const c = k.son ? bas("son") : bas(k.id, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    if (k.id === "bos" && bosDoku && !gl.isContextLost() && gl.isTexture(bosDoku)) k.doku = bosDoku;
    else {
      const d = k.doku = gl.createTexture(); if (k.id === "bos") bosDoku = d;
      gl.bindTexture(gl.TEXTURE_2D, d); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    k.uz = k.en * c.height / c.width; k.oran = c.height / c.width; if (!k.asili) { k.off += k.bas0 * k.en; k.bas0 = 0; }
  }

  const aciya = c => { const e = Math.min(Math.max((c - (cam1 - 7)) / 6, 0), 1), a = aci0 * (1 - e * e * (3 - 2 * e)); sin = Math.sin(a); cos = Math.cos(a); };
  // z derinliğindeki düzlemde, ekranın yatay konumuna (-1..1) düşen nokta
  const yerX = (n, z) => { const q = n / fx; return (q * (D - z * cos) - z * sin) / (cos - q * sin); };
  function olc() {
    gen = sahne.clientWidth; yuk = sahne.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(3.4e6 / (gen * yuk))));
    const W = Math.round(gen * dpr), H = Math.round(yuk * dpr); if (tuval.width !== W || tuval.height !== H) { tuval.width = W; tuval.height = H; }
    dik = gen < 700; aci0 = dik ? .17 : .25; f = D / YARI; fx = f / (gen / yuk); kay = dik ? .07 : .045;
    SON.en = ana.offsetWidth / (fx / (D - R) * gen / 2) * (gen <= 860 ? 1.02 : 1); SON.uz = SON.en * (SON.oran || .9); SON.x = SAG + 2.4 + SON.en / 2; cam1 = SON.x;
    sin = Math.sin(aci0); cos = Math.cos(aci0);
    cam0 = dik ? A[0].x - yerX(-.02, 1) : .02 - yerX(-1, R);
    bir = dik ? 92 : 128; kir = cam1 - SON.en / 2 - 2.4 - yerX(1, R) * .55; yol = (kir - cam0) * bir + (cam1 - kir) * bir * .42; tut = -parseFloat(getComputedStyle(ana).marginTop) || 0;
    pres.style.height = Math.round(yuk + yol + tut) + "px";
    // sayfanın sağ kenarındaki gölge, sahnedekiyle aynı ışık hesabından
    const d = R - DUVAR, q = 2 * (D - DUVAR) / (fx * gen), kn = SON.en / 2, du = [0, 4, 8, 14, 22, 32, 44, 60, 80].map(p => { const x = (ana.offsetWidth / 2 + p) * q - .4 * d; return `rgba(0,0,0,${((.40 - .05 * d) / (1 + Math.exp((x - kn) / (.012 + .05 * d)))).toFixed(3)}) ${p}px`; });
    ana.style.setProperty("--golge", `linear-gradient(to right,${du.join(",")})`);
    hesapla(); cam = hedef; kirli = true; iste();
  }
  function hesapla() {
    const s = Math.min(Math.max(scrollY - pres.offsetTop, 0), yol), ilk_ = (kir - cam0) * bir; hedef = s < ilk_ ? cam0 + s / bir : kir + (s - ilk_) / (bir * .42);
    sahne.classList.toggle("sonda", scrollY - pres.offsetTop > yol - yuk * .2);
    // son kâğıt sayfayla aynı hızda iner; üstündeki baskı payı başlığın hemen üstünde kalır
    const b = 2 * (D - R) / (fx * gen), y0 = (1 - (UST * f / (D - R) + kay)) / 2 * yuk; SON.off = 1 - (yuk - (Math.min(scrollY - pres.offsetTop, yol + tut) - yol) - 40 - y0) * b; kirli = true;
  }
  const ekran = (x, y, z) => { const a = x - cam, d = D + a * sin - z * cos; return [((a * cos + z * sin) * fx / d + 1) / 2 * gen, (1 - (y * f / d + kay)) / 2 * yuk]; };
  const alt = k => k.asili ? k.yt - k.uz - k.off : k.son ? -9 : -UST;
  const onde = k => k.z + k.r;
  function vur(mx, my) {
    let iyi = -1, zz = -1;
    L.forEach((k, i) => {
      const z = onde(k), a = yerX(mx / gen * 2 - 1, z), x = cam + a; if (Math.abs(x - k.x) > k.en / 2 || z < zz) return;
      const y = (1 - 2 * my / yuk - kay) * (D + a * sin - z * cos) / f; if (y < k.yt + k.r && y > alt(k) - (k.asili ? 0 : k.r)) { iyi = i; zz = z; }
    });
    return iyi;
  }
  const kutu = k => { const z = onde(k), u = k.yt + k.r * .5, b = alt(k), n = [ekran(k.x - k.en / 2, u, z), ekran(k.x + k.en / 2, u, z), ekran(k.x - k.en / 2, b, z), ekran(k.x + k.en / 2, b, z)]; return [n[0][0], Math.min(n[0][1], n[1][1]), n[1][0], Math.max(n[2][1], n[3][1])]; };

  function ciz() {
    aciya(cam); gl.viewport(0, 0, tuval.width, tuval.height);
    const s = secili >= 0 ? Math.min(1, t * 1.3) : 0, solma = s * s * (3 - 2 * s) * .86;
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clearColor(...ZEMIN, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const gor = HEP.filter(k => { const z = onde(k); return ekran(k.x + k.en / 2, 0, z)[0] > -60 && ekran(k.x - k.en / 2, 0, z)[0] < gen + 60; });
    const ortak = q => { gl.uniform3f(q.cam, cam, sin, cos); gl.uniform3f(q.pr, fx, f, kay); };
    const onler = (q, z, x, en, haric) => {
      const o = gor.filter(k => k !== haric && L[secili] !== k && onde(k) > z + .1 && (k.asili || haric === null) && Math.abs(k.x - x) < (k.en + en) / 2 + .7).slice(0, 5);
      gl.uniform1i(q.onn, o.length); if (o.length) { gl.uniform4fv(q.on_, o.flatMap(k => [k.x - k.en / 2, k.x + k.en / 2, alt(k), k.yt + k.r])); gl.uniform1fv(q.onz, o.map(onde)); }
    };
    // duvar
    gl.useProgram(P.g.p); gl.bindVertexArray(V.g.v); ortak(P.g.u); gl.uniform1f(P.g.u.sag, SAG); gl.uniform1f(P.g.u.solma, solma); onler(P.g.u, DUVAR, SON.x, SON.en, null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // kâğıtlar
    const U = P.k.u, bant = (k, tt, so) => {
      const b = alt(k); gl.uniform1f(U.x, k.x); gl.uniform1f(U.w, k.en); gl.uniform1f(U.zc, k.z); gl.uniform1f(U.yt, k.yt); gl.uniform1f(U.yb, b); gl.uniform1f(U.r, k.r); gl.uniform1f(U.uz, k.uz);
      gl.uniform1f(U.off, k.asili ? -k.off : ((k.off % k.uz) + k.uz) % k.uz); gl.uniform1f(U.as, k.asili ? 1 : k.son ? -1 : 0); gl.uniform1f(U.kiv, k.asili ? .10 + bow * k.yon * .5 : 0); gl.uniform1f(U.t, tt); gl.uniform1f(U.lb, tt > 0 ? 0 : 1.6); gl.uniform1f(U.solma, so); gl.uniform1f(U.var, k.murek || 0);
      onler(U, onde(k), k.x, k.en, k); if (k.doku) gl.bindTexture(gl.TEXTURE_2D, k.doku);
      const [i, n] = k.asili || k.son ? V.asili : V.bant; gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, i * 2);
    };
    gl.useProgram(P.k.p); gl.bindVertexArray(V.k.v); ortak(U); gl.uniform1i(U.d, 0); gl.uniform1i(U.gr, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gren); gl.activeTexture(gl.TEXTURE0); gl.uniform4f(U.dk, 0, 0, 1, DT);
    for (const k of gor) if (L[secili] !== k) bant(k, 0, solma);
    // merdaneler, çubuklar ve askı telleri
    gl.useProgram(P.r.p); gl.bindVertexArray(V.r.v); ortak(P.r.u); const Q = P.r.u; gl.uniform1f(Q.solma, solma);
    const silindir = (x, w, r, y, z, kw, tel) => { gl.uniform1f(Q.x, x); gl.uniform1f(Q.w, w); gl.uniform1f(Q.r, r); gl.uniform1f(Q.cy, y); gl.uniform1f(Q.zc, z); gl.uniform1f(Q.kw, kw); gl.uniform1f(Q.tel, tel); gl.drawArrays(gl.TRIANGLES, 0, V.r.n); };
    for (const k of gor) {
      if (k.asili) { const w = k.en + .44; silindir(k.x, w, CUBUK, k.yt, k.z, k.en, 0); for (const q of [-1, 1]) silindir(k.x + q * (w / 2 - .07), 9, .011, k.yt, k.z, 0, 1); }
      else { silindir(k.x, k.en + .06, R - .012, k.yt, 0, k.en, 0); if (!k.son) silindir(k.x, k.en + .06, R - .012, -UST, 0, k.en, 0); }
    }
    if (secili >= 0) {
      gl.useProgram(P.k.p); gl.bindVertexArray(V.k.v);
      const k = L[secili], b = dikd, dx = DT / fx, dy = DT / f;
      gl.uniform4f(U.dk, (b.left / gen * 2 - 1) * dx, (1 - b.top / yuk * 2 - kay) * dy, b.width / gen * 2 * dx, DT);
      gl.clear(gl.DEPTH_BUFFER_BIT); bant(k, Math.max(t, 1e-4), 0);
    }
  }

  const dugme = [], bag = [];
  function yerlestir() {
    L.forEach((k, i) => {
      const e = dugme[i]; if (!e) return; const [x1, y1, x2, y2] = kutu(k), a = Math.max(x1, 6), b = Math.min(x2, gen - 6), u = Math.max(y1, 6), v = Math.min(y2, yuk - 60);
      e.gorunur = b - a > Math.min(120, x2 - x1 - 10); e.style.opacity = e.gorunur ? 1 : 0; e.style.transform = `translate(${Math.round(a)}px,${Math.round(u)}px)`; e.style.width = Math.max(b - a, 40) + "px"; e.style.height = Math.max(v - u, 40) + "px";
    });
    const k = A[0], b = BASKI.ad, p = (x, y) => ekran(k.x - k.en / 2 + x / b.W * k.en, k.yt - y / b.H() * k.uz - k.off, onde(k));
    const [o] = p(0, 0), var_ = o > -k.en * 200 && o < gen;
    bag.forEach(({ e, y }) => { e.style.visibility = var_ && secili < 0 ? "" : "hidden"; if (!var_) return; const [, , x0, y0, w, h] = y, p0 = p(x0, y0), p1 = p(x0 + w, y0), p2 = p(x0, y0 + h); e.style.transform = `matrix(${(p1[0] - p0[0]) / w},${(p1[1] - p0[1]) / w},${(p2[0] - p0[0]) / h},${(p2[1] - p0[1]) / h},${p0[0]},${p0[1]})`; });
  }

  const yum = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const salin = (k, c) => .22 + k.yon * .22 * Math.sin((c - k.x) * .33);
  function kare(z) {
    raf = 0; const dt = Math.min(z - (son || z - 16), 90); son = z; let surer = false; const onceki = cam;
    if (Math.abs(hedef - cam) > .0006) { cam += (hedef - cam) * (azalt.matches ? 1 : 1 - Math.exp(-dt / (hedef >= cam1 ? 60 : 105))); surer = true; } else cam = hedef;
    const d = cam - onceki;
    if (d) { kirli = true; if (fare && secili < 0) this_ustune(vur(...fare)); }
    const bh = azalt.matches ? 0 : Math.max(-1, Math.min(1, d / dt * 40)); if (Math.abs(bh - bow) > .004) { bow += (bh - bow) * (1 - Math.exp(-dt / 160)); kirli = surer = true; } else bow = bh;
    L.forEach((k, i) => {
      const th = i === ust ? 1 : 0; if (k.tut !== th) { k.tut += (th - k.tut) * (1 - Math.exp(-dt / 90)); if (Math.abs(th - k.tut) < .01) k.tut = th; else surer = true; }
      if (d && !azalt.matches && i !== secili) { k.off += (k.asili ? salin(k, cam) - salin(k, onceki) : d * 1.4 * k.yon) * (1 - k.tut); if (k.asili) k.off = Math.max(k.off, 0); }
    });
    if (d && !azalt.matches) for (const k of S) if (k.id === "bos") k.off += d * 1.4 * k.yon;
    if (acilis) { const g = Math.min((z - acilis) / 1500, 1), e = Math.pow(1 - g, 3); HEP.forEach(k => { const y = e * (k.asili ? .3 : 2.1 * k.yon); k.off += y - k.ac; k.ac = y; }); if (g < 1) surer = true; else acilis = 0; kirli = true; }
    if (secili >= 0 && t !== tHedef) {
      const g = sure ? Math.min((z - basla) / sure, 1) : 1; t = t0 + (tHedef - t0) * yum(g); if (g === 1) t = tHedef;
      L[secili].off = off0 + (off1 - off0) * yum(g); kirli = true;
      if (g < 1) surer = true; else { const b = bitti; bitti = null; if (t === 0) secili = -1; b && b(); }
    }
    if (gorunurMu()) {
      const y = siradaki(), yakin = y && Math.abs(y.x - cam) < 8;
      if (y && (yakin || !surer)) { if (yakin || z - uzakta > 70) { yukle(y); uzakta = z; kirli = true; } surer = true; }
      if (ilk && fontHazir && !yakin) { ilk = false; acilis = performance.now(); surer = true; }
      for (const k of HEP) if (k.doku && k.murek !== 1) { k.murek = azalt.matches ? 1 : Math.min(1, (k.murek || 0) + dt / 260); kirli = surer = true; }
    }
    if (kirli && gorunurMu()) { ciz(); yerlestir(); }
    kirli = false; if (surer) iste(); else son = 0;
  }
  const gorunurMu = () => scrollY < pres.offsetTop + pres.offsetHeight;
  function iste() { if (!raf && gl) raf = requestAnimationFrame(kare); }
  let degisti = () => { };
  function this_ustune(i) { if (i !== ust) { ust = i; sahne.style.cursor = i >= 0 ? "pointer" : ""; degisti(i); iste(); } }
  function gec(hedefT, dik_, o1, son_) { dikd = dik_; t0 = t; tHedef = hedefT; off0 = L[secili].off; off1 = o1; basla = performance.now(); sure = azalt.matches ? 0 : 880; bitti = son_; kirli = true; iste(); }
  const enYakin = k => k.asili ? 0 : Math.round(k.off / k.uz) * k.uz;

  return {
    L, dugme, bag, vur, iste, ekran, kutu, onDegisim(f) { degisti = f; },
    baslat() {
      if (!kur()) { document.documentElement.classList.add("duz"); return false; }
      Promise.all(["700 40px", "600 40px", "400 40px"].map(b => document.fonts.load(b + ' "Libre Franklin"', "Çığşa")).concat(document.fonts.load('400 16px "Cousine"', "aışğ"))).then(() => {
        fontHazir = true; ilk = !azalt.matches && scrollY < 10; if (ilk) HEP.forEach(k => { k.ac = k.asili ? .3 : 2.1 * k.yon; k.off += k.ac; }); iste();
      });
      bekleyen.push(iste); olc(); cam = hedef; A.forEach(k => k.off = salin(k, cam)); new ResizeObserver(olc).observe(sahne);
      addEventListener("scroll", () => { if (secili < 0) { hesapla(); iste(); } }, { passive: true });
      tuval.addEventListener("webglcontextlost", e => e.preventDefault());
      tuval.addEventListener("webglcontextrestored", () => { bosDoku = null; kur(); kirli = true; iste(); });
      return true;
    },
    fare(x, y) { fare = x === undefined ? null : [x, y]; this_ustune(fare ? vur(x, y) : -1); },
    ustune: this_ustune,
    // Kâğıt sahneden çekilebilir mi: sahne tam yerinde duruyor ve kâğıt ekranda
    cekilir(i) { if (!gl || i < 0 || Math.abs(sahne.getBoundingClientRect().top) > 1 || !L[i].doku) return false; const [a, , b] = kutu(L[i]); return b > 60 && a < gen - 60; },
    solda(i) { const [a, , b] = kutu(L[i]); return (a + b) / 2 < gen / 2; },
    cek(i, d, son_) { secili = i; t = 0; gec(1, d, enYakin(L[i]), son_); },
    birak(i, d, son_) {
      if (secili !== i) { hesapla(); cam = hedef; aciya(cam); secili = i; t = 1; }
      const k = L[i], ol = k.en / d.width; let b = d, o = 0;
      if (d.top < -20 && !k.asili) { o = (-20 - d.top) * ol; b = { left: d.left, width: d.width, top: -20 }; }
      k.off = enYakin(k) + o; gec(0, b, k.asili ? salin(k, cam) : k.off, son_);
    },
    birakSessiz() { if (secili >= 0) { const k = L[secili]; if (k.asili) k.off = salin(k, cam); } secili = -1; t = tHedef = 0; hesapla(); cam = hedef; kirli = true; iste(); },
    git(i) { return pres.offsetTop + Math.min(Math.max((L[i].x - (dik ? .2 : .6) - cam0) * bir, 0), yol); }
  };
})();
