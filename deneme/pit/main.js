(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var sahne = $("sahne"), kap = $("kap"), tuval = $("tuval"), tahta = $("tahta"), duvar = $("duvar"), liste = $("isler"), metin = $("metin");
  var az = matchMedia("(prefers-reduced-motion: reduce)"), dar = matchMedia("(max-width: 1099px)"), ince = matchMedia("(hover: hover) and (pointer: fine)");
  var pano = null, no = -1, acik = false, U = 1, kaydir = 0;
  // Telefonda sap yana alınır, liste yanında durur.
  try { pano = /[?&]panosuz/.test(location.search) ? null : window.PitPanosu(tuval, dar.matches ? 3.55 : 0); } catch (e) { console.error(e); }
  if (!pano) sahne.classList.add("panosuz");

  /* ---------- yerleşim ---------- */
  function genislik() { return document.documentElement.clientWidth; }
  function durus() {
    var W = genislik();
    if (dar.matches) {
      var s = Math.min(46, (W - 20) / 12.75);
      if (acik) return { x: W / 2, y: -0.13 * s, s: s, a: -0.05, b: 0.02, c: 0.004 };
      return { x: W / 2 - 1, y: $("ust").offsetHeight + 10 + s * 5.4, s: s, a: -0.12, b: 0.05, c: 0.012 };
    }
    var fazla = Math.max(0, W - 1440 * U);
    if (!acik) return { x: 872 * U + fazla * 0.55, y: 459 * U, s: 70 * U, a: -0.31, b: 0.05, c: 0.014 };
    if (ISLER[no].baski) return { x: W - fazla * 0.3 - 288 * U, y: 296 * U, s: 33.5 * U, a: -0.34, b: 0.05, c: 0.022 };
    return { x: W - fazla * 0.35 - 440 * U, y: 402 * U, s: 53 * U, a: -0.33, b: 0.05, c: 0.018 };
  }
  function boyutla() {
    var W = genislik(), H = Math.max(innerHeight, 720), kok = document.documentElement.style, sol;
    U = dar.matches ? 1 : Math.max(0.76, Math.min(W / 1440, H / 900));
    sol = 56 * U + Math.max(0, W - 1440 * U) / 4;
    kok.setProperty("--u", U + "px"); kok.setProperty("--sol", sol + "px");
    var d = durus(), h = sahne.clientHeight, oran = Math.min(devicePixelRatio || 1, dar.matches ? 2 : 1.5);
    if (dar.matches) {
      var serit = Math.round(d.y + d.s * 5.34);
      sahne.style.setProperty("--serit", serit + "px");
      if (!acik) sahne.style.setProperty("--altpano", serit - $("ust").offsetHeight + "px");
      h = acik ? serit + 100 : sahne.clientHeight;
    }
    if (!pano) return;
    pano.sapGoster(!(dar.matches && acik));
    pano.boyut(W, h, oran, dar.matches ? 0 : Math.max(0, d.x < W / 2 + 200 * U ? 872 * U - 9 * 70 * U : 0)); pano.yerlestir(d, 0);
  }

  /* ---------- baskılar ---------- */
  function levha(is) {
    var b = is.baski, d = document.createElement("a"); d.className = "baski" + (b.not ? " tek" : ""); d.href = is.link; d.target = "_blank"; d.rel = "noopener";
    d.setAttribute("aria-label", b.alt + ". Aç: " + is.linkAd);
    d.style.setProperty("--w", b.w); d.style.setProperty("--h", b.h);
    var i = new Image(); i.src = "img/" + b.src; i.alt = ""; i.decoding = "async"; d.appendChild(i);
    return d;
  }
  function parca(is) {
    var b = is.baski, l = []; if (!b) return l;
    l.push(levha(is));
    if (b.mobil) { var d = document.createElement("div"), i = new Image(); d.className = "baski tel"; i.src = "img/" + b.mobil; i.alt = "Aynı sitenin telefon görünümü"; d.appendChild(i); l.push(d); }
    if (b.not) { var p = document.createElement("p"); p.className = "not" + (b.yan ? " yan" : ""); p.textContent = b.not; p.style.setProperty("--w", b.w); p.style.setProperty("--h", b.h); l.push(p); }
    return l;
  }
  // Baskı panonun arkasından çıkar, kapanırken arkasına döner.
  function as(ilk) {
    var eski = [].slice.call(duvar.children), yeni = acik ? parca(ISLER[no]) : [], sade = az.matches || dar.matches || ilk;
    if (sade) { eski.forEach(function (e) { e.remove(); }); yeni.forEach(function (y) { duvar.appendChild(y); }); return; }
    var bas = function (el, sure, geri) {
      var yol = (acik ? 960 * U : 560 * U) - el.offsetLeft + (el.classList.contains("tel") ? 40 * U : 0), uc = [{ transform: "translateX(" + Math.max(120, yol) + "px)" }, { transform: "none" }];
      if (el.classList.contains("not")) uc = [{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }];
      return el.animate(geri ? uc.reverse() : uc, { duration: sure, easing: "cubic-bezier(.45,.05,.2,1)", fill: "both" });
    };
    eski.forEach(function (e) { e.inert = true; if (acik && yeni.length) { setTimeout(function () { e.remove(); }, 640); } else bas(e, 560, true).onfinish = function () { e.remove(); }; });
    if (acik && eski.length && !yeni.length) metin.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 760 });
    yeni.forEach(function (y) { duvar.appendChild(y); bas(y, 760).onfinish = function () { this.cancel(); }; });
  }

  /* ---------- proje seçimi ---------- */
  var niyet = 0;
  var dugme = ISLER.map(function (is, i) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.textContent = is.ad;
    b.addEventListener("click", function () { clearTimeout(niyet); sec(i); ac(true); });
    b.addEventListener("focus", function () { if (b.matches(":focus-visible")) sec(i); });
    b.addEventListener("pointerenter", function (e) { if (e.pointerType !== "mouse") return; clearTimeout(niyet); niyet = setTimeout(function () { if (!acik) sec(i); }, 140); });
    li.appendChild(b); liste.appendChild(li); return b;
  });
  liste.addEventListener("pointerleave", function () { clearTimeout(niyet); });

  function yaz(ilk) {
    var is = ISLER[no]; $("ad").textContent = is.ad; $("ozet").textContent = is.ozet;
    $("madde").textContent = ""; is.madde.forEach(function (m) { var li = document.createElement("li"); li.textContent = m; $("madde").appendChild(li); });
    $("zaman").textContent = is.zaman || ""; $("zaman").hidden = !is.zaman; $("arac").textContent = is.arac;
    var b = $("baglanti"); b.textContent = "";
    if (is.link) { var a = document.createElement("a"); a.href = is.link; a.target = "_blank"; a.rel = "noopener"; a.textContent = is.linkAd; b.appendChild(a); }
    else b.textContent = "Kaynak kodu kapalı. Ayrıntı için yazabilirsin.";
    metin.classList.toggle("yalniz", !is.baski); metin.style.setProperty("--h", is.baski ? is.baski.h + (is.baski.not && !is.baski.yan ? 30 : 0) : 0);
    as(ilk);
  }
  function sec(i, ilk) {
    if (no < 0 && i < 0) i = -1;      // henüz proje seçilmemişken "Önceki" sonuncuya gider
    i = (i + ISLER.length) % ISLER.length; if (i === no) return;
    if (no >= 0) dugme[no].removeAttribute("aria-current");
    var once = no; no = i; var is = ISLER[i]; dugme[i].setAttribute("aria-current", "true");
    etiket();
    if (acik) { yaz(); adres(); if (!dar.matches && pano && !!ISLER[once].baski !== !!is.baski) pano.yerlestir(durus(), az.matches ? 0 : 720); }
    if (pano) { pano.hizli(!!ilk || az.matches); pano.yaz(2, is.pano[0], 0); pano.yaz(3, is.pano[1], 110); }
    [i, i + 1].forEach(function (k) { var y = ISLER[k % ISLER.length]; if (y.baski) new Image().src = "img/" + y.baski.src; });
  }
  var BOS = ["DEVELOPER", ISLER.length + " PROJE"];   // açılışta proje adı yazmaz, yoksa isim sanılıyor
  function etiket() {
    if (!pano) { tahta.textContent = ""; ["BUĞRA", "FULL STACK"].concat(no < 0 ? BOS : ISLER[no].pano).forEach(function (t) { var s = document.createElement("span"); s.textContent = t; tahta.appendChild(s); }); }
    tahta.setAttribute("aria-label", no < 0 ? "Buğra, full stack developer, 16 proje. İlk projeyi aç" : ISLER[no].ad + (acik ? ", kapat ve listeye dön" : ", projeyi aç"));
  }
  function adres() { try { history.replaceState(null, "", acik ? "#" + ISLER[no].id : location.pathname + location.search); } catch (e) {} }
  function ac(v, ilk) {
    if (v === acik) return;
    if (v && no < 0) sec(0);
    if (v) kaydir = scrollY;
    acik = v; sahne.classList.toggle("acik", v); metin.hidden = !v; $("kapat").hidden = !v; adres(); etiket();
    if (v) yaz(ilk); else as(ilk);
    if (dar.matches) { boyutla(); scrollTo({ top: v ? $("ust").offsetHeight : Math.min(kaydir, $("ust").offsetHeight + 400), behavior: "instant" }); }
    else if (pano) pano.yerlestir(durus(), az.matches || ilk ? 0 : 780);
    if (ilk) return;
    if (v) $("ad").focus({ preventScroll: true }); else dugme[no].focus({ preventScroll: true });
  }

  $("onceki").addEventListener("click", function () { sec(no - 1); });
  $("sonraki").addEventListener("click", function () { sec(no + 1); });
  $("kapat").addEventListener("click", function () { ac(false); });
  tahta.addEventListener("click", function () { ac(!acik); });
  addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || sahne.getBoundingClientRect().bottom < innerHeight * 0.4) return;
    if (e.key === "ArrowRight") sec(no + 1); else if (e.key === "ArrowLeft") sec(no - 1);
    else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && liste.contains(document.activeElement)) { e.preventDefault(); var k = dugme.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1); if (dugme[k]) { dugme[k].focus(); sec(k); } }
    else if (e.key === "Escape" && acik) ac(false);
  });
  // telefonda panoyu yana kaydırma
  var bx = null; tahta.addEventListener("touchstart", function (e) { bx = e.touches[0]; }, { passive: true });
  tahta.addEventListener("touchend", function (e) { var t = e.changedTouches[0], dx = t.clientX - bx.clientX; if (Math.abs(dx) > 45 && Math.abs(t.clientY - bx.clientY) < 40) { e.preventDefault(); sec(no + (dx < 0 ? 1 : -1)); } });

  if (pano) {
    tahta.style.width = pano.olcu.w * 50 + "px"; tahta.style.height = pano.olcu.h * 50 + "px";
    pano.cizilince = function () { tahta.style.transform = pano.css(50, -pano.olcu.w / 2, pano.olcu.h / 2); };
    pano.kayip = function () { sahne.classList.add("panosuz"); };
    sahne.addEventListener("pointermove", function (e) {
      if (az.matches || !ince.matches || dar.matches) return;
      pano.egil((e.clientX / innerWidth - 0.5) * 0.085, (e.clientY / innerHeight - 0.5) * 0.06);
    });
    sahne.addEventListener("pointerleave", function () { pano.egil(0, 0); });
    pano.hizli(true); pano.yaz(0, "BUĞRA", 0); pano.yaz(1, "FULL STACK", 0);
  }
  window.__pano = pano;
  var ilk = ISLER.findIndex(function (x) { return "#" + x.id === location.hash; });
  if (ilk >= 0) sec(ilk, true); else { etiket(); if (pano) { pano.yaz(2, BOS[0], 0); pano.yaz(3, BOS[1], 0); } }
  boyutla();
  if (ilk >= 0) ac(true, true);
  var en = genislik(); addEventListener("resize", function () { if (dar.matches && en === genislik()) return; en = genislik(); boyutla(); });
})();
