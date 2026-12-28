(function () {
  "use strict";
  var kok = document.documentElement, $ = function (i) { return document.getElementById(i); };
  var kasa = $("kasa"), sahne = $("sahne"), dArka = $("d-arka"), dunya = $("d-pano"), dOn = $("d-on"), kunye = $("kunye"),
    acik = $("acik"), acikIc = $("acik-ic"), kalkan = $("kalkan"), metin = $("metin"), altyazi = $("altyazi");
  var N = PROJELER.length, ADIM = 100, RAD = Math.PI / 180;
  var azalt = matchMedia("(prefers-reduced-motion: reduce)");
  var cur = 0, acikNo = -1, mesgul = false, G = {};

  /* Kamera sabit. Kasaya hafif sağdan ve yukarıdan bakıyor, panolar kasanın içinde öne geliyor. */
  var oranDar = 1.27, BAKIS = 4.5, DONUS = -4, KX = .15, KY = .27, EGIM = 9;

  /* Pano elle öne çekilir, dikliği geçince kendi ağırlığıyla düşer, ön duvara vurup bir kez seker. */
  var DUSUS = "linear(0,.03 8%,.085 18%,.17 28%,.29 38%,.46 47%,.7 55%,1 63%,.965 69%,.953 73%,.968 78%,1 85%,.994 91%,1)", VURUS = .63, SURE = 880;
  var KALKIS = "cubic-bezier(.45,.02,.25,1)";
  if (!(window.CSS && CSS.supports("transition-timing-function", "linear(0, 1)"))) DUSUS = "cubic-bezier(.6,.05,.9,.65)";

  /* Panolar kasada ikili üçlü yaslanıyor. Değerler sabit, her açılışta aynı. */
  var EGRI = [0, 1.6, 2.8, -1.6, .4, 2.6, 3.6, 4.4, -1.8, .2, 1.4, -2, -.4, 1.8, 2.8, -1];
  var DONUK = [0, -.75, .5, 1.1, -.35, .9, -1.05, .3, .55, -.9, .8, -.5, 1, -.7, .4, .6];
  var KAYMA = [0, -14, 17, 5, -20, 22, -9, 12, -18, 7, 19, -12, 15, -6, 10, 4];
  var YON = [0, .5, -.3, .9, .5, -.8, -.3, -.6, .7, .2, .6, -.8, -.4, .7, .3, -.5];
  var BOSLUK = [0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0];

  var panolar = PROJELER.map(function (p, i) {
    var el = document.createElement("div");
    el.className = "pano p-" + p.id; el.dataset.no = i;
    el.innerHTML = '<div class="arka"></div><div class="arka-g"></div><div class="on"><div class="serit" style="background-color:' + p.serit[0] + ";color:" + p.serit[1] + '"><b>' + p.ad + '</b></div><div class="yuz">' + PANO[p.id] +
      '</div><div class="golge"></div></div><div class="kenar"><b>' + p.ad + '</b></div><div class="yan"></div>';
    dunya.appendChild(el); return el;
  });
  var yerG = document.createElement("div"); yerG.className = "yer-golge";

  function izdus(x, y, z) {
    var a = DONUS * RAD, b = BAKIS * RAD, x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a),
      y2 = y * Math.cos(b) + z1 * Math.sin(b), z2 = -y * Math.sin(b) + z1 * Math.cos(b), s = G.P / (G.P - z2);
    return { x: (G.X + x1 - G.ox) * s + G.ox, y: (G.Y + y2 - G.oy) * s + G.oy };
  }

  function kur(H) {
    var dar = G.dar, u = H / 470; DONUS = dar ? -2.5 : -4; KX = dar ? .03 : .15; KY = dar ? .33 : .27;
    G.H = H; G.u = u; G.S = Math.round((dar ? 27 : 27) * (dar ? 1 : u)); G.W = Math.round(dar ? (H - G.S) / oranDar : (H - G.S) * 1.6);
    G.T = Math.round(15 * (dar ? .85 : u)); G.P = Math.round(7 * H); G.X = 0; G.Y = 0; G.ox = KX * G.P; G.oy = -H / 2 - KY * G.P;
    G.b = Math.round((dar ? 11 : 15) * u); G.hF = .21 * H; G.hB = .46 * H; G.uc = .976 * H + 8 * u; G.zF = G.uc + 40 * u;
    G.xL = -G.W / 2 - (dar ? 9 : 40 * u); G.xR = -G.xL;
    var d = dizi(0), sn = dar ? 7 : N - 1, son = d[sn]; G.zB = son.z - G.hB * Math.tan(12 * RAD) - 14 * u;
    G.ust = izdus(0, 0, 0).y; d.slice(0, sn + 1).forEach(function (o, i) { G.ust = Math.min(G.ust, tepe(i, o)); }); G.ust -= 10 * u;
    G.alt = Math.max(izdus(G.xL - G.b, G.b, G.zF + G.b).y, izdus(G.xR + G.b, G.b, G.zF + G.b).y); G.sol = izdus(G.xL - G.b, 0, G.zF + G.b).x; G.sag = Math.max(izdus(G.xR + G.b, 0, G.zF + G.b).x, izdus(G.xR + G.b, -G.hB, G.zB).x);
  }

  function olc() {
    var vw = sahne.clientWidth, vh = sahne.clientHeight, dar = vw <= 700; G.vw = vw; G.vh = vh; G.dar = dar;
    oranDar = 1.27; var us = dar ? 52 : 16, al = dar ? 66 : 20, k = 0, H = 470;
    for (; k < 5; k++) { kur(H); H = Math.min(H * (vh - us - al) / (G.alt - G.ust), H * (dar ? vw - 14 : Math.min(vw * .8, vw - 215)) / (G.sag - G.sol)); }
    H = Math.round(H); kur(H);
    if (dar) for (k = 0; k < 3; k++) { oranDar = Math.max(1.1, Math.min(1.27, oranDar * (G.sag - G.sol) / (vw - 16))); kur(H); }
    var bosY = Math.max(0, vh - us - al - (G.alt - G.ust)), X = Math.round(vw / 2 - (G.sol + G.sag) / 2), Y = Math.round(us + bosY * .55 - G.ust);
    if (!dar) X = Math.round(Math.min(X - Math.min(30, vw * .02), vw - 185 - G.sag));
    G.X = X; G.Y = Y; G.ox += X; G.oy += Y;
    var s = kok.style; ["H", "W", "S", "T", "X", "Y", "P", "ox", "oy"].forEach(function (a) { s.setProperty("--" + a, Math.round(G[a]) + "px"); }); s.setProperty("--u", G.u + "px");
    panolar.forEach(function (el, i) { var p = PROJELER[i]; el.style.setProperty("--w", en(i) + "px"); el.style.setProperty("--h", boy(i) + "px"); });
    /* düğmeler panonun sağında, kasanın sağ duvarının üstünde */
    var ku = $("kumanda").style, sag = izdus(G.W / 2, -G.H * .62, 0), duvar = izdus(G.xR + G.b, -G.hB, G.zB);
    if (dar) ku.cssText = ""; else ku.cssText = "left:" + Math.round(Math.max(sag.x, duvar.x) + 44) + "px;top:" + Math.round(sag.y) + "px";
    kasa.style.height = "calc(" + (N - 1) * ADIM + "px + 100vh)"; if (CSS.supports("height", "1svh")) kasa.style.height = "calc(" + (N - 1) * ADIM + "px + 100svh)";
    kasayiKur(); yerlestir(true);
  }
  function en(i) { return Math.round(G.W * (G.dar ? Math.max(.9, PROJELER[i].en) : PROJELER[i].en)); }
  function boy(i) { return Math.round(G.H * PROJELER[i].boy); }

  /* ---- kasa ---- */
  function parca(kat, sinif, w, h, donusum, ek) {
    var d = document.createElement("div"); d.className = "tahta " + sinif;
    d.style.cssText = "width:" + w + "px;height:" + h + "px;transform:" + donusum + ";" + (ek || ""); kat.appendChild(d); return d;
  }
  function t3(x, y, z) { return "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px," + z.toFixed(1) + "px) "; }
  function kasayiKur() {
    var b = G.b, u = G.u, xL = G.xL, xR = G.xR, gen = xR - xL, zB = G.zB, zF = G.zF, z1 = zF + b, uz = z1 - zB + b, hF = G.hF, hB = G.hB;
    dArka.textContent = ""; [].slice.call(dOn.querySelectorAll(".tahta")).forEach(function (e) { e.remove(); });
    parca(dArka, "", gen + 2 * b, uz, t3(xL - b, b, zB - b) + "rotateX(90deg)",
      "background:#2c2b28;box-shadow:0 0 " + 8 * u + "px " + 3 * u + "px rgba(18,18,16,.7)," + 60 * u + "px " + -14 * u + "px " + 70 * u + "px " + 8 * u + "px rgba(18,18,16,.42)");
    parca(dArka, "ahsap", gen, zF - zB, t3(xL, 0, zB) + "rotateX(90deg)", "box-shadow:inset 0 0 0 4000px rgba(52,36,16,.5)");
    parca(dArka, "ahsap", gen, hB, t3(xL, -hB, zB), "box-shadow:inset 0 0 0 4000px rgba(52,36,16,.38)");
    parca(dArka, "kat-kenar", gen + 2 * b, b, t3(xL - b, -hB, zB - b) + "rotateX(90deg)");
    var kes = "clip-path:polygon(0 " + (hB - hF) + "px,100% 0,100% 100%,0 100%);", ac1 = Math.atan2(uz, hB - hF) / RAD, kn = Math.hypot(uz, hB - hF);
    parca(dArka, "ahsap", zF - zB, hB, t3(xL, -hB, zF) + "rotateY(90deg)", kes + "box-shadow:inset 0 0 0 4000px rgba(52,36,16,.26);background-position:0 -210px");
    parca(dArka, "kat-kenar yan-kenar", b, kn, t3(xL - b, -hB, zB - b) + "rotateX(" + ac1 + "deg)");
    /* panonun durduğu yer: dar temas çizgisi ve öne düşen gölge */
    parca(dArka, "temas", G.W + 26 * u, 150 * u, t3(-G.W / 2 - 13 * u, -.6, -G.T * .6) + "rotateX(90deg)");
    dArka.appendChild(yerG); yerG.style.cssText = "width:" + gen + "px;height:" + zF + "px;transform:" + t3(xL, -1, 0) + "rotateX(90deg)";
    parca(dOn, "ahsap", uz, hB + b, t3(xR + b, -hB, z1) + "rotateY(90deg)", kes + "box-shadow:inset 0 0 0 4000px rgba(46,32,14,.34);background-position:-80px -330px");
    parca(dOn, "kat-kenar yan-kenar", b, kn, t3(xR, -hB, zB - b) + "rotateX(" + ac1 + "deg)");
    parca(dOn, "ahsap on-duvar", gen + 2 * b, hF + b, t3(xL - b, -hF, z1), "--b:" + b + "px;--d:" + ((hF + b) / 5).toFixed(2) + "px");
    parca(dOn, "kat-kenar", gen + 2 * b, b, t3(xL - b, -hF, zF) + "rotateX(90deg)");
    dOn.appendChild(kunye); kunye.style.fontSize = G.dar ? Math.min(17, (gen * .76) / 13.2).toFixed(1) + "px" : "";
    kunye.style.transform = t3(xL - b + (G.dar ? 20 : 34 * u), -hF + (hF + b) / 2, z1 + 1) + "translateY(-50%) rotateZ(-.4deg)";
  }

  /* ---- duruşlar ---- */
  function tepe(i, o) { var f = o.rx * RAD, h = boy(i); return izdus(o.x, -h * Math.cos(f), o.z - h * Math.sin(f)).y; }
  /* Dört köşede de öndekinin arkasında kalması için gereken geri çekilme (panolar birbirinin içine girmesin). */
  function koseler(a, ai, b, bi) {
    var enAz = 1e9;
    [-1, 1].forEach(function (y) { [0, 1].forEach(function (u) {
      function zz(o, n) { return o.z - y * en(n) / 2 * Math.sin(o.ry * RAD) - u * boy(n) * Math.sin(o.rx * RAD); }
      enAz = Math.min(enAz, zz(a, ai) - zz(b, bi) - G.T - 1.5);
    }); });
    return enAz;
  }
  /* Her panonun ekranda ne kadar görüneceği belli; derinliği buna göre buluyoruz. */
  function dizi(c) {
    var d = [], k = G.dar ? 1.1 : G.u, oku = 5, z = 0, onceki = 0;
    for (var i = 0; i < N; i++) {
      if (i < c) { d.push(yatik(i)); continue; }
      if (i === c) { var o0 = { x: 0, y: 0, z: 0, rx: EGIM, ry: 0, rz: 0, v: 0 }; d.push(o0); onceki = tepe(i, o0); continue; }
      var s = i - c, gor = s > oku ? 2.8 * k : (BOSLUK[i] ? 24 : 16) * k, kk = G.dar ? .45 : G.u;
      var o = { x: KAYMA[i] * kk, y: 0, z: z - 20, rx: EGIM + EGRI[i], ry: YON[i], rz: DONUK[i] * (s > oku ? .5 : 1), v: gor };
      for (var t = 0; t < 6; t++) o.z += (onceki - gor - tepe(i, o)) / .33;
      o.z += Math.min(0, koseler(d[i - 1], i - 1, o, i)); d.push(o); z = o.z; onceki = tepe(i, o);
    }
    return d;
  }
  function yatik(i) {
    var k = G.dar ? .45 : G.u, y = 0, on = 0, a, z;
    /* üstteki pano alttakinin içine girmesin: menteşe ne kadar öne kayıyorsa o kadar yukarı kalkıyor */
    for (var j = 0; j <= i; j++) {
      a = 78.7 - j * .32; z = G.uc + j * 2.4 * G.u - boy(j) * Math.sin(a * RAD);
      if (j) y -= Math.max(.7 * G.u, (z - on) / Math.tan(a * RAD) + .5); on = z;
    }
    return { x: KAYMA[(i * 5 + 3) % N] * k * .6, y: y, z: z, rx: -a, ry: 0, rz: DONUK[(i * 3 + 2) % N] * .45, v: 0 };
  }
  function yaz(o) { return t3(o.x, o.y, o.z) + "rotateY(" + o.ry + "deg) rotateX(" + o.rx + "deg) rotateZ(" + o.rz + "deg)"; }
  function ara(a, b, t) { var o = {}; for (var k in a) o[k] = a[k] + (b[k] - a[k]) * t; return o; }


  function kamera(gecis, in_) { [dArka, dunya, dOn].forEach(function (d) { d.style.transition = gecis; d.style.transform = "translate3d(0," + (in_ || 0) + "px,0) " + "rotateX(" + -BAKIS + "deg) rotateY(" + DONUS + "deg)"; }); }

  var durum = [];
  function yerlestir(aninda, eski) {
    var hizli = aninda || azalt.matches, fark = Math.abs(cur - (eski == null ? cur : eski)), aralik = fark > 1 ? Math.min(90, 560 / fark) : 0;
    durum = dizi(cur);
    panolar.forEach(function (el, i) {
      var s = el.style, dusuyor = eski != null && eski <= i && i < cur, kalkiyor = eski != null && cur <= i && i < eski;
      var gecik = dusuyor ? (i - eski) * aralik : kalkiyor ? (eski - 1 - i) * aralik : 0;
      s.transition = hizli ? "none" : dusuyor ? "transform " + SURE + "ms " + DUSUS + " " + gecik + "ms" : kalkiyor ? "transform 700ms " + KALKIS + " " + gecik + "ms" : "transform 560ms cubic-bezier(.35,0,.2,1) " + (cur > (eski || 0) ? 170 + (fark - 1) * aralik : 40) + "ms";
      s.transform = yaz(durum[i]);
      if (i > cur) s.setProperty("--v", (durum[i].v + 3).toFixed(1) + "px");
      el.classList.toggle("aninda", !!hizli); el.classList.toggle("onde", i === cur); el.classList.toggle("dustu", i < cur); el.classList.toggle("ustte", i === cur - 1);
      s.visibility = G.dar && i > cur + 7 ? "hidden" : "";
      if (dusuyor && !hizli) dusmeGolgesi(i, gecik);
    });
    if (eski != null && cur > eski && !hizli) [dArka, dunya, dOn].forEach(function (d) {
      d.animate([{ translate: "0 0" }, { translate: "0 " + 3 * G.u + "px" }, { translate: "0 " + -1 * G.u + "px" }, { translate: "0 0" }], { duration: 170, delay: (fark - 1) * aralik + SURE * VURUS - 8 });
    });
    $("onceki").disabled = cur === 0; $("sonraki").disabled = cur === N - 1; $("sayac").textContent = (cur + 1) + " / " + N;
    $("durum").textContent = PROJELER[cur].ad + ", " + N + " projeden " + (cur + 1) + ".";
  }
  /* Düşen panonun gölgesi önce altındaki yığına, yığın yoksa kasanın tabanına iner. */
  function dusmeGolgesi(i, gecik) {
    var h = i ? panolar[i - 1].querySelector(".arka-g") : yerG;
    h.animate([{ opacity: 0 }, { opacity: .08, offset: .22 }, { opacity: .55, offset: .6 }, { opacity: 0 }], { duration: SURE, delay: gecik });
  }

  function git(i) { i = Math.max(0, Math.min(N - 1, i)); scrollTo({ top: kasa.offsetTop + i * ADIM, behavior: "instant" }); sec(i); }
  function sec(i) { if (i === cur) return; var e = cur; cur = i; yerlestir(false, e); }

  addEventListener("scroll", function () {
    if (acikNo >= 0 || mesgul || tut) return;
    sec(Math.max(0, Math.min(N - 1, Math.round((scrollY - kasa.offsetTop) / ADIM))));
  }, { passive: true });

  /* ---- fareyle tutup devirme ---- */
  var tut = null, surukledi = false;
  sahne.addEventListener("pointerdown", function (e) {
    surukledi = false; if (e.pointerType !== "mouse" || e.button || acikNo >= 0) return;
    tut = { y: e.clientY, i: -1 };
  });
  addEventListener("pointermove", function (e) {
    if (!tut) return; var dy = e.clientY - tut.y;
    if (tut.i < 0) {
      if (Math.abs(dy) < 6) return;
      tut.i = dy > 0 ? cur : cur - 1; tut.yon = dy > 0 ? 1 : -1; surukledi = true;
      if (tut.i < 0 || (dy > 0 && cur === N - 1)) { tut = null; return; }
      panolar[tut.i].style.transition = "none";
      tut.dik = { x: 0, y: 0, z: 0, rx: EGIM, ry: 0, rz: 0, v: 0 }; tut.yat = yatik(tut.i);
    }
    tut.o = Math.max(0, Math.min(1, dy * tut.yon / (G.H * .8)));
    panolar[tut.i].style.transform = yaz(ara(tut.dik, tut.yat, tut.yon > 0 ? tut.o : 1 - tut.o));
  });
  function birak() {
    if (!tut) return; var t = tut; tut = null; if (t.i < 0) return;
    if (t.o > .3) git(cur + t.yon); else { panolar[t.i].style.transition = "transform 420ms " + KALKIS; panolar[t.i].style.transform = yaz(durum[t.i]); }
  }
  addEventListener("pointerup", birak); addEventListener("pointercancel", birak);

  sahne.addEventListener("click", function (e) {
    if (surukledi) { surukledi = false; return; }
    var p = e.target.closest(".pano"); if (!p) return; var i = +p.dataset.no;
    if (i === cur) ac(i); else git(i);
  });

  function kasaGorunur() { return scrollY < kasa.offsetTop + (N - 1) * ADIM + innerHeight * .4; }
  addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (acikNo >= 0) { if (e.key === "Escape") kapat(); else if (e.key === "Tab") cevir(e); return; }
    if (!kasaGorunur()) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown") { if (cur < N - 1) { e.preventDefault(); git(cur + 1); } }
    else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { if (cur > 0) { e.preventDefault(); git(cur - 1); } }
    else if ((k === "Enter" || k === " ") && document.activeElement === sahne) { e.preventDefault(); ac(cur); }
  });
  $("onceki").onclick = function () { git(cur - 1); }; $("sonraki").onclick = function () { git(cur + 1); }; $("ac").onclick = function () { ac(cur); };

  /* ---- panoyu kasadan çıkarma ---- */
  var donus = null, A = null;
  function hedef(i) {
    var oran = boy(i) / en(i), w, h, x, y;
    if (G.dar) { w = Math.round(en(i) / G.W * (G.vw - 36)); h = Math.round(w * oran); return { w: w, h: h, x: Math.round((G.vw - w) / 2), y: 18, tx: 18, tw: G.vw - 36 }; }
    if (G.vw < 1000) { w = Math.round(Math.min(G.vw - 96, 760) * en(i) / G.W); h = Math.round(w * oran); return { w: w, h: h, x: 48, y: 56, tx: 48, tw: Math.min(620, G.vw - 96), alt: true }; }
    var enB = Math.min(G.vw * .6, (G.vh - 150) / (G.H / G.W), 1240), sut = Math.min(460, G.vw - enB - 160);
    w = Math.round(enB * en(i) / G.W); h = Math.round(w * oran);
    x = Math.round(Math.max(48, (G.vw - w - 56 - sut) / 2)); y = Math.round(Math.max(40, (G.vh - h - 52) / 2));
    return { w: w, h: h, x: x, y: y, tx: x + w + 56, tw: sut };
  }
  function yazi(p) {
    var bag = p.site || p.kod, h = '<h2 id="acik-baslik">' + p.ad.replace("E-Ticaret", "<span class=tek>E-Ticaret</span>") + "</h2>" + p.yazi.map(function (y) { return "<p>" + y.replace(/\be-(ticaret|posta)\S*/g, "<span class=tek>$&</span>") + "</p>"; }).join("");
    h += bag ? '<p class="bag"><a href="' + bag + '" target="_blank" rel="noopener">' + bag.replace(/^https:\/\/(www\.)?/, "").replace(/\//g, "/<wbr>") + "</a></p>"
             : '<p>Kodu kapalı. Merak ettiğini <a href="mailto:ahmetbugrahancinarr@gmail.com">e-postayla</a> sorabilirsin.</p>';
    return h + '<button type="button" id="kapat">Kasaya geri koy</button>';
  }
  function poz(x, y, z, o, s) { return t3(x, y, z) + "rotateX(" + -BAKIS * o + "deg) rotateY(" + DONUS * o + "deg) rotateX(" + EGIM * o + "deg) scale(" + s + ")"; }
  function ac(i) {
    if (acikNo >= 0 || mesgul) return;
    donus = document.activeElement; if (cur !== i) git(i);
    acikNo = i; mesgul = true; var p = PROJELER[i], t = hedef(i), hiz = !azalt.matches; A = t; t.s = en(i) / t.w;
    kalkan.className = "kalkan p-" + p.id; kalkan.innerHTML = '<div class="yere"></div>';
    kalkan.style.cssText = "--w:" + t.w + "px;--h:" + t.h + "px;--S:" + Math.round(G.S / t.s) + "px;left:" + -t.w / 2 + "px;top:" + -t.h + "px";
    var yuz = panolar[i].querySelector(".on").cloneNode(true); yuz.querySelector(".golge").remove(); kalkan.appendChild(yuz);
    metin.innerHTML = yazi(p); altyazi.textContent = p.not + (p.uzun && !G.dar ? " Üstünde aşağı kaydırınca tamamı görünüyor." : "");
    metin.classList.remove("gor"); altyazi.classList.remove("gor");
    altyazi.style.cssText = "left:" + (G.dar ? 18 : t.x) + "px;top:" + (t.y + t.h + (G.dar ? 14 : 18)) + "px;width:" + (G.dar ? t.tw : t.w) + "px";
    acik.hidden = false; acik.scrollTop = 0;
    metin.style.cssText = "left:" + t.tx + "px;width:" + t.tw + "px;top:" + (G.dar || t.alt ? t.y + t.h + (G.dar ? 14 : 24) + altyazi.offsetHeight + 22 : t.y - 6) + "px";
    kok.classList.add("kilit"); $("kapat").onclick = kapat;
    var bas = poz(G.X, G.Y, 0, 1, t.s), son = poz(t.x + t.w / 2, t.y + t.h, 0, 0, 1);
    kalkan.style.transform = son; panolar[i].style.visibility = "hidden";
    kamera(hiz ? "transform 720ms cubic-bezier(.55,0,.4,1) 200ms" : "none", G.vh * 1.6);
    var bitti = function () {
      mesgul = false; metin.classList.add("gor"); altyazi.classList.add("gor"); metin.focus({ preventScroll: true });
      if (p.uzun && !G.dar) { var y = yuz.querySelector(".yuz"); y.classList.add("kaydir"); y.tabIndex = 0; y.setAttribute("role", "region"); y.setAttribute("aria-label", p.ad + ", ana sayfanın tamamı");
        y.insertAdjacentHTML("beforeend", '<img src="img/' + p.id + '-uzun.jpg" width="1000" height="' + p.uzun + '" alt="">'); }
    };
    if (!hiz) return bitti();
    kalkan.animate([
      { transform: bas, easing: "cubic-bezier(.5,0,.4,1)" },
      { transform: poz(G.X + (t.x + t.w / 2 - G.X) * .1, G.Y - G.H * .3, 40, .8, t.s * 1.02), offset: .42, easing: "cubic-bezier(.45,0,.15,1)" },
      { transform: son }], { duration: 980 }).onfinish = bitti;
    kalkan.firstChild.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1 }], { duration: 980 });
  }
  function kapat() {
    if (acikNo < 0 || mesgul) return; mesgul = true; var i = acikNo, p = panolar[i], t = A; metin.classList.remove("gor"); altyazi.classList.remove("gor");
    var y = kalkan.querySelector(".kaydir"); if (y) y.scrollTop = 0; acik.scrollTop = 0;
    acikNo = -1; var hiz = !azalt.matches;
    kamera(hiz ? "transform 640ms cubic-bezier(.3,0,.25,1)" : "none", 0);
    var bitti = function () {
      p.style.visibility = ""; acik.hidden = true; kalkan.textContent = ""; metin.textContent = ""; kok.classList.remove("kilit"); mesgul = false;
      if (donus && donus.focus) donus.focus({ preventScroll: true });
    };
    if (!hiz) return bitti();
    kalkan.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 250, fill: "both" });
    kalkan.animate([
      { transform: poz(t.x + t.w / 2, t.y + t.h, 0, 0, 1), easing: "cubic-bezier(.5,0,.4,1)" },
      { transform: poz(G.X, G.Y - G.H * .26, 30, .8, t.s * 1.02), offset: .6, easing: "cubic-bezier(.5,0,.5,1)" },
      { transform: poz(G.X, G.Y, 0, 1, t.s) }], { duration: 900, fill: "forwards" }).onfinish = function () { bitti(); this.cancel(); };
  }
  function cevir(e) {
    var o = acik.querySelectorAll('a[href],button,[tabindex="0"]'); if (!o.length) return; var a = document.activeElement;
    if (e.shiftKey && (a === o[0] || a === metin)) { e.preventDefault(); o[o.length - 1].focus(); }
    else if (!e.shiftKey && a === o[o.length - 1]) { e.preventDefault(); o[0].focus(); }
  }
  acik.addEventListener("click", function (e) { if (e.target === acik || e.target === acikIc) kapat(); });

  /* ---- düz liste ve işler ---- */
  $("proje-listesi").innerHTML = PROJELER.map(function (p, i) { return '<li><button type="button" data-no="' + i + '"><i style="background:' + p.serit[0] + '"></i><span>' + p.ad + "</span></button></li>"; }).join("");
  $("proje-listesi").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var i = +b.dataset.no; if (cur !== i) { cur = i; yerlestir(true); }
    scrollTo({ top: kasa.offsetTop + i * ADIM, behavior: "instant" }); sahne.focus({ preventScroll: true }); ac(i);
  });
  $("is-listesi").innerHTML = ISLER.map(function (s) {
    return '<article class="is"><h3>' + s.yer + '</h3><p class="rol">' + s.rol + '</p><p class="tarih">' + s.tarih + '</p><p class="ne">' + s.yazi + "</p></article>";
  }).join("");

  var bekle; addEventListener("resize", function () {
    clearTimeout(bekle); bekle = setTimeout(function () {
      if (sahne.clientWidth === G.vw && Math.abs(sahne.clientHeight - G.vh) < 90 && G.dar) return;
      if (acikNo >= 0) { panolar[acikNo].style.visibility = ""; acikNo = -1; mesgul = false; acik.hidden = true; kalkan.textContent = ""; kok.classList.remove("kilit"); }
      olc(); kamera("none", 0);
    }, 120);
  });

  kamera("none", 0);
  olc(); kamera("none", 0);
  cur = Math.max(0, Math.min(N - 1, Math.round((scrollY - kasa.offsetTop) / ADIM))); yerlestir(true);
})();
