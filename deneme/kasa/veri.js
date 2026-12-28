/* Olgular taslak/data.js içindeki portfolio.tr'den. Pano içerikleri (yetkiler, trigger, süreler, bülten,
   sonuç kodları, SHA-256) projelerin GitHub depolarındaki gerçek dosyalardan alındı.
   en, boy: panonun kasadaki ölçüsü, en büyük panoya göre. */
var PROJELER = [
  { id: "kahvecizade", ad: "Kahvecizade E-Ticaret Sitesi", serit: ["#93a04a", "#171a08"], en: 1, boy: 1, uzun: 3499,
    yazi: ["Kahvecizade kuruyemiş, kahve ve lokum satıyor. Vitrini, yönetim panelini ve arkadaki Java servisini ben yazdım.",
      "Ürünler gramla satılıyor; ürün seçeneklerini ve stok rezervasyonunu buna göre kurdum. Kupon, kargo ve iade de aynı serviste.",
      "Ödeme iyzico formundan geçiyor, kart bilgisi sisteme hiç girmiyor. Yönetici girişinde iki adımlı doğrulama zorunlu.",
      "Ön yüz Next.js, arka taraf Java 21 ve Spring Boot, veritabanı PostgreSQL."],
    not: "Sitenin ana sayfası.", site: "https://kahvecizade.bayessoft.com.tr" },
  { id: "tempo", ad: "Tempo Bilişim Kurumsal Web Sitesi", serit: ["#e4560f", "#1b0c04"], en: .985, boy: .985, uzun: 6315,
    yazi: ["Tempo Bilişim, İstanbul'da Mikro Yazılım'ın yetkili satıcısı. 25 sayfalık siteyi ASP.NET Core MVC ile yazdım.",
      "Bir yazıyı ya da görseli değiştirmek için sayfada üstüne tıklamak yetiyor. Değişiklik beğenilmezse geçmişten geri alınıyor. Teklif formundan gelen talepler de panele düşüyor, oradan e-postayla yanıtlanıyor."],
    not: "Sitenin ana sayfası.", site: "https://www.tempobilisim.com" },
  { id: "genuine", ad: "Genuine Machinery Kurumsal Web Sitesi", serit: ["#0b3478", "#ffffff"], en: 1, boy: 1, uzun: 4494,
    yazi: ["Genuine Machinery, Çin'in Foshan şehrinde alüminyum ekstrüzyon presi üretiyor. Siteyi İngilizce ve Çince hazırladım; ürün kataloğu, teknik tablolar, mühendislik ve referans sayfaları iki dilde de var.",
      "Ürünleri, görselleri, yazıları ve gelen talepleri yöneten paneli Node.js ve Express ile yazdım. Site Docker ve Coolify üzerinde yayında."],
    not: "Sitenin ana sayfası.", site: "https://genuine.bayessoft.com.tr" },
  { id: "metek", ad: "Metek Makina Kurumsal Web Platformu", serit: ["#b7242c", "#ffffff"], en: .97, boy: .97, uzun: 2075,
    yazi: ["Metek Makina'nın çok dilli sitesi. Ürün kataloğunu, teknik yazıları, yönetim panelini ve teklif formunu Next.js ve Payload CMS ile yaptım, veriler PostgreSQL'de.",
      "Arama motoru doğru dildeki sayfayı bulsun diye canonical, hreflang, site haritası ve yapılandırılmış veri ekledim. Görseller Cloudflare R2'de duruyor ve CDN üzerinden geliyor."],
    not: "Sitenin ana sayfası.", site: "https://metekmakina.com" },
  { id: "rbac", ad: "User and Role Management System (RBAC)", serit: ["#f4f4f1", "#17338f"], en: .95, boy: .98,
    yazi: ["Kimin neyi görebileceğini ve değiştirebileceğini yöneten bir Spring Boot servisi. Roller sabit değil; yeni bir rol açıp yetkilerini tek tek seçebiliyorsun.",
      "Giriş JWT ile yapılıyor. Peş peşe yanlış şifre denemelerine karşı koruma, e-posta doğrulama ve şifre sıfırlama da içinde. Ön yüzü yazacak kişi için Swagger dokümanı hazır."],
    not: "Solda yetkiler, sağda her yetkinin açtığı adresler.", kod: "https://github.com/BugraCinar/UserRoleManagement" },
  { id: "navigasyon", ad: "Indoor Navigation System Backend", serit: ["#00796c", "#ffffff"], en: 1, boy: .965,
    yazi: ["Bina içinde nerede olduğunu BLE beacon'lardan hesaplayan bir backend.",
      "Beacon'lardan gelen sinyal gücünü (RSSI) uzaklığa çeviriyorum, trilaterasyonla konumu buluyorum ve WebSocket ile anlık gönderiyorum. Hızlı kurulup denensin diye H2 ve Docker kullandım. Dili Java."],
    not: "Projedeki kat planı. B ile başlayan kutular beacon'lar.", kod: "https://github.com/BugraCinar/Navigation-Backend" },
  { id: "kamera", ad: "Blockchain Security Camera Platform", serit: ["#2b2119", "#e2c480"], en: .98, boy: .95,
    yazi: ["Kamera görüntüsünün sonradan değiştirilip değiştirilmediği anlaşılsın diye her görüntünün özetini alıp kendi yazdığım PoW zincirine kaydeden bir sistem. Java ile yazdım.",
      "Görüntü işleme ve özet alma işi worker'lara dağılıyor. Worker'lar ana düğümle çift yönlü WebSocket üzerinden konuşuyor. Zincir uzunluğu, ağın durumu ve madencilik yönetim uçlarından izleniyor."],
    not: "Projenin deneme fotoğraflarından biri: yastık yerinde, Kaşıkçı Elması yok. Altında dosyanın SHA-256 özeti.", kod: "https://github.com/BugraCinar/BLOCKCHAINSECURITYCAM" },
  { id: "retina", ad: "Retinal Disease Classifier", serit: ["#08306b", "#ffffff"], en: .95, boy: 1,
    yazi: ["Göz dibi fotoğrafında 43 ayrı retina durumunu arayan bir model. ConvNeXt-Tiny'yi PyTorch ile bu iş için yeniden eğittim.",
      "Zor tarafı veri dengesizliğiydi: bazı durumların örneği çok az. Bunun için Focal Loss ve Weighted Random Sampler kullandım. Testte doğruluk yüzde 98,5 çıktı."],
    not: "Her hastalık için ayrı hata matrisi. Koyu kareler, hastalığın olmadığı ve modelin de yok dediği gözler.", kod: "https://github.com/Enesfreigthinus/retinal-disease-classifier" },
  { id: "hastane", ad: "Hospital Emergency Call & Information System", serit: ["#1763ad", "#ffffff"], en: 1, boy: .96,
    yazi: ["Kanuni Sultan Süleyman Hastanesi için acil renk kodu ve hemşire çağrı sistemi. Backend'ini Java ve Spring Boot ile yazdım.",
      "Çağrılar Android TV bilgi ekranlarına ve personelin mobil cihazlarına anlık bildirim olarak gidiyor."],
    not: "Hastanenin ekranlarını gösteremediğim için panoya sistemin adını bastım." },
  { id: "tahsilat", ad: "Tahsilat Agent Backend", serit: ["#efcf56", "#1c1a10"], en: .92, boy: .985,
    yazi: ["KOBİ'lerin faturalarını tahsil etmek için borçluyu arayan yapay zekâ uygulamasının backend'i. Kullanıcı faturalarını yüklüyor, arama ve tahsilat süreci buradan yürüyor.",
      "Fatura, arama ve arama analizi ayrı kayıtlarda tutuluyor. Kimlik doğrulamada Argon2 var, üstüne salt ve pepper ekledim. Java ile yazılmış bir REST API."],
    not: "Bir aramanın bitebileceği sonuçlar, koddaki InvoiceCallOutcome listesinden.", kod: "https://github.com/BugraCinar/tahsilat-backend" },
  { id: "tahsilat-panel", ad: "Tahsilat Agent Admin Panel", serit: ["#e59aa0", "#24090c"], en: 1, boy: .97,
    yazi: ["Tahsilat Agent'ın yönetim paneli. Kullanıcılar, faturalar, arama analizleri ve hareket kayıtları buradan izleniyor. React ve TypeScript ile kurdum.",
      "Hatalı girişler, hassas adreslere erişim ve kullanım miktarı için ayrı ekranlar planladım."],
    not: "Panelin izlediği üç kayıt türü ve alanları." },
  { id: "kumas", ad: "Fabric Defect Detection System", serit: ["#e9e7e1", "#1b1b1b"], en: .97, boy: .95,
    yazi: ["Kumaş fotoğraflarında hata arayan bir C++ programı, Ubuntu'da çalışıyor.",
      "Asıl uğraştığım kısım hızdı. İlk sürüm 7 dakika 36 saniye sürüyordu, dördüncüsü 8 saniyede bitiriyor. Üçüncü sürümde thread'lere geçtim, dördüncüde görselleri ikili PPM'den okudum."],
    not: "Süreler depodaki time raporlarından. 2, 3 ve 4. sürüm -O3 ile derlendi.", kod: "https://github.com/BugraCinar/Fabric_Defect_Detection" },
  { id: "isaret", ad: "Sign Language to Speech", serit: ["#d8432b", "#ffffff"], en: .94, boy: .985,
    yazi: ["İşaret dilini konuşmaya, konuşmayı da işaret diline çevirmeyi hedefleyen bir proje. Canlı videoda el ve vücut noktalarını bulup hareketleri inceliyorum.",
      "Teknofest'te fikir şampiyonluğu kazandı."],
    not: "Pano iki taraftan okunuyor, karşılıklı duran iki kişi için." },
  { id: "otopark", ad: "Garage Management System", serit: ["#54585a", "#ffffff"], en: 1, boy: .97,
    yazi: ["Stajda Java ve MySQL ile yazdığım otopark backend'i. Araç kayıtlarını ve park yerlerinin durumunu tutuyor.",
      "Truck yan yana dört boş yer istiyor. O katta yoksa öbür kata bakılıyor. Bu mantık için unit test yazdım."],
    not: "İki kat, her katta on yer. Car 1, Jeep 2, Truck 4 yer kaplıyor.", kod: "https://github.com/BugraCinar/GarageManagement" },
  { id: "stadyum", ad: "Football Stats Management System", serit: ["#256b3a", "#ffffff"], en: .96, boy: 1,
    yazi: ["Lig, oyuncu, fikstür ve maç detaylarını tutan bir MySQL veritabanı.",
      "Bazı kurallar uygulamada değil, veritabanının içinde. İstatistikleri trigger'lar güncelliyor, panodaki trigger da adminlerin favori takım eklemesini engelliyor."],
    not: "Depodaki trigger'lardan biri.", kod: "https://github.com/BugraCinar/footballstats-sql" },
  { id: "bahis", ad: "Football Betting Application", serit: ["#cfcbbf", "#1b1b1b"], en: .72, boy: 1,
    yazi: ["Nesne yönelimli programlama projesi olarak yazdığım masaüstü bahis simülasyonu. Java ile yazıldı; kullanıcıları, maçları ve bahis geçmişini dosyadan okuyup dosyaya yazıyor."],
    not: "Uygulamadaki maç bülteni ve oranları.", kod: "https://github.com/BugraCinar/kaibet" }
];

function tablo(sinif, bas, satirlar) {
  return '<table class="' + sinif + '">' + (bas ? "<tr>" + bas.map(function (b) { return "<th>" + b + "</th>"; }).join("") + "</tr>" : "") +
    satirlar.map(function (s) { return "<tr>" + s.map(function (h) { return "<td>" + h + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
}
function resim(ad, dar) {
  return '<picture><source media="(max-width:700px)" srcset="img/' + (dar || ad + "-dar") + '.jpg"><img src="img/' + ad + '.jpg" alt="" draggable="false" decoding="sync"></picture>';
}
function kat(ad, yerler) {
  return '<div class="kat"><div>' + yerler.map(function (y) { return '<i style="flex:' + y[0] + ' 0 0">' + (y[1] || "") + "</i>"; }).join("") + "</div><b>" + ad + "</b></div>";
}
function kayit(ad, alanlar) { return "<div><b>" + ad.replace(/([a-z])([A-Z])/g, "$1<wbr>$2") + "</b>" + alanlar.split(" ").map(function (a) { return "<span>" + a + "</span>"; }).join("") + "</div>"; }

var PANO = {
  kahvecizade: resim("kahvecizade"),
  tempo: resim("tempo"),
  genuine: resim("genuine"),
  metek: resim("metek"),
  navigasyon: resim("plan"),
  retina: resim("retina"),
  kamera: resim("kamera", "kamera") + "<p>080141cc6b1153e494aaf0ac9b80a307<wbr>642e27944be7d59cff611e3859059466</p>",
  rbac: tablo("yetki", null, [
    ["ADMIN_VIEW_ROLES", "GET /roles<br>GET /roles/{roleId}"],
    ["ADMIN_CREATE_ROLE", "POST /roles"],
    ["ADMIN_EDIT_ROLE", "PUT /roles/{roleId}"],
    ["ADMIN_DELETE_ROLE", "DELETE /roles/{roleId}"],
    ["ADMIN_VIEW_PERMISSIONS", "GET /roles/permissions"],
    ["ADMIN_CREATE_PERMISSION", "POST /roles/permissions"],
    ["ADMIN_DELETE_PERMISSION", "DELETE /roles/permissions/{permissionId}"],
    ["ADMIN_VIEW_ALL_USERS", "GET /users<br>GET /users/{userId}"],
    ["ADMIN_EDIT_USER", "PUT /users/{userId}"],
    ["ADMIN_DELETE_USER", "DELETE /users/{userId}"],
    ["ADMIN_ASSIGN_ROLE", "POST /users/{userId}/assign-role"]]),
  hastane: "<div class='levha'><p class='dev'>Acil renk kodu<br>ve hemşire çağrı</p><p class='alt'>Kanuni Sultan Süleyman Hastanesi</p></div>",
  tahsilat: "<p class='kodlar'>PROMISED_TO_PAY<br>CLAIMED_PAYMENT<br>PARTIAL_PAYMENT<br>DISPUTED_INVOICE<br>WANTS_CALLBACK<br>REFUSED_TO_PAY<br>WRONG_NUMBER<br>NO_ANSWER<br>UNKNOWN</p>",
  "tahsilat-panel": "<div class='kayitlar'>" +
    kayit("AuthenticationErrorLog", "errorType user role attemptedIdentifier ipAddress userAgent endpoint httpMethod errorMessage attemptedAction createdAt") +
    kayit("SensitiveEndpointAccessLog", "severity user role identifier ipAddress userAgent endpoint httpMethod endpointCategory description responseStatus emailAlertSent isRead createdAt") +
    kayit("UserUsage", "user period invoiceCount callCount smsCount updatedAt") + "</div>",
  kumas: "<div class='sure'>" + [["1. sürüm", "7 dk 36 sn", 100], ["2. sürüm", "5 dk 10 sn", 67.9], ["3. sürüm", "1 dk 9 sn", 15.07], ["4. sürüm", "8 sn", 1.74]].map(function (s) {
      return "<div><i style='--o:" + s[2] + "'></i><p><b>" + s[1] + "</b>" + s[0] + "</p></div>"; }).join("") + "</div>",
  isaret: "<p class='dev'>İşaret dilini<br>konuşmaya</p><p class='dev ters'>konuşmayı<br>işaret diline</p>",
  otopark: "<div class='katlar'>" + kat("Kat 1", [[4, "Truck"], [2, "Jeep"], [1, "Car"], [1, "Car"], [1], [1]]) + kat("Kat 2", [[1, "Car"], [2, "Jeep"], [2, "Jeep"], [1], [4, "Truck"]]) + "</div>",
  stadyum: "<p class='sql'>CREATE TRIGGER before_fav_teams_insert<br>BEFORE INSERT ON Fav_Teams<br>FOR EACH ROW<br>BEGIN<br><s></s>DECLARE admin_check INT;<br><s></s>SELECT COUNT(*) INTO admin_check<br><s></s>FROM Admins WHERE person_ID = NEW.person_ID;<br><s></s>IF admin_check &gt; 0 THEN<br><s></s><s></s>SIGNAL SQLSTATE '45000'<br><s></s><s></s>SET MESSAGE_TEXT =<br><s></s><s></s>'Adminler favori takım ekleyemez.';<br><s></s>END IF;<br>END //</p>",
  bahis: tablo("bulten", ["", "Maç", "1", "X", "2", "Alt", "Üst"], [
    ["1", "Barcelona - Juventus", "1,30", "2,15", "3,20", "1,45", "1,65"],
    ["2", "Arsenal - PSG", "1,55", "1,95", "2,10", "1,22", "2,13"],
    ["3", "Benfica - Inter", "2,21", "2,43", "1,13", "2,31", "1,34"],
    ["4", "Real Madrid - Napoli", "1,32", "1,12", "1,43", "1,76", "1,87"],
    ["6", "Man. City - Porto", "1,34", "2,32", "1,34", "1,43", "1,32"],
    ["7", "Atletico Mad. - Milan", "2,32", "2,43", "2,53", "1,42", "2,45"],
    ["8", "Adana DS - Dortmund", "2,42", "2,45", "1,22", "1,86", "1,56"],
    ["10", "Galatasaray - Molde", "2,00", "2,24", "1,31", "1,64", "1,69"],
    ["11", "Trabzonspor - Celtic", "1,31", "1,56", "1,88", "1,33", "1,45"],
    ["12", "Lazio - Giresunspor", "1,43", "1,23", "2,87", "1,53", "1,35"],
    ["13", "Sevilla - RB Salzburg", "2,24", "1,54", "2,86", "1,24", "1,43"],
    ["14", "Feyenoord - Union Berlin", "1,78", "1,24", "2,68", "2,35", "2,97"],
    ["15", "Man. Utd. - Ajax", "1,38", "2,74", "1,45", "1,99", "2,45"],
    ["16", "Sakaryaspor - Kocaelispor", "1,14", "2,01", "1,31", "3,15", "1,45"]])
};

var ISLER = [
  { rol: "Full Stack Developer", yer: "Tempo Bilişim", tarih: "Kasım 2026'dan beri",
    yazi: "Kendi geliştirdiğim Tempo ERP üzerinde çalışıyorum. ASP.NET Core MVC ile yazdım, Mikro ile veri alışverişi yapıyor. Şirketlere özel, kullandıkları ERP ve muhasebe programıyla uyumlu yazılımlar da geliştiriyorum." },
  { rol: "Bilgisayar Mühendisi", yer: "Sarıçam Belediyesi", tarih: "Ağustos - Kasım 2026",
    yazi: "Vezneler için sıra sistemi yazdım: numara veren kiosk, sesli anons yapan ekran, personel ekranı ve yönetim paneli. Tahsilat aramaları için Java ile ayrı bir sistem kurdum, dijital ikiz projesinde de çalıştım." },
  { rol: "Full Stack Developer, proje bazlı", yer: "Özbilim", tarih: "Haziran - Temmuz 2026",
    yazi: "Teknik servis, servis fişi ve planlı bakımı tek yerden yöneten şirket portalında bir ay çalıştım. Dinamo ERP, Planner, Teams ve SharePoint bağlantılarını ve AI Teknik Servis'in Java backend'ini geliştirdim." },
  { rol: "Java Backend Developer Student", yer: "Tam Finans", tarih: "Şubat - Haziran 2026",
    yazi: "Tahsilat Agent'ın sesli arama, SMS hatırlatma ve raporlama API'lerini, CivardaBul'un konum ve mesajlaşma modüllerini, Halleder Quiz Game'in de puanlama tarafını geliştirdim." },
  { rol: "Java Backend Developer Intern", yer: "Kafein Technology Solutions", tarih: "Temmuz - Ağustos 2025",
    yazi: "Vodafone Vepaş ekibinde Java Spring Boot, REST API ve WebSocket ile çalıştım. Kasadaki otopark, rol yönetimi ve güvenlik kamerası projelerini bu stajda geliştirdim." },
  { rol: "Java Backend Developer Student", yer: "Kanuni Sultan Süleyman Hastanesi", tarih: "Mart 2024 - Şubat 2026",
    yazi: "Hasta ve personel mobil uygulamalarının backend'inde çalıştım: acil renk kodu, hemşire çağrı ve personel koordinasyonu. Bina içi navigasyon ve kurum içi mesajlaşma da bu işin parçasıydı." }
];
