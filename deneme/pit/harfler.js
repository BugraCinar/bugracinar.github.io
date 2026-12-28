/* Pano harfleri. 100 birim yüksekliğinde, 17 birim kalınlığında çizilmiş şablon harfler.
   Köprü kuralı tek: genişlik hep 5 birim. Gövdeli harflerde gövdenin hemen yanında,
   yuvarlak ve simetrik harflerde tam ortada. Üstü işaretli harflerin gövdesi yüzde 8 alçaktır. */
(function () {
  "use strict";
  var K = 17, B = 5;
  // d: çizgi yolu, p: dolu yol, w: genişlik, s: kalınlık, k: köprüler [x, y, w, h]
  var orta = [[27.5, -2, B, 28], [27.5, 74, B, 28]];
  var sap = [[17, -2, B, 104]];
  var H = {
    A: { d: "M7.5 107L31 -9M60.5 107L37 -9M14 74.5H54", w: 68, s: 16.5, k: [[31.5, -2, B, 26]] },
    B: { d: "M8.5 0V100M8.5 8.5H30A20 20.2 0 0 1 30 49H8.5M30 49A21 21.2 0 0 1 30 91.5H8.5", k: sap },
    C: { d: "M51.5 37V33A21.5 24.5 0 0 0 8.5 33V67A21.5 24.5 0 0 0 51.5 67V63", k: orta },
    D: { d: "M8.5 0V100M8.5 8.5H27A24.5 27 0 0 1 51.5 35.5V64.5A24.5 27 0 0 1 27 91.5H8.5", k: sap },
    E: { d: "M56 8.5H8.5V91.5H56M8.5 49.5H51", k: sap },
    F: { d: "M56 8.5H8.5V100M8.5 51H50", k: sap },
    G: { d: "M51.5 35V33A21.5 24.5 0 0 0 8.5 33V67A21.5 24.5 0 0 0 51.5 67V55.5H34", k: orta },
    H: { d: "M8.5 0V100M51.5 0V100M8.5 49.5H51.5", k: [[27.5, 30, B, 40]] },
    I: { d: "M30 0V100" },
    J: { d: "M49.5 0V67A20.5 24.5 0 0 1 8.5 67V62", k: [[26.5, 74, B, 28]] },
    K: { p: "M0 0H17V100H0ZM38 0H58L38.5 45L59 100H39.5L22 53V37Z" },
    L: { d: "M8.5 0V91.5H55M8.5 80V100", k: sap },
    M: { p: "M0 0H14.5V100H0ZM53.5 0H68V100H53.5ZM19.5 0L34 41L48.5 0V36L34 78L19.5 36Z", w: 68 },
    N: { p: "M0 0H17V100H0ZM47 0H64V100H47ZM22 3L42 53V97L22 47Z", w: 64 },
    O: { d: "M8.5 33A21.5 24.5 0 0 1 51.5 33V67A21.5 24.5 0 0 1 8.5 67Z", k: orta },
    P: { d: "M8.5 0V100M8.5 8.5H29A22.5 23 0 0 1 29 54.5H8.5", k: sap },
    Q: { d: "M8.5 33A21.5 24.5 0 0 1 51.5 33V67A21.5 24.5 0 0 1 8.5 67ZM38 72L57 104", k: orta },
    R: { d: "M8.5 0V100M8.5 8.5H29A22.5 22 0 0 1 29 52.5H8.5M31 48L53 107", k: sap },
    S: { d: "M50.5 36V31A20.5 22.5 0 0 0 9.5 30C9.5 42 16 45.5 30 49.5C45 54 51.5 58 51.5 70A21.5 21.5 0 0 1 8.5 69V64", k: [[27.5, -2, B, 28], [27.5, 74, B, 28]] },
    T: { d: "M1 8.5H59M30 0V100", k: [[16.5, -2, B, 104], [38.5, -2, B, 104]] },
    U: { d: "M8.5 0V67A21.5 24.5 0 0 0 51.5 67V0", k: [[27.5, 74, B, 28]] },
    V: { d: "M7 -8L27.5 108M53 -8L32.5 108", k: [[27.5, 50, B, 52]] },
    W: { d: "M7 -8L21 108M35.5 -8L24 108M38.5 -8L50 108M67 -8L53 108", w: 74, s: 13, k: [[34.5, -2, B, 104]] },
    X: { p: "M2 0H21L27.5 17V83L21 100H2L20 50ZM58 0H39L32.5 17V83L39 100H58L40 50Z" },
    Y: { p: "M1 0H19.5L30 31L40.5 0H59L38.5 58V100H21.5V58Z", k: [[27.5, 20, B, 38]] },
    Z: { p: "M3 0H57V17L24 83H57V100H3V83L36 17H3Z", k: [[27.5, -2, B, 19], [27.5, 83, B, 19]] },
    0: { d: "M8.5 33A21.5 24.5 0 0 1 51.5 33V67A21.5 24.5 0 0 1 8.5 67Z", k: orta },
    1: { d: "M12 24L35 6M35 0V100" },
    2: { d: "M8.5 36V31A21.5 22.5 0 0 1 51.5 31C51.5 52 14 62 11 91.5H56", k: [[27.5, -2, B, 24], [29, 83, B, 19]] },
    3: { d: "M9 34V30A20.5 21.5 0 0 1 50 30C50 42 42 49 27 49C43 49 51.5 57 51.5 69A21.5 22.5 0 0 1 8.5 69V65", k: orta },
    4: { p: "M33.5 0H50.5V66H58V83H50.5V100H33.5ZM28.5 9V34L18 66H28.5V83H2V68Z" },
    5: { d: "M52 8.5H13V47H29A22 22 0 0 1 29 91.5H8", k: [[21.5, -2, B, 104]] },
    6: { d: "M50 34V31A20.5 22.5 0 0 0 8.5 33V67A21.5 24.5 0 0 0 51.5 67A21.5 23 0 0 0 9 62", k: orta },
    7: { d: "M3 8.5H50L22 104", k: [[24, -2, B, 19]] },
    8: { d: "M30 8.5A20 20 0 0 1 30 48.5A20 20 0 0 1 30 8.5M30 48.5A21.5 21.5 0 0 1 30 91.5A21.5 21.5 0 0 1 30 48.5", k: orta },
    9: { d: "M10 66V69A20.5 22.5 0 0 0 51.5 67V33A21.5 24.5 0 0 0 8.5 33A21.5 23 0 0 0 51 38", k: orta },
    ".": { d: "M30 81V100", s: 19 },
    "-": { d: "M11 52H49", s: 16 }
  };
  var ISARET = {
    "Ğ": ["G", "breve"], "Ü": ["U", "nokta2"], "Ö": ["O", "nokta2"], "İ": ["I", "nokta"], "Ş": ["S", "cengel"], "Ç": ["C", "cengel"], "Â": ["A", "sapka"]
  };
  var SIRA = " ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ0123456789.-Â";
  var HW = 110, HH = 190, KAT = 2, SUT = 9;

  function ciz(ctx, harf) {
    var is = ISARET[harf], g = H[is ? is[0] : harf];
    if (!g) return;
    var w = g.w || 60, alt = is && is[1] === "cengel";
    ctx.save();
    ctx.translate((HW - w) / 2, (HH - 100) / 2);
    ctx.save();
    if (is) { ctx.translate(0, alt ? 0 : 8); ctx.scale(1, alt ? 0.95 : 0.92); }
    ctx.beginPath(); ctx.rect(-4, 0, w + 8, 100); ctx.clip();
    ctx.lineWidth = g.s || K; ctx.lineJoin = "miter"; ctx.lineCap = "butt"; ctx.miterLimit = 6;
    ctx.strokeStyle = "#fff";
    if (g.d) ctx.stroke(new Path2D(g.d));
    if (g.p) { ctx.fillStyle = "#fff"; ctx.fill(new Path2D(g.p)); }
    ctx.globalCompositeOperation = "destination-out";
    (g.k || []).forEach(function (b) { ctx.fillRect(b[0], b[1], b[2], b[3]); });
    ctx.restore();
    if (is) {
      ctx.fillStyle = ctx.strokeStyle = "#fff";
      if (is[1] === "nokta") ctx.fillRect(21.5, -13, 17, 13);
      if (is[1] === "nokta2") { ctx.fillRect(8, -13, 15, 13); ctx.fillRect(37, -13, 15, 13); }
      if (is[1] === "breve") { ctx.lineWidth = 8; ctx.stroke(new Path2D("M10 -17.5Q30 6 50 -17.5")); }
      if (is[1] === "sapka") { ctx.lineWidth = 8; ctx.stroke(new Path2D("M17 -2L34 -16L51 -2")); }
      if (alt) ctx.fill(new Path2D("M25 100H38L31 113H19.5Z"));
    }
    ctx.restore();
  }

  function atlas() {
    var c = document.createElement("canvas");
    c.width = SUT * HW * KAT; c.height = Math.ceil(SIRA.length / SUT) * HH * KAT;
    // işlemcide çizilir: ekran kartından geri okumak yarım saniyeden uzun sürüyordu
    var x = c.getContext("2d", { willReadFrequently: true }), h = document.createElement("canvas"), hx = h.getContext("2d", { willReadFrequently: true });
    for (var i = 0; i < SIRA.length; i++) {
      h.width = HW * KAT; h.height = HH * KAT; hx.scale(KAT, KAT); ciz(hx, SIRA[i]);
      var px = (i % SUT) * HW * KAT, py = Math.floor(i / SUT) * HH * KAT;
      x.globalAlpha = 0.5; x.drawImage(h, px - 0.5, py - 0.5); x.globalCompositeOperation = "lighter"; x.drawImage(h, px + 0.5, py + 0.5); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    }
    return c;
  }
  window.PanoHarf = {
    atlas: atlas, sutun: SUT, satir: Math.ceil(SIRA.length / SUT), hw: HW, hh: HH,
    no: function (h) { var i = SIRA.indexOf(h); return i < 0 ? 0 : i; }
  };
})();
