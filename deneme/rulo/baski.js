/* Kâğıtlara basılan işler. Her biri bir kez 2D tuvale çizilir, sonra dokuya dönüşür. */
const RESIM = {}, bekleyen = [];
function DOKU(ad, veri) {
  const r = new Image();
  r.onload = () => { RESIM[ad] = r; bekleyen.forEach(f => f(ad)); };
  r.src = veri;
}

const BASKI = (() => {
  const F = '"Libre Franklin"', K = "#111", G = "#6b6b6b";
  const yaz = (c, boy, kal, aralik) => { c.font = `${kal} ${boy}px ${F}`; c.letterSpacing = (aralik || 0) + "px"; };
  const t = (c, s, x, y, yon) => { c.textAlign = yon || "left"; c.fillText(s, x, y); c.textAlign = "left"; };
  const cizgi = (c, x1, y1, x2, y2, k) => { c.lineWidth = k || 1.5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  function blok(c, metin, x, y, en, satir) {
    for (const par of metin.split("\n")) {
      let s = "";
      for (const k of par.split(" ")) {
        const d = s ? s + " " + k : k;
        if (s && c.measureText(d).width > en) { c.fillText(s, x, y); y += satir; s = k; } else s = d;
      }
      c.fillText(s, x, y); y += satir;
    }
    return y;
  }
  const baslik = (c, s, en, boy, x) => { c.fillStyle = K; yaz(c, boy || 50, 700, -(boy || 50) * .016); return blok(c, s, x || 40, 48 + (boy || 50) * .86, en, (boy || 50) * 1.1); };

  // Kesim çizgileri, merkez işareti ve dört renk kontrol parçası: iki tekrarın arasında durur
  function pay(c, W, y, h, not) {
    const m = y + h / 2; c.strokeStyle = K; c.fillStyle = K;
    for (const yy of [y + 12, y + h - 12]) { cizgi(c, 4, yy, 18, yy, 1.2); cizgi(c, W - 18, yy, W - 4, yy, 1.2); }
    cizgi(c, W / 2 - 13, m, W / 2 + 13, m, 1.2); cizgi(c, W / 2, m - 13, W / 2, m + 13, 1.2); c.beginPath(); c.arc(W / 2, m, 7.5, 0, 7); c.stroke();
    ["#009ee0", "#e2007a", "#ffe500", "#1d1d1b"].forEach((r, i) => { c.fillStyle = r; c.fillRect(W - 112 + i * 22, m - 9, 18, 18); });
    c.fillStyle = K; yaz(c, 17, 400); if (not) t(c, not, 24, m + 6);
  }
  const site = (ad, adres) => ({
    W: 816, gerek: [ad], H: () => 24 + RESIM[ad].height + 72,
    ciz(c) { c.drawImage(RESIM[ad], 24, 24); pay(c, 816, 24 + RESIM[ad].height, 72, adres); }
  });

  /* Projelerin depolarından alınan gerçek veriler */
  // Karışıklık matrisleri: sınıf, eğitim örneği, doğru bulunan, kaçan, yanlış alarm
  const MATRIS = [["DR", 376, 107, 17, 29], ["MH", 317, 80, 24, 20], ["ODC", 282, 51, 40, 35], ["TSLN", 186, 36, 17, 29], ["DN", 138, 19, 27, 30], ["MYA", 101, 19, 13, 1], ["ARMD", 100, 24, 7, 18], ["BRVO", 73, 17, 6, 5], ["ODP", 65, 6, 18, 1], ["ODE", 58, 13, 4, 2]];
  const UC = [
    ["/auth", "POST /register|POST /verify-email|POST /login|POST /forgot-password|POST /reset-password"],
    ["/user", "GET /dashboard|POST /change-password|POST /update-profile|POST /upload-profile-photo|POST /request-unlock|POST /verify-unlock|POST /delete-account"],
    ["/admin/users", "GET /|GET /{userId}|PUT /{userId}|DELETE /{userId}|POST /{userId}/assign-role|DELETE /{userId}/remove-role"],
    ["/admin/roles", "GET /|GET /{roleId}|POST /|PUT /{roleId}|DELETE /{roleId}|GET /permissions|POST /permissions|DELETE /permissions/{permissionId}|POST /{roleId}/assign-permission|DELETE /{roleId}/remove-permission"]
  ];
  const SONUC = [["Ödeme sözü verdi", "PROMISED_TO_PAY"], ["Ödediğini söyledi", "CLAIMED_PAYMENT"], ["Bir kısmını ödedi", "PARTIAL_PAYMENT"], ["Faturaya itiraz etti", "DISPUTED_INVOICE"], ["Geri aranmak istedi", "WANTS_CALLBACK"], ["Ödemeyi reddetti", "REFUSED_TO_PAY"], ["Yanlış numara", "WRONG_NUMBER"], ["Cevap vermedi", "NO_ANSWER"], ["Belli değil", "UNKNOWN"]];
  const KAYIT = [
    ["Yönetici hareketleri", "AdminActivityLog", "yönetici, işlem, kaynak, sonuç, IP adresi, tarih"],
    ["Hatalı girişler", "AuthenticationErrorLog", "hata türü, denenen hesap, adres, IP adresi, tarih"],
    ["Hassas adreslere erişim", "SensitiveEndpointAccessLog", "önem derecesi, rol, adres, yanıt kodu, okundu mu, tarih"],
    ["Kullanım", "UserUsage", "dönem, fatura sayısı, arama sayısı, SMS sayısı"]
  ];
  const BULTEN = "1-1-Barcelona-Juventus-1.3-2.15-3.2-1.45-1.65|1-2-Arsenal-PSG-1.55-1.95-2.1-1.22-2.13|1-3-Benfica-Inter-2.21-2.43-1.13-2.31-1.34|1-4-Real Madrid-Napoli-1.32-1.12-1.43-1.76-1.87|1-5-Bayern Munih-Kopenhag-2.45-1.14-2.34-1.14-1.64|1-6-Man. City-Porto-1.34-2.32-1.34-1.43-1.32|1-7-Atletico Mad.-Milan-2.32-2.43-2.53-1.42-2.45|1-8-Adana DS-Dortmund-2.42-2.45-1.22-1.86-1.56|1-9-Fenerbahçe-RB Liepzig-2.12-1.35-1.43-1.43-1.83|1-10-Galatasaray-Molde-2.0-2.24-1.31-1.64-1.69|1-11-Trabzonspor-Celtic-1.31-1.56-1.88-1.33-1.45|1-12-Lazio-Giresunspor-1.43-1.23-2.87-1.53-1.35|1-13-Sevilla-RB Salzburg-2.24-1.54-2.86-1.24-1.43|1-14-Feyenoord-Union Berlin-1.78-1.24-2.68-2.35-2.97|1-15-Man. Utd.-Ajax-1.38-2.74-1.45-1.99-2.45|1-16-Sakaryaspor-Kocaelispor-1.14-2.01-1.31-3.15-1.45";
  const AVX = String.raw`// iki piksel  fark
__m256i diff = _mm256_subs_epu8(refVec, testVec);  // 8-bit fark
__m256i sq = _mm256_maddubs_epi16(diff, diff);  // farkların kareleri
__m256i sum = _mm256_madd_epi16(sq, _mm256_set1_epi16(1));  // toplam farki hesaplama

alignas(32) int result[8];  // sonuc dizi tanimalama
_mm256_store_si256(reinterpret_cast<__m256i*>(result), sum);

for (int i = 0; i < 8; ++i) total += result[i];
count += 8;`;
  // main.sql: tablo, sütunlar, konum (kutu genişliği 250)
  const SEMA = {
    Sport_Branch: [40, 210, "sport_ID, sport_name"], League: [40, 420, "league_ID, sport_ID, season, league_name"], Fixture: [40, 720, "fixture_ID, league_ID, season, week_total"],
    Team: [375, 420, "team_ID, league_ID, team_name, point, ranking, matches_played, matches_won, matches_lost, matches_draw"], Matches: [375, 890, "match_ID, home_team_ID, away_team_ID, league_ID, match_date, start_time, week_num, home_score, away_score, match_situation, match_result"],
    Player: [710, 420, "player_ID, team_ID, player_name, player_last_name, birthdate, jersey_num, position"], Match_Detail: [710, 890, "detail_ID, match_ID, total_score, total_foul, home_foul, away_foul, yellow_card, red_card, home_goal, away_goal"],
    Fav_Teams: [710, 1350, "fav_ID, person_ID, team_ID, team_name"], Person: [375, 1420, "person_ID, username, password, email"], Users: [40, 1290, "person_ID, is_active"], Admins: [40, 1500, "person_ID, is_super_admin"]
  };

  return {
    ad: {
      W: 800, H: () => 1500,
      ciz(c) {
        c.fillStyle = K; yaz(c, 100, 600, -3.4); const b = 100 * 706 / c.measureText("Buğrahan").width;
        yaz(c, b, 600, -.034 * b); let y = 60 + b * .74;
        for (const s of ["Ahmet", "Buğrahan", "Çınar"]) { t(c, s, 40, y); y += b * .97; }
        yaz(c, 45, 600, -.5); t(c, "Full stack developer", 46, y - b * .97 + 88);
        yaz(c, 34, 400); y = blok(c, "Sunucu tarafında Java Spring Boot, ASP.NET Core ve FastAPI, arayüzde React, Next.js ve TypeScript kullanıyorum. Şu an Tempo Bilişim’de kendi yazdığım ERP üzerinde çalışıyorum.", 46, y - b * .97 + 160, 690, 47);
        yaz(c, 34, 600); this.bag = [];
        for (const [s, h] of [["ahmetbugrahancinarr@gmail.com", "mailto:ahmetbugrahancinarr@gmail.com"], ["github.com/BugraCinar", "https://github.com/BugraCinar"], ["linkedin.com/in/ahmetbugrahancinar", "https://www.linkedin.com/in/ahmetbugrahancinar"]]) { y += s[0] === "a" ? 26 : 50; t(c, s, 46, y); this.bag.push([s, h, 46, y - 34, c.measureText(s).width, 46]); }
      }
    },
    bos: { W: 512, H: () => 1400, ciz(c) { pay(c, 512, 40, 72, ""); } },
    son: { W: 1400, H: () => 1260, ciz(c) { pay(c, 1400, 0, 72, "Ahmet Buğrahan Çınar"); } },
    kahvecizade: site("kahvecizade", "kahvecizade.bayessoft.com.tr"),
    tempo: site("tempo", "www.tempobilisim.com"),
    "tempo-erp": site("tempo-erp", "www.tempobilisim.com/tempo-erp"),
    genuine: site("genuine", "genuine.bayessoft.com.tr"),
    metek: site("metek", "metekmakina.com"),
    navigasyon: {
      W: 720, gerek: ["kat-plani"], H: () => 1660,
      ciz(c) {
        const y = baslik(c, "Mühendislik Fakültesi, 1. kat", 640, 46);
        c.save(); c.beginPath(); c.rect(36, y - 10, 648, 1510); c.clip(); c.translate(684, y - 10); c.rotate(Math.PI / 2);
        c.drawImage(RESIM["kat-plani"], 170, 10, 1520, 740, 0, 0, 1330, 648); c.restore();
        c.fillStyle = K; yaz(c, 25, 400); blok(c, "B1’den B15’e kadar olan kutular beacon’lar. Haritada 18 piksel bir metre.", 40, y + 1364, 640, 34);
      }
    },
    retina: {
      W: 760, H: () => 1500,
      ciz(c) {
        let y = baslik(c, "En çok örneği olan 10 sınıf, 640 test fotoğrafı", 680, 46) + 22; const x0 = 170, k = 3.05;
        yaz(c, 22, 400); let x = 40; c.strokeStyle = K;
        for (const [s, i] of [["bulunan", 0], ["kaçan", 1], ["yanlış alarm", 2]]) { kutu(x, y - 18, 34, 20, i); c.fillStyle = K; t(c, s, x + 44, y); x += 62 + c.measureText(s).width + 26; }
        function kutu(x, y, w, h, i) { c.lineWidth = 2; if (!i) { c.fillStyle = K; c.fillRect(x, y, w, h); } else if (i === 1) c.strokeRect(x + 1, y + 1, Math.max(w - 2, 1), h - 2); else { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let q = -h; q < w; q += 7) cizgi(c, x + q, y + h, x + q + h, y, 2); c.restore(); } }
        y += 46;
        for (const [ad, n, tp, fn, fp] of MATRIS) {
          cizgi(c, 40, y, 720, y, 1); c.fillStyle = K; yaz(c, 32, 700); t(c, ad, 40, y + 46); yaz(c, 20, 400); c.fillStyle = G; t(c, n + " örnek", 40, y + 78);
          let x = x0; [tp, fn, fp].forEach((v, i) => { const w = Math.max(v * k, 4); kutu(x, y + 22, w, 38, i); c.fillStyle = K; yaz(c, 21, 600); if (v * k > 14 || i !== 2) t(c, String(v), x, y + 86); else t(c, String(v), x + 6, y + 86); x += Math.max(w + 6, 36); }); y += 114;
        }
        cizgi(c, 40, y, 720, y, 1);
      }
    },
    kamera: {
      W: 700, gerek: ["kamera-1", "kamera-2", "kamera-3"], H: () => 1560,
      ciz(c) {
        let y = baslik(c, "Benzerlik testinin üç görüntüsü", 620, 46) + 4;
        [["Mücevher yerinde", "Referansla benzerlik en az 99 olmalı."], ["Mücevher alınmış", "Benzerlik en az 10 puan düşmeli."], ["Mücevher bozulmuş", "Benzerlik en az 3 puan düşmeli."]].forEach(([a, b], i) => {
          c.drawImage(RESIM["kamera-" + (i + 1)], 40, y, 620, 347); c.fillStyle = K; yaz(c, 27, 700); t(c, a, 40, y + 386); yaz(c, 25, 400); t(c, b, 40, y + 420); y += 464;
        });
      }
    },
    stadyum: {
      W: 1000, H: () => 1700,
      ciz(c) {
        baslik(c, "Tablolar ve aralarındaki bağlar", 900, 56); c.strokeStyle = K; c.lineJoin = "miter";
        const yol = p => { c.lineWidth = 2; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); const [x, y] = p.at(-1); c.fillStyle = K; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); };
        yol([[165, 420], [165, 322]]); yol([[165, 720], [165, 596]]); yol([[375, 490], [290, 490]]); yol([[710, 490], [625, 490]]); yol([[500, 890], [500, 766]]); yol([[375, 1040], [330, 1040], [330, 560], [290, 560]]); yol([[710, 960], [625, 960]]);
        yol([[960, 1420], [980, 1420], [980, 800], [668, 800], [668, 560], [625, 560]]); yol([[710, 1490], [625, 1490]]); yol([[290, 1350], [330, 1350], [330, 1480], [375, 1480]]); yol([[290, 1560], [375, 1560]]);
        for (const [ad, [x, y, s]] of Object.entries(SEMA)) {
          const a = s.split(", "), h = 56 + a.length * 32; c.fillStyle = "#fff"; c.fillRect(x, y, 250, h); c.lineWidth = 2; c.strokeRect(x, y, 250, h); cizgi(c, x, y + 44, x + 250, y + 44, 2);
          c.fillStyle = K; yaz(c, 25, 700); t(c, ad, x + 12, y + 32); a.forEach((q, i) => { yaz(c, 22, i ? 400 : 600); t(c, q, x + 12, y + 74 + i * 32); });
        }
      }
    },
    rbac: {
      W: 700, H: () => 1540,
      ciz(c) {
        let y = baslik(c, "/api/v1 altındaki adresler", 620, 46) + 16;
        for (const [g, s] of UC) { c.fillStyle = K; yaz(c, 29, 700); t(c, g, 40, y); y += 14; c.strokeStyle = K; cizgi(c, 40, y, 660, y, 1.5); y += 34;
          for (const q of s.split("|")) { const i = q.indexOf(" "); yaz(c, 25, 400); c.fillStyle = G; t(c, q.slice(0, i), 40, y); c.fillStyle = K; t(c, q.slice(i + 1), 160, y); y += 37; } y += 32; }
      }
    },
    tahsilat: {
      W: 660, H: () => 1010,
      ciz(c) {
        let y = baslik(c, "Bir arama dokuz şekilde bitebiliyor", 580, 50) + 6; c.strokeStyle = K;
        for (const [a, b] of SONUC) { cizgi(c, 40, y, 620, y, 1); c.fillStyle = K; yaz(c, 32, 600, -.2); t(c, a, 40, y + 43); yaz(c, 20, 400); c.fillStyle = G; t(c, b, 40, y + 71); y += 90; } cizgi(c, 40, y, 620, y, 1);
      }
    },
    "tahsilat-panel": {
      W: 600, H: () => 990,
      ciz(c) {
        let y = baslik(c, "Panelde okunan dört kayıt", 520, 50) + 6; c.strokeStyle = K;
        for (const [a, b, d] of KAYIT) { cizgi(c, 40, y, 560, y, 1.5); c.fillStyle = K; yaz(c, 32, 700, -.3); t(c, a, 40, y + 46); yaz(c, 20, 400); c.fillStyle = G; t(c, b, 40, y + 76); c.fillStyle = K; yaz(c, 25, 400); blok(c, d, 40, y + 118, 520, 33); y += 200; }
      }
    },
    kumas: {
      W: 940, H: () => 1240,
      ciz(c) {
        let y = baslik(c, "Dört sürümün çalışma süresi", 860, 60) + 20;
        [["Sürüm 1", 456.01, "7 dakika 36 saniye"], ["Sürüm 2", 309.55, "5 dakika 10 saniye"], ["Sürüm 3", 68.72, "1 dakika 9 saniye"], ["Sürüm 4", 7.94, "7,9 saniye"]].forEach(([a, s, b]) => { c.fillStyle = K; yaz(c, 32, 700); t(c, a, 40, y + 26); yaz(c, 32, 400); t(c, b, 190, y + 26); c.fillRect(40, y + 44, 860 * s / 456.01, 44); y += 132; });
        yaz(c, 30, 700); t(c, "Dördüncü sürümün iç döngüsü", 40, y + 34); y += 86; c.font = '400 16.6px "Cousine"'; c.letterSpacing = "0px"; for (const s of AVX.split("\n")) { t(c, s, 40, y); y += 30; }
      }
    },
    otopark: {
      W: 760, H: () => 1000,
      ciz(c) {
        let y = baslik(c, "Birinci kat dolu, cip ikinci kata", 680, 50) + 24; c.strokeStyle = K;
        [["1. kat", 10], ["2. kat", 0]].forEach(([a, dolu], k) => {
          c.fillStyle = K; yaz(c, 30, 700); t(c, a, 40, y); y += 22; c.lineWidth = 2;
          for (let i = 0; i < 10; i++) { const x = 40 + i * 68; c.strokeRect(x, y, 68, 150); if (i < dolu) { c.fillStyle = K; c.fillRect(x + 9, y + 9, 50, 132); } c.fillStyle = G; yaz(c, 21, 400); t(c, String(i + 1), x + 34, y + 180, "center"); }
          if (k) { c.fillStyle = K; c.fillRect(49, y + 9, 118, 132); c.fillStyle = "#fff"; c.save(); c.translate(108, y + 75); yaz(c, 21, 700, -.3); t(c, "01-BGR-01", 0, 8, "center"); c.restore(); }
          y += 244;
        });
        y += 8; for (const [a, n] of [["Otomobil", 1], ["Cip", 2], ["Kamyon", 4]]) { c.strokeStyle = K; cizgi(c, 40, y - 34, 720, y - 34, 1); c.fillStyle = K; yaz(c, 29, 400); t(c, a, 40, y + 4); for (let i = 0; i < n; i++) c.fillRect(300 + i * 40, y - 22, 34, 34); t(c, n + " yer", 720, y + 4, "right"); y += 68; }
      }
    },
    bahis: {
      W: 760, H: () => 1010,
      ciz(c) {
        let y = baslik(c, "Şampiyonlar Ligi bülteni", 680, 50) + 40; c.strokeStyle = K; yaz(c, 19, 400); c.fillStyle = G;
        const S = [452, 521, 590, 655, 720]; ["Ev", "Ber.", "Dep.", "3,5 alt", "3,5 üst"].forEach((s, i) => t(c, s, S[i], y - 14, "right")); cizgi(c, 40, y, 720, y, 1.5); y += 38;
        for (const s of BULTEN.split("|")) { const p = s.split("-"); c.fillStyle = K; yaz(c, 24, 600, -.2); t(c, p[2] + ", " + p[3], 40, y, "left"); yaz(c, 24, 400); p.slice(4).forEach((o, i) => t(c, (+o).toFixed(2).replace(".", ","), S[i], y, "right")); y += 49; }
      }
    },
    hastane: {
      W: 560, H: () => 1180,
      ciz(c) {
        let y = baslik(c, "Hastanede acil durum kodları", 480, 50) + 10;
        [["Mavi kod", "Kalbi ya da solunumu duran hasta", "#1257a8"], ["Beyaz kod", "Çalışana yönelik şiddet", "#fff"], ["Pembe kod", "Bebek ya da çocuk kaçırma", "#ee86ab"], ["Kırmızı kod", "Yangın", "#cf2a27"]].forEach(([a, b, r]) => { c.fillStyle = r; c.fillRect(40, y, 480, 124); if (r === "#fff") { c.strokeStyle = K; c.lineWidth = 2; c.strokeRect(41, y + 1, 478, 122); } c.fillStyle = K; yaz(c, 34, 700, -.4); t(c, a, 40, y + 166); yaz(c, 26, 400); t(c, b, 40, y + 202); y += 248; });
      }
    },
    isaret: {
      W: 560, H: () => 860,
      ciz(c) { c.fillStyle = K; yaz(c, 74, 600, -1.8); const y = blok(c, "İşaret dilinden konuşmaya, konuşmadan işaret diline", 40, 116, 490, 82); yaz(c, 30, 400); blok(c, "Teknofest fikir şampiyonu", 42, y + 30, 480, 40); }
    }
  };
})();

function bas(ad, ust, olcek) {
  const b = BASKI[ad]; let W = b.W, H = Math.round(b.H()), k = olcek || 1;
  if (ust && H > ust) k = ust / H;
  const t = document.createElement("canvas"); t.width = Math.round(W * k); t.height = Math.round(H * k);
  const c = t.getContext("2d"); c.imageSmoothingQuality = "high"; c.fillStyle = "#fff"; c.fillRect(0, 0, t.width, t.height); c.scale(k, k); b.ciz(c);
  return t;
}
