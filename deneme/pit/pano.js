/* Pit panosu: tek çizim çağrılı küçük bir WebGL2 sahnesi.
   Kapalı hava ışığı 12 yönden gelir, her yönün kendi gölge haritası vardır.
   Hareket yokken hiçbir şey çizilmez. */
(function () {
  "use strict";
  var PW = 12.6, PH = 10.6;                 // pano ölçüsü (1 birim = bir dar plaka)
  var X0 = -5.55;
  // Yalnız arac/ altındaki resim üretimi kullanır: panoyu iki yana uzatma, gölge haritası boyu.
  var AY = window.PANO_AYAR || {}, EK = AY.ek || 0;
  var SATIR = [                             // plaka genişliği, yüksekliği, malzeme, kapasite (en çok 11 giden + 11 gelen)
    { w: 1.6, h: 2.9, m: 2, n: 6 },
    { w: 1.0, h: 1.75, m: 2, n: 22 },
    { w: 1.0, h: 2.1, m: AY.m3 || 3, n: 22 },
    { w: 1.0, h: 1.75, m: 4, n: 22 }
  ];
  var RAY = 0.3, RAY_DIS = 0.5, PAY = 0.052, ORAN = 0.59;    // ray, rayın dış yüzü, plaka arası boşluk, harf boyu / plaka boyu
  var VIDA = [-5.86, -2.02, 2.1, 5.94], RAYLAR = [];
  for (var ev = 1; ev * 3.96 < EK + 0.3; ev++) VIDA.push(5.94 + ev * 3.96, -5.86 - ev * 3.96);
  (function () {
    var y = PH / 2 - 0.3 - RAY; RAYLAR.push(y + RAY / 2);
    SATIR.forEach(function (s) { s.y = y - s.h / 2; y -= s.h + RAY; RAYLAR.push(y + RAY / 2); });
  })();

  /* ---------- geometri ---------- */
  function Orgu() { this.v = []; this.i = []; this.n = 0; }
  Orgu.prototype.nokta = function (p, n, l, o, m, k, t) {
    this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], l[0], l[1], l[2], o, m, k, t);
    return this.n++;
  };
  function ekle(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function birim(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
  function capraz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function nokta(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  // pahlı kutu
  Orgu.prototype.kutu = function (c, b, r, o, m, tohum) {
    var self = this, h = [b[0] / 2, b[1] / 2, b[2] / 2];
    var P = function (s, eksen) {            // köşe s, eksen yüzüne ait nokta
      var p = [0, 0, 0];
      for (var a = 0; a < 3; a++) p[a] = s[a] * (h[a] - (a === eksen ? 0 : r));
      return p;
    };
    var koy = function (s, e, kenar) {
      var p = P(s, e), n = [0, 0, 0]; n[e] = s[e];
      return self.nokta(ekle(c, p), n, p, o, m, kenar, tohum);
    };
    for (var e = 0; e < 3; e++) for (var y = -1; y < 2; y += 2) {
      var a = (e + 1) % 3, d = (e + 2) % 3, q = [];
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) { var s = [0, 0, 0]; s[e] = y; s[a] = k[0]; s[d] = k[1]; q.push(koy(s, e, 0)); });
      this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    for (e = 0; e < 3; e++) {                // e: kenarın uzandığı eksen
      a = (e + 1) % 3; d = (e + 2) % 3;
      for (var i = -1; i < 2; i += 2) for (var j = -1; j < 2; j += 2) {
        var s1 = [0, 0, 0], s2 = [0, 0, 0]; s1[a] = s2[a] = i; s1[d] = s2[d] = j; s1[e] = -1; s2[e] = 1;
        q = [koy(s1, a, 1), koy(s2, a, 1), koy(s2, d, 1), koy(s1, d, 1)];
        this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      }
    }
    for (var x = -1; x < 2; x += 2) for (y = -1; y < 2; y += 2) for (var z = -1; z < 2; z += 2) {
      var s = [x, y, z]; this.i.push(koy(s, 0, 1), koy(s, 1, 1), koy(s, 2, 1));
    }
  };
  // köşeleri yuvarlak levha
  Orgu.prototype.levha = function (w, h, R, z0, z1, r, m) {
    var N = 7, hat = [], self = this;
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(function (k) {
      for (var i = 0; i <= N; i++) {
        var t = (k[2] + i / N) * Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
        hat.push([k[0] * (w / 2 - R) + c * R, k[1] * (h / 2 - R) + s * R, c, s]);
      }
    });
    var M = hat.length, on = [], arka = [], y1 = [], y2 = [], p1 = [];
    hat.forEach(function (q) {
      var ic = [q[0] - q[2] * r, q[1] - q[3] * r];
      on.push(self.nokta([ic[0], ic[1], z1], [0, 0, 1], [ic[0], ic[1], z1], 0, m, 0, 0));
      p1.push(self.nokta([ic[0], ic[1], z1], [0, 0, 1], [ic[0], ic[1], z1], 0, m, 1, 0));
      y1.push(self.nokta([q[0], q[1], z1 - r], [q[2], q[3], 0], [q[0], q[1], z1], 0, m, 1, 0));
      y2.push(self.nokta([q[0], q[1], z0], [q[2], q[3], 0], [q[0], q[1], z0], 0, m, 0, 0));
      arka.push(self.nokta([q[0], q[1], z0], [0, 0, -1], [q[0], q[1], z0], 0, m, 0, 0));
    });
    for (var i = 0; i < M; i++) {
      var j = (i + 1) % M;
      if (i > 0 && i < M - 1) { this.i.push(on[0], on[i], on[i + 1], arka[0], arka[i], arka[i + 1]); }
      this.i.push(p1[i], p1[j], y1[j], p1[i], y1[j], y1[i], y1[i], y1[j], y2[j], y1[i], y2[j], y2[i]);
    }
  };
  // dönel gövde; profil: [yarıçap, konum] listesi, eksen 'z' ya da 'y'
  Orgu.prototype.tornala = function (c, prof, N, eksen, m, faz) {
    for (var k = 0; k < prof.length - 1; k++) {
      var a = prof[k], b = prof[k + 1], dr = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dr, dz) || 1;
      var nr = dz / L, nz = -dr / L, ilk = this.n;
      for (var i = 0; i <= N; i++) {
        var t = (faz || 0) + i / N * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), self = this;
        [a, b].forEach(function (q) {
          var p, n;
          if (eksen === "z") { p = [C * q[0], S * q[0], q[1]]; n = [C * nr, S * nr, nz]; }
          else { p = [C * q[0], q[1], S * q[0]]; n = [C * nr, nz, S * nr]; }
          self.nokta(ekle(c, p), n, p, 0, m, 0, c[0] * 3.1 + c[1] * 7.7);
        });
      }
      for (i = 0; i < N; i++) { var q = ilk + i * 2; this.i.push(q, q + 2, q + 3, q, q + 3, q + 1); }
    }
  };
  // kafa: 0 alyan, 1 siyah alyan, 2 yıldız. Yuva gölgelendiricide açılır, açısı tohumdan gelir.
  Orgu.prototype.vida = function (x, y, z, R, kafa, tohum) {
    var ilk = this.v.length;
    this.tornala([x, y, z], [[R * 1.42, 0], [R * 1.42, 0.016], [R * 1.36, 0.024], [R * 1.08, 0.024]], 24, "z", 5);
    this.tornala([x, y, z], [[R, 0.01], [R, 0.05], [R * 0.94, 0.068], [R * 0.76, 0.084], [0.0001, 0.088]], 24, "z", 5);
    for (var i = ilk; i < this.v.length; i += 13) { this.v[i + 6] /= R; this.v[i + 7] /= R; this.v[i + 11] = kafa / 2; this.v[i + 12] = tohum; }
  };

  function kur(sapX) {
    var o = new Orgu(), sap = new Orgu();
    o.levha(PW + 2 * EK, PH, 0.32, -0.34, 0, 0.05, 0);
    var y = PH / 2 - 0.3 - RAY / 2, ry = [y];
    SATIR.forEach(function (s) { y -= s.h + RAY; ry.push(y); });
    ry.forEach(function (yy, k) {
      o.kutu([0.04, yy, 0.12], [12.3 + 2 * EK, RAY, 0.26], 0.02, 0, 1, k * 1.7);
      o.kutu([0.04, yy, 0.3], [12.3 + 2 * EK, RAY_DIS, 0.1], 0.028, 0, 9, k * 1.7 + 0.4);
      VIDA.forEach(function (xx, j) {
        var t = k * 4 + j, farkli = t === 6 ? 2 : (t === 13 || t === 3 ? 1 : 0);
        o.vida(xx, yy + (t * 0.618 % 1 - 0.5) * 0.03, 0.348, 0.118, farkli, t * 0.387 + 0.1);
      });
    });
    SATIR.forEach(function (s, k) { o.kutu([X0 - 0.17, s.y, 0.125], [0.3, s.h + 0.02, 0.25], 0.025, 0, 1, 9 + k); });
    o.golgeli = 0;
    // sap: arkadan kelepçeli boru ve kauçuk tutamak
    sap.kutu([sapX, -PH / 2 - 0.12, -0.5], [1.7, 1.5, 0.3], 0.05, 0, 1, 21);
    sap.vida(sapX - 0.62, -PH / 2 - 0.52, -0.35, 0.13, 0, 0.3); sap.vida(sapX + 0.62, -PH / 2 - 0.52, -0.35, 0.13, 0, 0.71);
    var c = [sapX, 0, -0.55];
    sap.tornala(c, [[0.34, -60], [0.34, -PH / 2 - 0.5]], 40, "y", 6);
    sap.tornala(c, [[0.345, -PH / 2 - 0.98], [0.42, -PH / 2 - 0.95], [0.42, -PH / 2 - 0.36], [0.39, -PH / 2 - 0.32], [0.001, -PH / 2 - 0.32]], 40, "y", 1);
    var g = [], yb = -PH / 2 - 2.05;
    g.push([0.36, yb], [0.45, yb - 0.05]);
    for (var i = 0; i < 40; i++) { var q = yb - 0.12 - i * 0.2; g.push([0.45, q], [0.45, q - 0.12], [0.42, q - 0.135], [0.42, q - 0.185]); }
    g.push([0.45, q - 0.26], [0.36, q - 0.31]);
    // profil yukarıdan aşağı yazıldı, normaller dışa baksın diye ters çevir
    sap.tornala(c, g.reverse(), 40, "y", 8);
    // plakalar
    var no = 1;
    SATIR.forEach(function (s) {
      s.ilk = no;
      for (var k = 0; k < s.n; k++) {
        o.kutu([0, s.y, 0.13], [s.w - PAY, s.h + 0.08, 0.14], 0.022, no, s.m, no * 3.713 % 17);
        no++;
      }
    });
    o.plaka = no; o.golgeli = o.i.length;   // sap gölge haritasına girmez, sona eklenir
    var kay = o.n; sap.i.forEach(function (q) { o.i.push(q + kay); }); for (var q0 = 0; q0 < sap.v.length; q0++) o.v.push(sap.v[q0]); o.n += sap.n;
    return o;
  }

  /* ---------- yüzey dokusu ---------- */
  function doku() {
    var N = 512, t = 11, r = function () { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; };
    var kat = [8, 32, 128].map(function (n) { var a = new Float32Array(n * n); for (var i = 0; i < n * n; i++) a[i] = r(); return { n: n, a: a }; });
    function g(k, u, v) {
      var n = k.n, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h);
      var A = function (p, q) { return k.a[(q % n) * n + (p % n)]; };
      return (A(i, j) * (1 - f) + A(i + 1, j) * f) * (1 - h) + (A(i, j + 1) * (1 - f) + A(i + 1, j + 1) * f) * h;
    }
    var c = document.createElement("canvas"); c.width = c.height = N; var x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#000"; x.fillRect(0, 0, N, N); x.lineCap = "round";
    for (var i = 0; i < 230; i++) {          // çizikler, çoğu kısa ve sığ
      var a = r() * N, b = r() * N, u = Math.pow(r(), 3) * 190 + 5, y = (r() - 0.5) * 0.5 + (r() < 0.12 ? 1.2 : 0), s = 0.14 + Math.pow(r(), 3) * 0.86;
      x.strokeStyle = "rgba(255,255,255," + s + ")"; x.lineWidth = 0.5 + r() * 0.7;
      for (var dx = -N; dx <= N; dx += N) { x.beginPath(); x.moveTo(a + dx, b); x.quadraticCurveTo(a + dx + u / 2, b + y * u * 0.4, a + dx + u, b + y * u); x.stroke(); }
    }
    var cz = x.getImageData(0, 0, N, N).data, im = x.createImageData(N, N), d = im.data;
    for (var j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var q = (j * N + i) * 4, uu = i / N, vv = j / N;
      d[q] = 255 * (g(kat[0], uu, vv) * 0.4 + g(kat[1], uu, vv) * 0.35 + g(kat[2], uu, vv) * 0.25);
      d[q + 1] = cz[q]; d[q + 2] = r() * 255; d[q + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c;
  }

  /* ---------- gölgelendiriciler ---------- */
  var L = 12, SX = 4, SY = 3, KARE = AY.kare || 768;
  var ortak = "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n";
  // uO: x yolu, düşüş, eğim, harf numarası + büyük harf boyu / 10
  var tasi = "vec3 tasi(vec3 a,vec3 l,vec4 o,float k){vec3 m=a-l;float s=sin(o.z),c=cos(o.z);return m+vec3(c*l.x-s*l.y,s*l.x+c*l.y,l.z)+vec3(o.x,o.y,-o.y*(.06+.2*k));}";
  var VS = ortak + "layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aL;layout(location=3) in vec4 aM;" +
    "uniform vec4 uO[80];uniform mat3 uR;uniform vec4 uC;uniform vec3 uV;uniform vec2 uK;" +
    "out vec3 vP;out vec3 vN;out vec3 vB;out vec3 vL;out vec3 vW;flat out vec4 vM;out float vK;flat out vec2 vG;" + tasi +
    "void main(){vec4 o=uO[int(aM.x+.5)];bool pl=aM.x>.5;vec3 p=pl?tasi(aP,aL,o,fract(aM.w*.371)):aP;vP=p;float s=sin(o.z),c=cos(o.z);vec3 n=pl?vec3(c*aN.x-s*aN.y,s*aN.x+c*aN.y,aN.z):aN;" +
    "vB=n;vN=uR*n;vL=aL;vM=aM;vK=aM.z;vG=vec2(floor(o.w),fract(o.w)*10.);" +
    "vec3 w=uC.xyz+uR*(p*uC.w);vW=w;float D=uV.z;float q=(D-w.z)/D;" +
    "gl_Position=vec4((w.x+uK.x*q)/(uV.x*.5),(w.y+uK.y*q)/(uV.y*.5),(1.-(w.z+D)/(2.*D))*q*.999,q);if(o.w<0.)gl_Position=vec4(2.,2.,2.,1.);}";
  var GVS = ortak + "layout(location=0) in vec3 aP;layout(location=2) in vec3 aL;layout(location=3) in vec4 aM;uniform vec4 uO[80];uniform mat4 uS;" + tasi +
    "void main(){vec4 o=uO[int(aM.x+.5)];gl_Position=uS*vec4(aM.x>.5?tasi(aP,aL,o,fract(aM.w*.371)):aP,1.);if(o.w<0.||o.y<-.01)gl_Position=vec4(2.,2.,2.,1.);}";
  var GFS = ortak + "void main(){}";
  var FS = [ortak, "in vec3 vP;in vec3 vN;in vec3 vB;in vec3 vL;in vec3 vW;flat in vec4 vM;in float vK;flat in vec2 vG;out vec4 c;",
    "uniform sampler2D uH;uniform sampler2D uD;uniform sampler2DShadow uG;uniform mat4 uS[12];uniform vec4 uI[12];uniform vec3 uV;uniform vec4 uSH;",
    "const float RY[" + (SATIR.length + 1) + "]=float[](" + RAYLAR.map(function (v) { return v.toFixed(3); }).join(",") + ");",
    "float ort(vec3 r,float k){float g=mix(.10,1.15,smoothstep(-.3-k*.4,.65+k*.5,r.y));g*=mix(1.,.34,smoothstep(.1,.95,r.z)*(1.-k*.35));g+=1.1*pow(1.-k,1.8)*exp(-pow((r.x+.6)/(.2+k*.4),2.))*smoothstep(-.7,.25,r.y);return g;}",
    "void main(){int m=int(vM.y+.5);vec3 n=normalize(vN),b=normalize(vB),V=normalize(vec3(0.,0.,uV.z)-vW);",
    // ışık
    "float isik=0.,gor=0.,ta=.001;vec3 p=vP+b*.02;for(int i=0;i<12;i++){float nl=dot(n,uI[i].xyz);if(nl<=0.)continue;ta+=1.;vec3 q=(uS[i]*vec4(p,1.)).xyz*.5+.5;float g=1.;",
    "if(q.x>.003&&q.x<.997&&q.y>.003&&q.y<.997)g=texture(uG,vec3((q.xy+vec2(float(i%4),float(i/4)))/vec2(4.,3.),q.z-.0006));",
    "isik+=uI[i].w*nl*g;gor+=g;}gor/=ta;",
    "isik+=.05+.05*max(0.,-n.y);",
    // yüzey
    "vec2 yuz=abs(b.z)>.6?vL.xy:(abs(b.y)>.6?vL.xz:vL.yz);vec2 kay=vec2(vM.w*.37,vM.w*.61);",
    "vec3 d1=texture(uD,yuz*.21+kay).rgb;vec3 d2=texture(uD,yuz*vec2(.075,.33)+kay*1.7).rgb;float tane=texture(uD,yuz*1.9+kay).b-.5;",
    "float ben=texture(uD,yuz*.8+kay*2.3).r*.6+texture(uD,yuz*2.6+kay).r*.4;",       // boya döküğü biçimi
    "vec3 al=vec3(.03);float puruz=.5,met=0.,f0=.04,kenarO=1.;",
    // pano levhası: plakaların sürtündüğü yerde aşınmış, tozlu
    "if(m==0){al=vec3(.0125,.0128,.0132)+.008*(d1.r-.5)+.003*tane;float iz=smoothstep(.12,.9,d2.g)*step(abs(vP.x)," + (6.15 + EK).toFixed(2) + ");al+=vec3(.05,.051,.052)*iz*(.35+d1.r);puruz=.75-.2*iz;",
    "if(b.z>.9){float u=9.;for(int i=0;i<" + (SATIR.length + 1) + ";i++)u=min(u,abs(vP.y-RY[i])-" + (RAY_DIS / 2).toFixed(3) + ");u=max(u,0.);",
    "float cz=texture(uD,vec2(vP.x*.021+.3,vP.y*1.35)).r*.55+texture(uD,vec2(vP.x*.055,vP.y*3.7+.4)).r*.45;float sag=mix(.35,1.25,smoothstep(-6.,6.,vP.x));",
    "float sur=smoothstep(.46,.72,cz)*exp(-u*4.2)*sag;al+=vec3(.105,.105,.102)*sur;puruz-=.2*sur;",
    "al+=vec3(.021,.0205,.019)*smoothstep(.35,.8,texture(uD,vP.xy*.09+.2).r)*(.4+.6*d1.r);}",
    "else{float w=smoothstep(.5,.56,ben+.10*vK);al=mix(al,vec3(.16),w*.8);kenarO=mix(.35,1.,smoothstep(.3,.7,d1.r));}}",
    // ray yüzleri: boya uçlarda, vida çevresinde ve kenarda dökülmüş, altından çıplak metal çıkmış
    "else if(m==9||m==1){float boy=texture(uD,vec2(yuz.x*.034+vM.w*.29,vM.w*.13)).r*.6+texture(uD,vec2(yuz.x*.11+vM.w*.41,vM.w*.7)).r*.4;boy=smoothstep(.34,.68,boy);",
    "al=vec3(.021,.0215,.022)*(.86+.4*d1.r)+.004*tane;puruz=.46;float w=smoothstep(.55,1.,d2.g)*.25*boy;",
    "if(m==9){float e=vK>.5?0.:min(" + (RAY_DIS / 2).toFixed(3) + "-.028-abs(vL.y)," + (6.12 + EK).toFixed(2) + "-abs(vL.x));if(b.z<.9)e=0.;",
    "float uc=max(0.," + (6.15 + EK).toFixed(2) + "-abs(vL.x)),vd=9.;" + VIDA.map(function (v) { return "vd=min(vd,length(vL.xy-vec2(" + (v - 0.04).toFixed(3) + ",0.)));"; }).join(""),
    "float esik=ben+.22*exp(-uc*4.5)+.15*exp(-max(0.,vd-.16)*13.)+(boy-.42)*.30*exp(-e*22.)-.10*(1.-exp(-e*60.));w=max(w,smoothstep(.635,.66,esik));",
    "al*=1.-.35*smoothstep(.03,.0,.66-esik)*(1.-w);}",                                  // dökülen boyanın kalınlığı
    "else if(vK>.5)w=max(w,smoothstep(.55,.62,ben+.16*boy));",
    "if(vK>.5)kenarO=mix(.22,1.05,boy*boy)*(.65+.7*d1.r);",
    "met=w;al=mix(al,vec3(.47,.47,.46)*(.8+.4*d1.r),w);f0=mix(.05,.55,w);puruz=mix(.44,.42,w);}",
    // plakalar
    "else if(m>=2&&m<=4){vec3 pl=m==3?vec3(.80,.475,.018):(m==4?vec3(.63,.63,.595):vec3(.0095,.0098,.0102));vec3 by=m==2?vec3(.72,.72,.68):vec3(.013);",
    "float cap=vG.y,ph=cap/" + ORAN.toFixed(3) + ",pw=ph>2.5?1.6:1.;",
    "float ton=fract(vM.w*7.31);pl*=m==2?1.+.6*ton:.86+.17*ton;",
    "float leke=smoothstep(.45,.9,d1.r);if(m!=2)pl*=1.-.2*leke*d1.r-.12*smoothstep(.2,.9,d2.g);else pl+=vec3(.028)*smoothstep(.25,.95,d2.g);",
    "pl*=1.+.05*tane;float asin=0.;",
    "if(b.z>.9){float ex=pw*.5-" + (PAY / 2).toFixed(3) + "-abs(vL.x),ey=ph*.5-.1-abs(vL.y);",
    // kenarlardaki kir ve parmak izi, sonra boyanın attığı yerler
    "float kir=exp(-ex*13.)*.30+exp(-max(ey,0.)*8.)*.30;pl*=1.-kir*(m==2?-.9:1.)*(.35+1.1*d1.r);",
    "vec2 h=vec2(vL.x,-vL.y)/cap*100./vec2(110.,190.);if(abs(h.x)<.49&&abs(h.y)<.49){vec2 kt=vec2(mod(vG.x,9.),floor(vG.x/9.));vec2 uv=(kt+.5+h)/uSH.xy;",
    "float a=texture(uH,uv).a;float fw=max(fwidth(a),.02);float k=clamp((a-.5)/fw*.8+.5,0.,1.);vec2 e=vec2(.004,-.006)/uSH.xy;float kb=texture(uH,uv+e).a-texture(uH,uv-e).a;",
    "float dok=smoothstep(.675,.70,ben+.05*ton);k*=1.-dok*.8;by*=1.+.14*(d1.r-.5);pl=mix(pl,by,k);isik*=1.-.22*kb;}",
    "asin=smoothstep(.672,.70,ben+(.06+.13*ton*ton)*exp(-ex*30.)+.10*exp(-max(ey,0.)*16.)*ton*ton);}",
    "else asin=smoothstep(.5,.6,ben);",
    "al=mix(pl,m==2?vec3(.17,.17,.165):vec3(.15,.145,.13),asin*.85);if(vK>.5)kenarO=mix(.3,1.,smoothstep(.3,.7,d1.r));puruz=.38+.12*d1.r;f0=.042;}",
    // vida başı
    "else if(m==5){met=1.;f0=.5;puruz=.34;al=vec3(.44,.44,.43)*(.75+.5*d1.r);bool sy=vM.z>.25&&vM.z<.75;if(sy){al=vec3(.05);met=.4;f0=.09;}",
    "if(b.z>.35&&length(vL.xy)<.95){float t=vM.w*17.3,s=sin(t),c=cos(t);vec2 q=mat2(c,s,-s,c)*vL.xy;float d;",
    "if(vM.z>.75){vec2 a=abs(q);d=min(max(a.x-.13,a.y-.62),max(a.y-.13,a.x-.62))+.5;}else d=max(abs(q.x),max(abs(q.x*.5+q.y*.866),abs(q.x*.5-q.y*.866)));",
    "float g=vM.z>.75?.5:.54,fw=fwidth(d);float ic=1.-smoothstep(g-fw,g+fw*.3,d),ag=smoothstep(g-.16,g-.02,d)*ic;float al2=dot(normalize(vL.xy+.0001),vec2(.35,-.94));",
    "al=mix(al,vec3(.012)+vec3(.2)*ag*smoothstep(0.,.9,al2),ic);met*=1.-ic;f0=mix(f0,.02,ic);isik*=1.-.55*ic;",
    "kenarO=1.+.5*smoothstep(g+.13,g+.03,d)*(1.-ic);}}",
    "else if(m==6){al=vec3(.5,.505,.51);met=1.;f0=.58;puruz=.32+.1*tane;f0*=1.-.3*smoothstep(.2,.9,d1.g);}",
    "else {al=vec3(.012)+.004*d1.r;puruz=.7;}",
    "float nv=max(0.,dot(n,V));float F=f0+(max(1.-puruz,f0)-f0)*pow(1.-nv,5.);vec3 r=reflect(-V,n);float o=ort(r,puruz)*mix(.25,1.,gor)*kenarO;",
    "vec3 renk=al*(1.-met)*isik+mix(vec3(F),al/.55*F,met)*o;",
    "renk=renk/(1.+renk*.12);vec3 s=pow(renk,vec3(1./2.2));s+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.;c=vec4(s,1.);}"].join("");
  // duvara ve arkadaki baskıya düşen gölge. uP: duvar uzaklığı, sapın yeri, sap görünüyor mu
  var DVS = ortak + "out vec2 vX;out vec2 vE;uniform vec3 uV;uniform vec3 uP;uniform vec2 uK;void main(){vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*4.-1.;gl_Position=vec4(p,.9999,1.);vE=(p+1.)*uV.xy*.5;vX=(p*uV.xy*.5-uK)*(uV.z+uP.x)/uV.z;}";
  var DFS = ortak + "in vec2 vX;in vec2 vE;out vec4 c;uniform vec4 uC;uniform mat3 uR;uniform vec3 uP;" +
    "float e(float x){return .5+.5*sign(x)*sqrt(1.-exp(-1.2732*x*x));}" +
    "float kutu(vec2 p,vec2 h,float s){s*=1.414;return (e((p.x+h.x)/s)-e((p.x-h.x)/s))*(e((p.y+h.y)/s)-e((p.y-h.y)/s));}" +
    "void main(){vec2 p=(vX-uC.xy)/uC.w;vec2 ex=normalize(uR[0].xy),ey=normalize(uR[1].xy);float w=length(uR[0].xy);" +
    "vec2 a=p-vec2(.30,-1.05),q=vec2(dot(a,ex),dot(a,ey));vec2 a2=p-vec2(-.02,-.42),q2=vec2(dot(a2,ex),dot(a2,ey));" +
    "vec2 hh=vec2(" + (PW / 2 - 0.15).toFixed(2) + "," + (PH / 2 - 0.15).toFixed(2) + ");" +
    "float g=.40*kutu(q,vec2(hh.x*w,hh.y),1.0)+.24*kutu(q2,vec2(hh.x*w+.15,hh.y+.1),.46)+.22*kutu(q2-vec2(0.,.1),vec2(hh.x*w+.12,hh.y+.12),.17);" +
    "g+=uP.z*.34*kutu(q-vec2(uP.y*w,-35.),vec2(.36,31.),.40)*(1.-step(-hh.y,q.y)*.9);g*=smoothstep(0.," + (AY.sonme || 1.6).toFixed(3) + ",min(vE.x,vE.y)/uC.w);g+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/160.*step(.004,g);c=vec4(vec3(.05,.052,.055)*g,g);}";

  var onde = null;
  function basla(tuval) {
    var gl = tuval.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "low-power" });
    if (!gl) return { gl: null };
    return { gl: gl, p: [[VS, FS], [GVS, GFS], [DVS, DFS]].map(function (k) {
      var p = gl.createProgram();
      p.kaynaklar = k.map(function (s, i) { var o = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); return o; });
      gl.linkProgram(p); return p;
    }) };
  }
  // Ağır işleri parçalara böler, derleme bitince sonuç verir. Çağrılmazsa Pano hepsini kendi yapar.
  Pano.hazirla = function (tuval) {
    var ara = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    onde = basla(tuval); if (!onde.gl) return Promise.resolve();
    var x = onde.gl.getExtension("KHR_parallel_shader_compile");
    return ara(20).then(function () { onde.atlas = PanoHarf.atlas(); return ara(20); }).then(function () { onde.doku = doku(); return ara(20); }).then(function bekle() {
      if (x && !onde.p.every(function (p) { return onde.gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR); })) return ara(40).then(bekle);
    });
  };
  function Pano(tuval, sapX) {
    sapX = sapX || 0;
    if (!onde) onde = basla(tuval);
    var gl = onde.gl; if (!gl) return null;
    function prog(p) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || p.kaynaklar.map(function (o) { return gl.getShaderInfoLog(o); }).join());
      return p;
    }
    var u = function (p, a) { return gl.getUniformLocation(p, a); };
    var pA = prog(onde.p[0]), pG = prog(onde.p[1]), pD = prog(onde.p[2]);
    var o = kur(sapX), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o.v), gl.STATIC_DRAW);
    [3, 3, 3, 4].reduce(function (k, n, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 52, k * 4); return k + n; }, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(o.i), gl.STATIC_DRAW);
    var adet = o.i.length, bos = gl.createVertexArray();

    function resim(c, birimNo, tekrar) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + birimNo); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      var w = tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      var a = gl.getExtension("EXT_texture_filter_anisotropic"); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, tekrar ? 2 : 8);
    }
    resim(onde.atlas || PanoHarf.atlas(), 0, false); resim(onde.doku || doku(), 1, true); onde.atlas = onde.doku = null;
    var gt = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gt);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT16, KARE * SX, KARE * SY);
    [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
    var gf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, gf);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, gt, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    /* ---------- duruş ---------- */
    var W = 1, H = 1, X = 0, dpr = 1, durus = { x: 0, y: 0, s: 40, a: 0.2, b: 0, c: 0 }, gec = null;
    var ofs = new Float32Array(80 * 4), kirli = true, golge = true, kare = 0;
    var yay = { a: 0, b: 0, va: 0, vb: 0, ha: 0, hb: 0 };           // imlece ve çarpmalara verilen küçük tepki
    function donme(a, b, c) {                                       // sütun düzeni: Rz(c) * Rx(b) * Ry(a)
      var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
      var X = [ca, sb * sa, -cb * sa], Y = [0, cb, sb], Z = [sa, -sb * ca, cb * ca];
      return [X, Y, Z].map(function (v) { return [cc * v[0] - sc * v[1], sc * v[0] + cc * v[1], v[2]]; });
    }
    var isiklar = [], izd = [];
    (function () {
      var g = Math.PI / 180, l = [[-62, 22, .5], [-22, 20, .55], [22, 22, .5], [62, 24, .4], [-78, 48, .8], [-32, 46, 1.5], [14, 50, .95], [56, 48, .6], [-48, 34, 1.1], [-64, 74, .8], [6, 72, .9], [74, 72, .6]], top = 0;
      l.forEach(function (k) { var a = k[0] * g, e = k[1] * g; var d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; isiklar.push(d.concat(k[2])); top += k[2] * d[2]; });
      isiklar.forEach(function (d) { d[3] *= 0.86 / top; });
      var R = donme(-0.27, 0.05, 0.015);                            // gölgeler sabit bir duruşa göre
      isiklar.forEach(function (d) {
        var b = [nokta(R[0], d), nokta(R[1], d), nokta(R[2], d)], y = birim(capraz(b, [1, 0, 0])), s = capraz(y, b),   // ray kenarları gölge haritasının eksenine paralel dursun
              E = AY.E || 8.5, Z = AY.E ? 24 : 10;
        izd.push(new Float32Array([s[0] / E, y[0] / E, -b[0] / Z, 0, s[1] / E, y[1] / E, -b[1] / Z, 0, s[2] / E, y[2] / E, -b[2] / Z, 0, 0, 0, 0, 1]));
      });
    })();
    var sS = u(pG, "uS"), sO = u(pG, "uO"), a_ = {}; ["uO", "uR", "uC", "uV", "uK", "uH", "uD", "uG", "uS", "uI", "uSH"].forEach(function (k) { a_[k] = u(pA, k); });
    var d_ = {}; ["uV", "uP", "uC", "uR", "uK"].forEach(function (k) { d_[k] = u(pD, k); });
    gl.useProgram(pA); gl.uniform1i(a_.uH, 0); gl.uniform1i(a_.uD, 1); gl.uniform1i(a_.uG, 2);
    var tum = new Float32Array(L * 16); izd.forEach(function (m, i) { tum.set(m, i * 16); }); gl.uniformMatrix4fv(a_.uS, false, tum);
    gl.uniform4fv(a_.uI, new Float32Array([].concat.apply([], isiklar))); gl.uniform4f(a_.uSH, PanoHarf.sutun, PanoHarf.satir, 0, 0);
    var UZAK = 1.5, atla = false, sapli = true;

    function matris() { return donme(durus.a + yay.a, durus.b + yay.b, durus.c); }
    function cizim() {
      kare++;
      gl.bindVertexArray(vao); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      if (golge) {
        gl.useProgram(pG); gl.uniform4fv(sO, ofs); gl.bindFramebuffer(gl.FRAMEBUFFER, gf);
        gl.viewport(0, 0, KARE * SX, KARE * SY); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
        for (var i = 0; i < L; i++) { gl.viewport((i % SX) * KARE, Math.floor(i / SX) * KARE, KARE, KARE); gl.uniformMatrix4fv(sS, false, izd[i]); gl.enable(gl.SCISSOR_TEST); gl.scissor((i % SX) * KARE, Math.floor(i / SX) * KARE, KARE, KARE); gl.drawElements(gl.TRIANGLES, o.golgeli, gl.UNSIGNED_INT, 0); }
        gl.disable(gl.SCISSOR_TEST); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); golge = false;
      }
      var R = matris(), r9 = new Float32Array([].concat.apply([], R)), D = kamera(), s = durus.s;
      var pp = dpr * pay; gl.viewport(Math.round(-X * pp), 0, Math.round(W * pp), tuval.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pA); gl.uniform4fv(a_.uO, ofs); gl.uniformMatrix3fv(a_.uR, false, r9); gl.uniform4f(a_.uC, 0, 0, 0, s); gl.uniform2f(a_.uK, durus.x - W / 2, H / 2 - durus.y); gl.uniform3f(a_.uV, W, H, D);
      gl.drawElements(gl.TRIANGLES, sapli ? adet : o.golgeli, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(bos); gl.useProgram(pD); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
      gl.uniform3f(d_.uV, W, H, D); gl.uniform3f(d_.uP, UZAK * s, sapX, sapli ? 1 : 0); gl.uniform4f(d_.uC, 0, 0, 0, s); gl.uniform2f(d_.uK, durus.x - W / 2, H / 2 - durus.y); gl.uniformMatrix3fv(d_.uR, false, r9);
      if (!atla) { gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.max(0, (durus.x - X - 8.6 * s) * dpr * pay), 0, Math.max(0, 17.6 * s * dpr * pay), tuval.height); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); } gl.depthMask(true);
    }
    function kamera() { return durus.s * (AY.uzaklik || 44); }   // boyla orantılı: küçülen pano büyüğün birebir aynısı

    /* ---------- plakalar ----------
       Plakalar ray üstünde birbirini iter. Çıkarken en soldakine bastırılır, dizi sağ uçtan
       tek tek düşer. Girerken dokunan öbekler halinde gelir, sonuncusu hepsini dayanağa iter. */
    var satirlar = SATIR.map(function (s) { return { s: s, dizi: [], cikan: [], bos: 0 }; });
    var UC = 6.19, tohum = 5;
    function rnd(a, b) { tohum = (tohum * 1664525 + 1013904223) >>> 0; return a + (b - a) * tohum / 4294967296; }
    function bosPlaka(k) {
      var s = k.s, dolu = {}; k.dizi.concat(k.cikan).forEach(function (p) { dolu[p.no] = 1; });
      for (var i = 0; i < s.n; i++) if (!dolu[s.ilk + i]) return s.ilk + i;
      return k.cikan.shift().no;
    }
    function hedefX(s, i) { return X0 + s.w * (i + 0.5); }
    var yazi = ["", "", "", ""];
    function oynuyor() { return satirlar.some(function (k) { return k.cikan.length || k.dizi.some(function (p) { return p.hal === "gir"; }); }); }
    var TEMPO = 1.7, HIZLI = false, saat = 0;                 // saat: takılan karede ileri sıçramayan animasyon zamanı
    function yaz(sira, kelime, gecikme) {
      var t0 = saat + (gecikme || 0);
      var k = satirlar[sira], s = k.s, n = 0, D = kenarX(), i;
      while (n < k.dizi.length && n < kelime.length && k.dizi[n].h === kelime[n]) n++;
      var gidecek = k.dizi.splice(n), son = Math.max(t0, k.bos);
      if (HIZLI) { gidecek = []; k.cikan = []; k.bos = 0; k.dizi.forEach(function (p) { p.hal = "dur"; p.x = p.x1; p.y = p.rot = 0; }); }
      // yerinde kalacak ama henüz oturmamış plakalar kısa yoldan yerine gider
      k.dizi.forEach(function (p) { if (p.hal === "gir") { p.b = t0; p.x0 = p.x; p.son = p.x1; p.us = 1.4; p.sure = 120 + 14 * (p.x - p.x1); } });
      gidecek = gidecek.filter(function (p) { return p.x < UC + s.w / 2; });
      var m = gidecek.length, bol = m > 3 ? Math.round(m * rnd(0.38, 0.62)) : 0, gec1 = rnd(0, 30), gec2 = gec1 + (bol ? rnd(40, 110) : 0);
      gidecek.forEach(function (p, j) {
        var sag = bol && j >= m - bol;
        p.hal = "cik"; p.x0 = p.x; p.it = j ? gidecek[j - 1] : null; p.el = j === 0 || (sag && j === m - bol);
        p.b = t0 + (sag ? gec1 : gec2); p.iv = (sag ? rnd(150, 190) : rnd(125, 155)); p.hiz = (sag ? rnd(27, 32) : rnd(25, 29)); p.v = 0; p.ts = t0;
        k.cikan.push(p);
      });
      if (m) {                                // en soldaki plakanın ray ucunu geçtiği an
        var el = gidecek[0], yol = UC + s.w / 2 - el.x0, th = el.hiz / el.iv, yh = el.hiz * th / 2;
        son = Math.max(son, el.b + 1000 * (yol < yh ? Math.sqrt(2 * yol / el.iv) : th + (yol - yh) / el.hiz)); k.bos = son; son -= 40;
      }
      var kalan = kelime.length - n, obek = [], top = 0;
      for (i = kalan; i > 0;) { var a = Math.min(i, Math.floor(rnd(2, 4.99))); if (i - a === 1) a = i < 5 ? i : a - 1; obek.push(a); i -= a; }
      i = n;
      obek.forEach(function (adet, g) {
        var sonuncu = g === obek.length - 1, bosluk = sonuncu ? 0 : rnd(0.25, 0.8), ek = 0, hizi = rnd(12.5, 16);
        son += g ? rnd(70, 150) : 0;
        for (var j = 0; j < adet; j++, i++) {
          var p = { no: bosPlaka(k), h: kelime[i], hal: "gir", x1: hedefX(s, i), rot: 0, y: 0, eg: rnd(-0.0085, 0.0085), ara: rnd(-0.013, 0.013), i: i };
          if (j) ek += rnd(0, 0.16);
          p.son = p.x1 + bosluk + (sonuncu && j === adet - 1 ? 0 : ek); p.x0 = D + s.w * (i - n + 1) + top + ek;
          p.b = son; p.us = sonuncu ? 1.22 : 1.9; p.sure = 90 + hizi * (p.x0 - p.son) + (sonuncu && j === adet - 1 ? 45 : 0); p.x = p.x0; p.ilk = i === n; p.sonuncu = sonuncu;
          if (HIZLI) { p.hal = "dur"; p.x = p.x1; }
          k.dizi.push(p);
        }
        top += ek;
      });
      golge = true; iste();
    }
    function kenarX() {                       // ekranın sağ kenarı pano ekseninde nereye denk geliyor
      var d = gec ? gec.v1 : durus;
      return Math.min(18, Math.max(PW / 2 + 1, (W - d.x) / (d.s * 0.94) + 0.4));
    }
    function ilerlet(t) {
      var suruyor = false;
      satirlar.forEach(function (k) {
        var s = k.s, i;
        k.cikan = k.cikan.filter(function (p) {
          suruyor = true;
          if (p.hal === "cik") {
            golge = true;
            var u = Math.max(0, t - p.b) / 1000, th = p.hiz / p.iv, x = p.x;
            if (p.el) x = p.x0 + (u < th ? p.iv * u * u / 2 : p.hiz * th / 2 + p.hiz * (u - th));
            if (p.it && p.it.hal === "cik") x = Math.max(x, p.it.x + s.w);
            else if (!p.el) x = p.x + p.hiz * Math.min(0.05, (t - p.ts) / 1000);
            p.ts = t;
            x = Math.max(x, p.x); p.v = p.it && p.it.v > 0 ? p.it.v : Math.min(p.hiz, p.iv * u); p.x = x;
            var o = (x - UC) / (s.w / 2);     // ağırlık merkezi ucu geçince devrilmeye başlar
            p.rot = o > 0 ? -0.07 * o * o : 0;
            if (o > 1) { p.hal = "dus"; p.bd = t; p.xd = x; p.rd = p.rot; p.vx = p.v * rnd(0.06, 0.42); p.vr = rnd(1.6, 4.2); p.g = rnd(62, 74); }
            return true;
          }
          var z = (t - p.bd) / 1000;
          p.x = p.xd + p.vx * z; p.y = -p.g * z * z / 2 - 1.2 * z; p.rot = p.rd - p.vr * z;
          return p.y > -((H - durus.y) / durus.s + s.y + s.h);
        });
        for (i = k.dizi.length - 1; i >= 0; i--) {
          var p = k.dizi[i], sag = k.dizi[i + 1]; if (p.hal !== "gir") continue; suruyor = golge = true;
          var u = (t - p.b) / p.sure, x = u <= 0 ? p.x0 : u >= 1 ? p.son : p.x0 + (p.son - p.x0) * (1 - Math.pow(1 - u, p.us));
          if (sag && sag.hal === "gir") x = Math.min(x, sag.x - s.w);
          p.x = Math.max(p.x1, Math.min(p.x, x));
          if (!p.vur && p.x < p.x1 + 0.004) { p.vur = t; if (p.ilk) { yay.va -= 0.05 * s.w; yay.vb += 0.012; } else if (p.sonuncu) yay.va -= 0.012 * s.w; }
          if (p.vur && t - p.vur > 110 && (!sag || sag.hal === "dur")) { p.x = p.x1; p.hal = "dur"; }
        }
      });
      ofs.fill(0); for (var q = 1; q < 80; q++) ofs[q * 4 + 3] = -1;
      satirlar.forEach(function (k) {
        var boy = k.s.h * ORAN / 10;
        k.dizi.concat(k.cikan).forEach(function (p) {
          var a = p.no * 4, v = p.hal === "gir" && p.vur && p.sonuncu ? Math.min(1, (t - p.vur) / 110) : 0;
          ofs[a] = p.x + p.ara + (v ? 0.014 * (p.i % 4 + 1) * Math.sin(v * Math.PI) * (1 - v) : 0);   // sert dayanak: tek, kısa geri tepme
          ofs[a + 1] = p.y; ofs[a + 2] = p.rot + p.eg; ofs[a + 3] = PanoHarf.no(p.h) + boy;
        });
      });
      return suruyor;
    }

    /* ---------- döngü: yalnızca iş varken çalışır ---------- */
    var raf = 0, son = 0, bas = 0;
    function iste() { kirli = true; if (!raf) { son = 0; raf = requestAnimationFrame(adim); } }
    function adim(t) {
      raf = 0; var ilkKare = !son, dt = son ? Math.min(0.07, (t - son) / 1000) : 0.016; son = t;
      saat += dt * 1000 * TEMPO;
      if (oynuyor()) { if (!bas) bas = t; else if (t - bas > 1600) api.goster(yazi.slice(), false); } else bas = 0;   // çok yavaş makinede hareket yarıda kalmaz, son hale geçer
      var devam = ilerlet(saat); if (devam && !ilkKare) tart(dt); if (devam && dpr > 1.25 && pay === 1) olcekle(1.25 / dpr);
      if (gec) {
        var u = Math.min(1, (saat - gec.b) / gec.sure), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        for (var k in gec.v1) durus[k] = gec.v0[k] + (gec.v1[k] - gec.v0[k]) * e;
        if (u >= 1) gec = null; else devam = true;
      }
      for (var i = 0; i < 2; i++) {
        var h = dt / 2;
        yay.va += ((yay.ha - yay.a) * 70 - yay.va * 13) * h; yay.a += yay.va * h;
        yay.vb += ((yay.hb - yay.b) * 70 - yay.vb * 13) * h; yay.b += yay.vb * h;
      }
      if (Math.abs(yay.va) + Math.abs(yay.vb) > 0.0006 || Math.abs(yay.ha - yay.a) + Math.abs(yay.hb - yay.b) > 0.0003) devam = true;
      if (!devam) { olcekle(1); sayac = toplam = 0; } cizim(); if (devam) raf = requestAnimationFrame(adim); else son = 0;
    }

    // yavaş makinede yalnızca hareket sırasında çözünürlük düşer, durunca tam çizilir
    var pay = 1, sayac = 0, toplam = 0;
    function olcekle(k) { if (k === pay) return; pay = k; tuval.width = Math.round((W - X) * dpr * k); tuval.height = Math.round(H * dpr * k); }
    function tart(dt) { toplam += dt; if (++sayac < 6) return; if (toplam / sayac > 0.021 && pay * dpr > 0.6) olcekle(pay * 0.78); sayac = toplam = 0; }

    var api = {
      boyut: function (w, h, oran, sol) { X = Math.max(0, Math.round(sol || 0)); tuval.style.left = X + "px"; tuval.style.width = w - X + "px"; W = w; H = h; dpr = oran; pay = 1; tuval.width = Math.round((w - X) * oran); tuval.height = Math.round(h * oran); iste(); },
      yerlestir: function (d, sure) {
        if (!sure) { gec = null; for (var k in d) durus[k] = d[k]; } else { gec = { v0: Object.assign({}, durus), v1: d, b: saat, sure: sure }; }
        iste();
      },
      // Dört satırın son halini alır. Plakalar hâlâ yürüyorsa ya da canli değilse beklemeden son hale geçer, sıra tutmaz.
      goster: function (r, canli) {
        if (oynuyor()) canli = false;
        HIZLI = !canli; var g = 0;
        r.forEach(function (h, i) { if (HIZLI || h !== yazi[i]) { yazi[i] = h; yaz(i, h, g); g += 60; } });
        if (HIZLI) yay = { a: 0, b: 0, va: 0, vb: 0, ha: 0, hb: 0 };
        iste();
      },
      oynuyor: oynuyor,
      okunan: function () { return satirlar.map(function (k) { return k.dizi.map(function (p) { return p.h; }).join("") + (k.cikan.length ? "+" + k.cikan.length : ""); }); },
      ciz: cizim,
      sapGoster: function (v) { sapli = v; iste(); },
      kareSayisi: function () { return kare; },
      olcu: { w: PW, h: PH, satir: SATIR },
      olc: function (g, d) { atla = d; var t = performance.now(), px = new Uint8Array(4); for (var i = 0; i < 20; i++) { golge = g !== false; cizim(); } atla = false; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t) / 20; }
    };
    tuval.addEventListener("webglcontextlost", function (e) { e.preventDefault(); if (api.kayip) api.kayip(); });
    return api;
  }
  window.PitPanosu = Pano;
})();
