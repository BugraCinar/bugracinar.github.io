(() => {
  const $ = id => document.getElementById(id), esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const BOY = { kahvecizade: 4124, tempo: 6940, "tempo-erp": 4947, genuine: 5119, metek: 4867 }, GENIS = { stadyum: 1, kumas: 1 };
  const sira = MAKINE.L.map(k => k.id), indeks = id => sira.indexOf(id), dokunma = matchMedia("(hover: none)").matches;

  // Liste ve yanındaki küçük prova
  const gruplar = [["Yayındaki siteler", [EK["tempo-erp"], ...PROJE.filter(p => p.grup === "site")]], ["Kodu GitHub’da", PROJE.filter(p => p.grup === "kod")], ["Kodu kapalı", PROJE.filter(p => p.grup === "kapali")]];
  $("liste").innerHTML = gruplar.map(([b, l]) => `<div class="grup"><h3>${b}</h3><ul>${l.map(p => `<li><button type="button" data-ac="${p.id}"><b>${esc(p.ad)}</b> <span>${esc(p.arac)}</span></button></li>`).join("")}</ul></div>`).join("");
  $("liste").addEventListener("click", e => { const b = e.target.closest("[data-ac]"); if (b) ac(b.dataset.ac, b); });
  let prova = "";
  const provaGoster = id => { if (id === prova || !$("onizleme").offsetWidth) return; prova = id; let r; if (BOY[id]) { r = new Image(1000, BOY[id]); r.src = `sayfa/${id}.jpg`; } else r = bas(id, null, .9); $("onizleme").replaceChildren(r); };
  for (const o of ["pointerover", "focusin"]) $("liste").addEventListener(o, e => { const b = e.target.closest("[data-ac]"); if (b) provaGoster(b.dataset.ac); });
  new IntersectionObserver((g, o) => { if (g[0].isIntersecting) { document.fonts.ready.then(() => provaGoster(prova || "kahvecizade")); o.disconnect(); } }, { rootMargin: "400px" }).observe($("onizleme"));

  $("isler").innerHTML = ISLER.map(e => `<article class="is"><p class="tarih">${e.tarih.join(" – ")}</p><div><h3>${esc(e.yer)}</h3><p class="rol">${esc(e.rol)}</p></div><ul>${e.is.map(b => `<li>${esc(b)}</li>`).join("")}</ul></article>`).join("");

  // Kâğıtların üstündeki görünmez düğmeler: klavye ve ekran okuyucu için
  const TARIF = `Kaydırınca kâğıtlar ilerler. Açmak için birine ${dokunma ? "dokun" : "tıkla"}.`; $("tarif").textContent = TARIF;
  MAKINE.onDegisim(i => { if (dokunma) return; const p = i >= 0 && bulProje(sira[i]); $("tarif").textContent = !p ? TARIF : p.id === "ad" ? "Ahmet Buğrahan Çınar, full stack developer" : `${p.ad}, ${p.tur}`; });
  MAKINE.L.forEach((k, i) => {
    const b = document.createElement("button"), p = bulProje(k.id); b.type = "button"; b.textContent = p.ad + ", " + p.tur; $("etiketler").append(b); MAKINE.dugme[i] = b;
    b.addEventListener("click", () => ac(k.id, b));
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) { if (!b.gorunur) scrollTo(0, MAKINE.git(i)); MAKINE.ustune(i); } });
    b.addEventListener("blur", () => MAKINE.ustune(-1));
    if (k.id === "ad") { bas("ad"); BASKI.ad.bag.forEach(y => { const e = document.createElement("a"); e.href = y[1]; e.textContent = y[0]; e.style.width = y[4] + "px"; e.style.height = y[5] + "px"; $("etiketler").append(e); MAKINE.bag.push({ e, y }); }); }
  });
  const tv = $("tuval");
  tv.addEventListener("pointermove", e => { if (e.pointerType === "mouse") MAKINE.fare(e.offsetX, e.offsetY); });
  tv.addEventListener("pointerleave", () => MAKINE.fare());
  tv.addEventListener("click", e => { const i = MAKINE.vur(e.offsetX, e.offsetY); if (i >= 0) ac(sira[i], MAKINE.dugme[i]); });

  // Okuma
  const ok = $("okuma"), kg = $("o-kagit"); let acik = null, donus = null, mesgul = false, yan = "sag";
  const ILET = `<a href="mailto:ahmetbugrahancinarr@gmail.com">ahmetbugrahancinarr@gmail.com</a><br><a href="https://github.com/BugraCinar" target="_blank" rel="noopener">github.com/BugraCinar</a><br><a href="https://www.linkedin.com/in/ahmetbugrahancinar" target="_blank" rel="noopener">linkedin.com/in/ahmetbugrahancinar</a>`;
  const sinif = ek => { ok.className = ["okuma", yan, bulProje(acik || "ad").yalniz ? "yalniz" : "", ek || ""].join(" "); };
  function doldur(id) {
    const p = bulProje(id), h = BOY[id]; acik = id;
    $("o-baslik").textContent = p.ad; $("o-metin").innerHTML = p.metin.map(x => `<p>${esc(x)}</p>`).join(""); $("o-arac").textContent = p.arac;
    $("o-bag").innerHTML = id === "ad" ? ILET : p.bag ? `<a href="${p.bag}" target="_blank" rel="noopener">${p.depo ? "GitHub’da " + p.depo : p.bag.replace(/^https?:\/\/(www\.)?/, "")}</a>` : `<a href="mailto:ahmetbugrahancinarr@gmail.com">Kodu kapalı, sormak istersen yaz</a>`;
    $("o-tel").innerHTML = p.tel ? `<img class="tel" src="sayfa/${id}-mobil.jpg" width="600" height="1298" alt="${esc(p.ad)} sitesinin telefondaki görüntüsü">` : "";
    kg.classList.toggle("dar", !h && !GENIS[id]); kg.replaceChildren();
    if (h) { const d = document.createElement("div"); d.className = "bas"; const r = new Image(1000, h); r.src = `sayfa/${id}.jpg`; r.alt = `${p.ad} sitesinin baştan sona ekran görüntüsü`; d.append(r); kg.append(d); }
    else if (!p.yalniz) { const c = bas(id, null, 1.6); c.setAttribute("role", "img"); c.setAttribute("aria-label", id === "ad" ? "Ad ve iletişim bilgilerinin basılı olduğu kâğıt" : p.ad + " projesinden çıktı"); kg.append(c); }
    const n = sira.length, i = indeks(id); for (const [el, j, s] of [["o-onceki", i + n - 1, "Önceki"], ["o-sonraki", i + 1, "Sonraki"]]) { const q = bulProje(sira[j % n]); $(el).textContent = `${s}: ${q.ad}`; $(el).dataset.id = q.id; }
    ok.scrollTop = 0;
  }
  const dik = () => { const b = kg.getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width }; };
  function ac(id, kim) {
    if (mesgul || acik) return; donus = kim; const i = indeks(id), cek = MAKINE.cekilir(i) && !bulProje(id).yalniz;
    // Yazı, kâğıdın geldiği tarafın karşısına açılır; kâğıt yazının üstünden geçmez
    yan = cek && !MAKINE.solda(i) ? "sol" : "sag"; doldur(id); ok.hidden = false; sinif(cek ? "ucan" : "dolu ucan"); document.body.classList.add("acik");
    $("ana").inert = true; $("pres").inert = true;
    const r = kg.querySelector("img"), son = () => { const bitir = () => { sinif("dolu"); mesgul = false; $("o-baslik").focus({ preventScroll: true }); }; r && !r.complete ? r.decode().then(bitir, bitir) : bitir(); };
    if (cek) { mesgul = true; MAKINE.ustune(-1); $("sahne").classList.add("okunuyor"); MAKINE.cek(i, dik(), son); } else $("o-baslik").focus({ preventScroll: true });
  }
  function kapat() {
    if (mesgul || !acik) return; const i = indeks(acik), cekili = $("sahne").classList.contains("okunuyor") && MAKINE.L[i].doku && !bulProje(acik).yalniz;
    const son = () => { ok.hidden = true; document.body.classList.remove("acik"); $("sahne").classList.remove("okunuyor"); $("ana").inert = false; $("pres").inert = false; acik = null; mesgul = false; if (donus) donus.focus({ preventScroll: true }); MAKINE.ustune(-1); };
    if (cekili) { mesgul = true; const d = dik(); ok.hidden = true; MAKINE.birak(i, d, son); } else { MAKINE.birakSessiz(); son(); }
  }
  function degis(id) {
    if (mesgul) return; doldur(id); sinif("dolu"); $("o-baslik").focus({ preventScroll: true });
    if ($("sahne").classList.contains("okunuyor")) { const i = indeks(id); scrollTo(0, MAKINE.git(i)); donus = MAKINE.dugme[i]; }
  }
  $("o-kapat").addEventListener("click", kapat);
  for (const x of ["o-onceki", "o-sonraki"]) $(x).addEventListener("click", e => degis(e.currentTarget.dataset.id));
  document.addEventListener("keydown", e => {
    if (!acik) return;
    if (e.key === "Escape") { e.preventDefault(); kapat(); }
    if (e.key === "Tab") { const h = [...ok.querySelectorAll("a[href],button")], a = document.activeElement; if (e.shiftKey && (a === h[0] || !h.includes(a))) { e.preventDefault(); h.at(-1).focus(); } else if (!e.shiftKey && a === h.at(-1)) { e.preventDefault(); h[0].focus(); } }
  });

  MAKINE.baslat();
})();
