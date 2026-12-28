/* Panonun yazısı okunan yere göre değişir. Kaydırma tarayıcının kendi kaydırmasıdır. Beklerken hiçbir şey çalışmaz. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, kok = document.documentElement;
  var az = matchMedia("(prefers-reduced-motion: reduce)"), genis = matchMedia("(min-width: 1100px)");
  var pano = $("pano"), serit = $("serit"), yan = $("yan"), tuval = $("tuval");
  var HARF = " ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZÂ-0123456789";

  /* ---------- duraklar: panonun yazısını belirleyen yerler ---------- */
  var durak = [].map.call(document.querySelectorAll("[data-pano]"), function (el) {
    var b = el.closest("section");
    return { el: el, id: el.id, pano: el.dataset.pano.split("|"), serit: el.dataset.serit, bolum: b ? b.id : "", y: 0,
      bag: el.id ? [].slice.call(document.querySelectorAll('.adlar a[href="#' + el.id + '"]')) : [] };
  });
  var menu = [].slice.call(document.querySelectorAll(".yan .menu a"));

  /* ---------- telefondaki şerit: hazır resimler, yalnız transform ----------
     Sarı plakalar panonun üçüncü satırı, beyazlar dördüncü satırıdır. İkisi yan yana sığmıyorsa kısa ad yazılır.
     Plakalar öbek öbek yürür. Her öbek tek resimdir (küçük bir canvas): yerinde kalanlar, gidenler, en çok üç gelen.
     Plaka başına öğe kurmak her değişimde stil hesabı istiyordu, telefonda takılıyordu. */
  var kap = $("plakalar"), ADIM = 0.8293, BEYAZ = 100, oynayan = [], bitis = 0, havuz = null, yazili = null, kalip = null;
  function kod(s, ek) { return s.split("").map(function (h) { return HARF.indexOf(h) + ek; }); }
  function sozler(d) {
    if (d === durak[0]) return [d.pano[2]];
    return d.pano[2].length + 1 + d.pano[3].length <= olcu.yer ? [d.pano[2], d.pano[3]] : d.serit.split("|");
  }
  function dizi(d) {                                    // plaka listesi, -1 boş yer
    var s = sozler(d), a = kod(s[0], 0); if (!s[1]) return a;
    if (s[0].length + s[1].length < olcu.yer) a.push(-1);
    return a.concat(kod(s[1], BEYAZ));
  }
  function kalipYukle() {
    if (kalipYukle.oldu) return; kalipYukle.oldu = true;
    var l = ["harf", "beyaz"].map(function (a) { var i = new Image(); i.src = "img/" + a + ".webp"; return i; });
    Promise.all(l.map(function (i) { return i.decode(); })).then(function () { kalip = l; if (!genis.matches && yazili) seritBitir(); }, function () {});
  }
  function kurHavuz() {                                 // ölçü değişince yeniden kurulur
    var px = olcu.k * 100, o = Math.min(3, devicePixelRatio || 1), ad = [Math.max(12, olcu.yer), px, o].join(); if (havuz && havuz.ad === ad) return;
    kap.textContent = ""; havuz = []; havuz.ad = ad;
    for (var a = 0; a < 5; a++) {
      var c = document.createElement("canvas"); c.className = "obek"; c.width = Math.ceil((Math.max(12, olcu.yer) * ADIM + 0.2) * px * o); c.height = Math.round(1.61 * px * o);
      c.style.width = c.width / o + "px"; c.style.height = 1.61 * px + "px"; kap.appendChild(c); havuz.push({ el: c, k: c.getContext("2d"), dolu: 0, n: 0, b: px * o });
    }
  }
  function dizObek(a, l, n) {
    var o = havuz[a], k = o.k, b = o.b, y = o.el.height; if (!l.length && !o.dolu) return;
    if (o.n !== n) { o.n = n; o.el.style.transform = n ? "translateX(" + (n * ADIM * olcu.k * 100).toFixed(2) + "px)" : ""; }
    k.clearRect(0, 0, o.el.width, y); o.dolu = l.length;
    l.forEach(function (h, j) {
      if (h < 0) return; var s = h % BEYAZ, x = j * ADIM * b;
      k.drawImage(kalip[h < BEYAZ ? 0 : 1], 83 * (s % 9), 161 * Math.floor(s / 9), 83, 161, x, 0, 0.832 * b, y);
      if (j + 1 < l.length && l[j + 1] >= 0) return;    // dizinin ucundaki plakanın raya düşen gölgesi
      var g = k.createLinearGradient(x + 0.83 * b, 0, x + 0.99 * b, 0); g.addColorStop(0, "rgba(0,0,0,.6)"); g.addColorStop(1, "rgba(0,0,0,0)"); k.fillStyle = g; k.fillRect(x + 0.83 * b, 0, 0.16 * b, y);
    });
  }
  function seritBitir() {
    clearTimeout(bitis); bitis = 0; if (!kalip) return;  // resimler gelince çağrılır, o ana kadar açılıştaki yazı durur
    kurHavuz(); dizObek(0, yazili, 0); oynayan.forEach(function (a) { a.cancel(); }); oynayan = [];
    for (var a = 1; a < 5; a++) dizObek(a, [], 0);
  }
  function seritYaz(d, canli) {
    var yazi = dizi(d), eski = yazili; if (bitis || !eski || !kalip) canli = false;      // önceki hareket sürüyorsa beklemeden son hale geç
    if (canli && yazi.join() === eski.join()) return;
    yazili = yazi; if (!canli) return seritBitir();
    var n = 0; while (n < eski.length && n < yazi.length && eski[n] === yazi[n]) n++;
    var bir = olcu.k * 100 * ADIM, sag = olcu.w - olcu.kap + bir * 0.4, t = 0, a = 2, yol = [];
    dizObek(0, yazi.slice(0, n), 0); dizObek(1, eski.slice(n), n);
    if (n < eski.length) { t = 230; yol.push([1, n * bir, sag, 250, 0, "cubic-bezier(.5,.05,.85,.7)"]); }
    // gelenler, gidenler çıkmadan girmez
    for (var i = n, g = 0; i < yazi.length; g++, a++) {
      var ad = g > 1 ? yazi.length - i : Math.min(yazi.length - i, g ? 5 : 2); if (yazi.length - i - ad === 1) ad++;
      dizObek(a, yazi.slice(i, i + ad), i); yol.push([a, sag + (i - n + g * 0.8) * bir, i * bir, 330 + g * 40, t, "cubic-bezier(.2,.7,.3,1)"]); i += ad;
    }
    for (; a < 5; a++) dizObek(a, [], 0);
    yol.forEach(function (y) { oynayan.push(havuz[y[0]].el.animate([{ transform: "translateX(" + y[1] + "px)" }, { transform: "translateX(" + y[2] + "px)" }], { duration: y[3], delay: y[4], easing: y[5], fill: "both" })); });
    bitis = setTimeout(seritBitir, t + 480);
  }

  /* ---------- WebGL olmayan masaüstü: aynı panonun resimleri, plakalar hareketsiz değişir ---------- */
  var yedek = null;
  function yedekKur() {
    if (yedek || !genis.matches) return; yedek = {};
    Promise.all(["pano-bos", "yedek-satir", "harf", "yedek-plaka"].map(function (a) { return new Promise(function (r) { var i = new Image(); i.onload = i.onerror = r; i.src = "img/" + a + ".webp"; }); })).then(function () {
      ["y2", "y3", "y4"].forEach(function (a) { var e = yedek[a] = pano.appendChild(document.createElement("div")); e.className = "yedek-sira " + a; });
      yedek.hazir = true; kok.classList.remove("gl"); kok.classList.add("yedek"); olc(); yedekYaz(durak[gosterilen].pano); konum(scrollY);
    });
  }
  function yedekYaz(p) {
    if (!yedek || !yedek.hazir) return;
    var ilk = durak.map(function (d) { return d.pano[1]; }).filter(function (s, i, a) { return a.indexOf(s) === i; }).indexOf(p[1]);
    yedek.y2.style.backgroundPositionY = -1.3 * ilk + "em";
    [["y3", p[2], 1.61], ["y4", p[3], 1.32]].forEach(function (s) {
      yedek[s[0]].textContent = ""; kod(s[1], 0).forEach(function (k, j) { var i = document.createElement("i"); i.style.cssText = "left:" + (j * ADIM).toFixed(4) + "em;background-position:" + -0.83 * (k % 9) + "em " + -s[2] * Math.floor(k / 9) + "em"; yedek[s[0]].appendChild(i); });
    });
  }

  /* ---------- masaüstündeki pano ---------- */
  var gl = null, olcu = { w: 0, h: 0, k: 1, kap: 0, takma: 0, son: 0, u: 1, yer: 12 }, buyuk = null, kucuk = null, simdi = null;
  function betik(s) { return new Promise(function (r, h) { var e = document.createElement("script"); e.src = s; e.onload = r; e.onerror = h; document.body.appendChild(e); }); }
  function glYok() { gl = null; kok.classList.remove("hazir"); yedekKur(); }
  var sakli = null;                                   // ekran daralıp genişlerse aynı sahne yeniden kullanılır
  function glBasla() {
    if (!genis.matches) return;
    gl = sakli; gl.goster(durak[gosterilen].pano, false); simdi = null; konum(scrollY); kok.classList.add("hazir");
  }
  function glKur() {
    if (gl || !kok.classList.contains("gl")) return;
    if (sakli) return glBasla();
    betik("harfler.js").then(function () { return betik("pano.js"); }).then(function () { return PitPanosu.hazirla(tuval); }).then(function () {
      sakli = window.PitPanosu(tuval, 0); if (!sakli) return glYok();
      sakli.sapGoster(false); sakli.kayip = function () { sakli = null; glYok(); }; window.__pano = sakli; glBasla();
    }).catch(function (e) { console.error(e); glYok(); });
  }
  // Pano sağ üst köşesinden asılı gibi büyüyüp küçülür. Arada yalnız css ölçeği değişir, yerine oturunca yeniden çizilir.
  function kutu(s) {
    var u = olcu.u, sag = olcu.w - olcu.yan, x = sag - 6.13 * s, y = 64 * u + 5.42 * s, sol = Math.max(0, Math.floor(x - 7.9 * s));
    return { sol: sol, w: olcu.w - sol, h: Math.min(olcu.h, Math.ceil(y + 8.3 * s)), d: { x: x - sol, y: y, s: s, a: -0.3, b: 0.05, c: 0.014 }, kx: sag, ky: 64 * u };
  }
  function konum(y) {
    var hazir = yedek && yedek.hazir; if (!genis.matches || !(hazir || kok.classList.contains("gl"))) return;
    var u = olcu.u, p = Math.min(1, Math.max(0, y / (300 * u)), Math.max(0, (olcu.son - y) / (230 * u))); p = p * p * (3 - 2 * p);
    if (!gl && hazir) { pano.style.transform = "scale(" + (1.496 - 0.496 * p).toFixed(4) + ")"; return; }
    if (!gl) { pano.style.transform = p ? "scale(" + (1 + (kucuk.d.s / buyuk.d.s - 1) * p).toFixed(4) + ")" : ""; return; }
    var kt = p === 1 ? kucuk : buyuk;
    if (simdi !== kt) {
      simdi = kt; tuval.style.left = kt.sol + "px"; tuval.style.transform = ""; tuval.style.transformOrigin = kt.kx - kt.sol + "px " + kt.ky + "px";
      gl.boyut(kt.w, kt.h, Math.min(devicePixelRatio || 1, 1.5), 0); tuval.style.left = kt.sol + "px"; gl.yerlestir(kt.d, 0); gl.ciz();
    }
    if (kt === buyuk) tuval.style.transform = p ? "scale(" + (1 + (kucuk.d.s / buyuk.d.s - 1) * p).toFixed(4) + ")" : "";
  }

  /* ---------- okunan yer ---------- */
  var gosterilen = 0, aday = 0, saat = 0, kare = 0, sonY = 0, sonT = 0, hiz = 0, sabit = -1, sabitY = 0;
  function olc() {
    var y = scrollY; durak.forEach(function (d) {                      // üstünde bölüm başlığı varsa durak başlıktan başlar
      var o = d.el.previousElementSibling; d.y = (o && /^H[23]$/.test(o.tagName) ? o : d.el).getBoundingClientRect().top + y;
    });
    olcu.w = kok.clientWidth; olcu.h = innerHeight; olcu.son = Math.max(1, kok.scrollHeight - innerHeight);
    if (genis.matches) {
      olcu.u = $("projeler").getBoundingClientRect().width / 784; olcu.yan = $("projeler").getBoundingClientRect().left;
      buyuk = kutu(60 * olcu.u); kucuk = kutu(40.1 * olcu.u); simdi = null;
    }
    if (serit.offsetParent !== null || !gl) {
      olcu.k = kap.getBoundingClientRect().width / 1000 || 0.34;
      olcu.kap = kap.getBoundingClientRect().left; olcu.yer = Math.min(26, Math.floor((olcu.w - olcu.kap - 4) / (olcu.k * 100 * ADIM)));
      if (!genis.matches) olcu.takma = pano.offsetTop + olcu.k * 500.8;
    }
  }
  function bul(y) {
    if (sabit >= 0) { if (Math.abs(y - sabitY) < 60) return sabit; sabit = -1; }
    if (y > olcu.son - 6) return durak.length - 1;
    if (y < Math.max(40, olcu.takma * 0.9)) return 0;
    // telefonda son bölümler kısa: okuma çizgisi sona yaklaşırken aşağı iner, hepsine sıra gelir
    var c = y + olcu.h * (0.36 + (genis.matches ? 0 : 0.5 * Math.max(0, 1 - (olcu.son - y) / (olcu.h * 0.7)))), i = 0; while (i + 1 < durak.length && durak[i + 1].y <= c + (i + 1 > gosterilen ? -12 : 12)) i++;
    return i;
  }
  function uygula(hemen) {
    clearTimeout(saat); saat = 0;
    if (!hemen && aday === gosterilen) return;
    if (!hemen && sabit < 0 && hiz > 3.2) { saat = setTimeout(function () { hiz *= performance.now() - sonT > 90 ? 0 : 1; uygula(); }, 100); return; }
    var d = durak[gosterilen = aday], canli = !az.matches && !document.hidden && hemen !== true;
    if (gl) gl.goster(d.pano, canli); else if (genis.matches) yedekYaz(d.pano); else seritYaz(d, canli);
    pano.setAttribute("aria-label", pano.dataset.on + ": " + (genis.matches || !gosterilen ? d.pano.join(", ") : sozler(d).join(" ")));
    if (!genis.matches) return;
    durak.forEach(function (x, i) { x.bag.forEach(function (a) { if (i === gosterilen) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); });
    menu.forEach(function (a) { if (d.bolum && a.getAttribute("href") === "#" + d.bolum) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    yan.dataset.bolum = d.bolum;
  }
  var takili = false;
  function bak() {
    kare = 0; var y = scrollY, t = performance.now(), v = !genis.matches && y > olcu.takma;
    hiz = Math.abs(y - sonY) / Math.max(8, t - sonT); sonY = y; sonT = t;
    if (v !== takili) serit.classList.toggle("takili", takili = v);
    konum(y);
    var a = bul(y); if (a === aday) return;
    aday = a; clearTimeout(saat); saat = 0; if (a !== gosterilen) saat = setTimeout(uygula, sabit < 0 ? 110 : 0);   // hızlı geçilen yerler atlanır, listeden gelen beklemez
  }
  function iste() { if (!kare) kare = requestAnimationFrame(bak); }
  addEventListener("scroll", iste, { passive: true });

  /* listeden atlayınca pano, atlanan yeri yazar */
  function atla(id) { var i = durak.findIndex(function (d) { return d.id === id; }); if (i < 0) return; sabit = i; sabitY = scrollY; iste(); }
  function hedef() { var id = decodeURIComponent(location.hash.slice(1)); if (id) requestAnimationFrame(function () { sabitY = scrollY; atla(id); }); }
  addEventListener("hashchange", hedef);
  // telefonda açık liste, seçince kapanır. Atlama bundan sonra hesaplanır.
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href^="#"]')) document.querySelectorAll("details[open]").forEach(function (d) { d.open = false; }); });
  var bw = 0; function yenile() { var o = olcu.yer; olc(); konum(scrollY); if (!genis.matches) { kalipYukle(); seritYaz(durak[gosterilen], false); } iste(); }
  addEventListener("resize", function () { if (!genis.matches && bw === kok.clientWidth) { olcu.h = innerHeight; olcu.son = Math.max(1, kok.scrollHeight - innerHeight); return; } bw = kok.clientWidth; yenile(); });
  genis.addEventListener("change", function () { if (genis.matches && window.WebGL2RenderingContext && !yedek) kok.classList.add("gl"); else if (genis.matches) yedekKur(); if (genis.matches) glKur(); else { gl = null; kok.classList.remove("gl", "hazir"); pano.style.transform = ""; } yenile(); uygula(true); });
  if (window.ResizeObserver) { var bh = 0; new ResizeObserver(function () { var h = $("sayfa").offsetHeight; if (h !== bh) { bh = h; yenile(); } }).observe($("sayfa")); }

  olc(); bw = kok.clientWidth; if (!genis.matches) { kalipYukle(); seritYaz(durak[0], false); } else if (!kok.classList.contains("gl")) yedekKur(); aday = bul(scrollY); if (aday) uygula(true); else yan.dataset.bolum = ""; bak(); hedef(); glKur();
})();
