# Hukuki ve veri gizliliği denetimi – 18 Aralık 2026

Bu bir hukuk danışmanlığı değildir. Aşağıdaki değerlendirmeler resmi kaynaklara ve sağlayıcıların kendi belgelerine dayanıyor. Kesin karar için bir avukata (Almanya/AB için DSGVO, Türkiye için KVKK) danışın.

## 1. Yapılan düzeltmeler

| Konu | Önce | Şimdi |
|---|---|---|
| IP hash açıklaması | "Geri hesaplanamaz" (doğrulanamayan iddia) | "Gizli anahtarlı HMAC-SHA-256, takma ad (pseudonym), anonim değil, kişisel veri gibi ele alınır" |
| IP hash tekniği | SHA-256(IP + gizli değer), fotoğrafla birlikte süresiz | HMAC-SHA-256, 24 saat sonra otomatik silinir (yükleme sınırı 1 saat) |
| Onay kaydı | Yok | Her fotoğrafla `consentVersion` (metin sürümü) kaydedilir. Onay zamanı = yükleme zamanı (`createdAt`) |
| Yayındaki Ingrid fotoğrafı | IP hash duruyordu | IP hash silindi. Onay kutusu ilk sürümden (24.11.2026) beri zorunluydu, ama metin sürümü kaydedilmemişti (boş) |
| Hosting metni | "Supabase (USA)" | Proje konumu Frankfurt (eu-central-1). Sağlayıcıların DPA/SCC bilgisi ve üçüncü ülke erişimi yazıldı |
| Sunucu logları | Süre yoktu | Vercel'de tarifeye göre 1 gün – en çok 30 gün |
| Google Analytics | Süre yoktu | Olay verisi en çok 14 ay |
| Çerezler / TDDDG | Yoktu | § 25 TDDDG dayanakları, CMP çerezleri (FCCDCF, FCNEC), onay öncesi IP aktarımı açıkça yazıldı |
| AdSense | Kısa metin | Çerez, cihaz kimliği, IP, web beacon, üçüncü taraf reklam sağlayıcıları, kişiselleştirilmemiş reklam, resmi bağlantı (`policies.google.com/technologies/partner-sites?hl=de`) |
| Awin | "Rıza veya meşru menfaat" karışık | Teknik işleyiş: tıklayınca awin1.com üzerinden yönlendirme. Sitede tıklamadan önce çerez/veri yok. Hukuki dayanak iddiası sadeleştirildi. Tarif sayfasındaki dipnota Datenschutz bağlantısı eklendi |
| E-posta | Genel | Gmail (Google) üzerinden, ABD dahil işlenir. Silme ölçütü: soru bitince |
| Yedekler | Yoktu | Supabase günlük yedekleri 7 gün. Bilgisayardaki yerel yedekler ayrıca belirtildi |
| Kontakt sayfası | "E-posta veya Facebook yorumu" | Önce formdan yükleme, alternatif e-posta/Facebook mesajı. Form dışı yolda metadata temizliği vaat edilmiyor |

Değişmeyenler: Impressum (aşağıdaki karar noktası), çerez sistemi, AdSense kodu, ads.txt, tarifler, adresler, görseller.

## 2. Yapılan testler

Test ortamı (ayrı `test` şeması) ve canlı siteyle yapıldı:
- EXIF/GPS temizliği: GPS'li fotoğraf yüklendi, kayıtlı dosyada EXIF/XMP/ICC yok.
- Onay kutusu zorunlu: kutusuz yükleme sunucuda reddedildi.
- Onay kaydı: fotoğrafla birlikte `consentVersion=2026-12-17-v1` kaydedildi.
- IP hash: yüklemede 24 karakterlik HMAC, 25 saat sonra bir sonraki işlemde `null` oldu.
- 90 gün: 95 günlük bekleyen fotoğraf silindi, 30 günlük bekleyen ve onaylı olanlar kaldı.
- Onaysız fotoğraflar herkese açık değil: sayfa sorguları yalnızca `status=approved` gösteriyor, test sayfasında bekleyen adlar yok.
- Cron adresi anahtarsız 401 veriyor.
- CMP (Türkiye'den, statik): Funding Choices betiği 200 ve 22 KB, `googlefcPresent` çerçevesi var, AB bölgeleri için `denied` varsayılanı ve `wait_for_update: 500` var, "Cookie-Einstellungen" düğmesi hatasız çalışıyor, kendi sunucumuz çerez set etmiyor, ads.txt doğru.
- Affiliate kutusu: "Anzeige" etiketi, `rel="sponsored nofollow noopener"`, dipnot ve Datenschutz bağlantısı var. 3 tarifte, hepsi awin1.com.

Yapılamayan test: AB'de Kabul / Reddet / Onayı geri çekme akışı. Google'ın iletişim kutusu yalnızca AEA/Birleşik Krallık/İsviçre IP'lerinde çıkıyor, Türkiye'den görünmüyor. Bunu siz Almanya'ya VPN ile deneyin:
1. Çerezleri silin, siteyi açın. Kutu çıkmalı.
2. "Reddet" deyin. Tarayıcıda `_ga` ve `_ga_*` çerezi OLMAMALI (yalnızca FCCDCF ve FCNEC olabilir).
3. Sayfa altından "Cookie-Einstellungen" ile kutuyu tekrar açıp "Kabul" deyin. `_ga` çerezi oluşmalı.
4. Tekrar açıp onayı geri çekin. Çerezler artık güncellenmemeli.
Sonucu bana yazarsanız doğrularım.

## 3. Sizin karar vermeniz gereken hukuki konular

1. **AB temsilcisi (DSGVO Madde 27)** – Büyük ihtimalle gerekli. Siz AB dışındasınız, site Almanca ve Almanya'ya yönelik, Analytics/AdSense davranış izliyor (Madde 3/2). Madde 27/2 istisnası (arada sırada işleme) sürekli çerez izlemesi için pek uygun değil. Temsilci atanmadı ve metinde atanmış gibi yazılmadı. Çözüm: AB'de bir kişi veya ücretli temsilci hizmeti, ya da AB'de Analytics/reklamı kapatmak.
2. **§ 18 Abs. 2 MStV (Impressum)** – Bu hüküm "journalistisch-redaktionell gestaltete" telemedya için geçerli. Tarif ve Küchenwissen sitesinin buna girip girmediği belirsiz. Girerse, sorumlu kişinin Almanya'da sürekli ikameti olmalı (Satz 3). Siz Türkiye'de olduğunuz için kendinizi sorumlu gösteremezsiniz. Sahte adres eklenmedi. Impressum aynen duruyor. § 5 DDG atfı güncel (DDG, Mayıs 2024'te TMG'nin yerini aldı). Avukata sorun.
3. **§ 5 DDG: ikinci iletişim yolu** – Impressum'da yalnızca e-posta var. AB Adalet Divanı (C-298/07) hızlı iletişim için e-postaya ek olarak ikinci bir yol (ör. iletişim formu veya telefon) bekliyor. Ek yol eklenmesi tavsiye edilir.
4. **Consent Mode: Basic mi Advanced mı** – Şu an fiilen Advanced: Google betikleri onaydan önce yükleniyor, IP adresi Google'a gidiyor ve çerezsiz sinyaller gönderilebiliyor. Alman denetim kurumları bunu eleştiriyor. Basic'e geçmek için (1) AdSense → Gizlilik ve mesajlaşma → Avrupa düzenlemeleri mesajı → ayarlarda Basic seçin, (2) kodda gtag ve adsbygoogle yüklemesini onaya bağlamak gerekir. AdSense incelemesi sürerken ve AB akışını test edemezken bu kodlara dokunmadım. VPN testinden sonra yapabilirim.
5. **Awin çerezi (karar verildi: gizlendi)** – Kutular 18.12.2026'da gizlendi (`SHOW_AFFILIATE = false`, `src/app/rezepte/[slug]/page.tsx`). Ürün verisi veritabanında duruyor, geri açmak için değeri `true` yapmak yeterli. Datenschutz bölümü 8 "şu an affiliate bağlantısı yok" diye kısaldı. Geri açmadan önce onay sorununu çözün. Arka plan: Awin'in yayıncı şartları, takip çerezi için ziyaretçiden onay alınmasını istiyor (Awin GDPR Annex 2.2; eRecht24 de aynısını söylüyor). Google'ın onay kutusu Awin'i kapsamıyor. 3 tarifte etkili. Seçenekler: kutuları kaldırmak, ek bir onay katmanı eklemek, riski kabul etmek.
6. **KVKK (Türkiye)** – Veri sorumlusu olarak Türkiye'desiniz. Madde 10 (aydınlatma) ve Madde 11 (haklar) için Türkçe metin gerekebilir. Madde 9: Haziran 2024'ten (7499 sayılı Kanun) beri yurt dışı aktarımda açık rıza tek başına dayanak değil. Standart sözleşme imzalanıp 5 iş günü içinde Kurum'a bildirilmeli (Vercel, Supabase, Google için). Bu sağlayıcıların Türk standart sözleşmesini imzalayıp imzalamadığını doğrulayamadım. VERBİS'ten muafiyet büyük ihtimalle var (küçük işletme) ama emin değilim. KVKK avukatına sorun.
7. **Sözleşmeler (sizin yapmanız gerekenler)** – Vercel ve Supabase DPA'larının hesabınızda kabul edildiğini kontrol edin (Supabase: Legal / DPA sayfası; Vercel: DPA koşullara dahil, Pro planda). Google Analytics'te "Veri İşleme Koşulları"nı kabul edin (Yönetici → Hesap ayarları). Gmail kişisel hesabı için DPA yok; Google Workspace düşünün.
8. **GA4 saklama süresi** – Yönetici → Veri ayarları → Veri saklama bölümünde 2 ay seçin (varsayılan 2 ay, en çok 14). Metin "en çok 14 ay" diyor, ikisiyle de uyumlu.
9. **E-posta saklama süresi** – "Soru bitince silinir" yazıyor. Somut süre (ör. 12 ay) isterseniz söyleyin, yazarım. Siz uyguladığınız sürece.
10. **Onaylanmamış fotoğraf dosyaları** – Listede ve haritada görünmüyor, ama dosya herkese açık depoda, tahmin edilemez adla duruyor. Tam gizlilik için özel depo ve geçici bağlantı gerekir. İsterseniz yaparım.
11. **Yerel yedekler** – Bilgisayarınızdaki `scripts/new-recipes/backup-*.json` dosyalarında Ingrid'in adı ve yorumu var. Eskilerini silin.
12. **E-posta/Facebook ile gelen fotoğraflar** – EXIF otomatik temizlenmiyor. Yayınlamadan önce formdan yükleyin veya yönetim panelinden geçirin.
13. **Impressum'daki "Türkei" adresi** – Almanya'dan ulaşım (postal) için sorun olabilir, ama sahte adres eklenmedi.

## 4. Kaynaklar

- [MStV § 18](https://www.gesetze-bayern.de/Content/Document/MStV-18)
- [Vercel – DPF sertifikası](https://vercel.com/kb/guide/is-vercel-certified-under-dpf), [Vercel DPA](https://vercel.com/legal/dpa.md), [Vercel günlük süreleri](https://vercel.com/docs/observability/limits-and-pricing)
- [Supabase DPA](https://supabase.com/legal/customer-resources/data-processing-addendum), [Supabase yedekleri](https://supabase.com/docs/guides/platform/backups)
- [Google sertifikalı CMP ve Consent Mode](https://support.google.com/adsense/answer/13554116)
- [Awin ve çerez onayı](https://www.awin.com/us/legal/gdpr-eprivacy-awin), [eRecht24 Awin](https://www.e-recht24.de/dsg/12613-awin.html)
- [KVKK standart sözleşme bildirimi](https://www.kvkk.gov.tr/Icerik/8043/Standart-Sozlesme-Bildirim-Modulu-Hakkinda-Kamuoyu-Duyurusu)

## 5. Teknik not

Veritabanı bağlantı havuzu (pgbouncer), başka oturumdan kalan `search_path` değerini taşıyabiliyor. Bu yüzden yeni sütun betiği (`scripts/audit/db-add-consent-column.js`) şemayı her zaman açıkça (`--schema=public`) alıyor. Prisma'nın kendi sorguları şema adını yazdığı için site etkilenmedi.

---

# 2. tur (18.12.2026, kararlarınıza göre)

## A. Yapılanlar
1. **Almanca iletişim formu** (`/kontakt`): Telefon yok. Alanlar: ad (isteğe bağlı), e-posta, mesaj. Spam koruması: gizli tuzak alan, en az 3 saniye doldurma süresi, saatte 3 mesaj sınırı (IP için gizli anahtarlı takma ad, 24 saat sonra silinir), en çok 2 bağlantı, uzunluk sınırları. Üçüncü taraf CAPTCHA yok, çerez yok. Mesajlar veritabanında (yeni `ContactMessage` tablosu, RLS açık), 90 gün sonra otomatik silinir. Yönetim paneli: `/admin/messages` ("✉ Kontaktformular"). Datenschutz bölüm 10 ve Impressum güncellendi (Impressum'a "Kontaktformular" satırı eklendi, bu §5 DDG'deki ikinci iletişim yolu içindir).
2. **Awin:** Üç tarifteki kutular gizli (`SHOW_AFFILIATE = false`). Tarifler ve ürün verisi duruyor. Başka yerde awin bağlantısı yok.
3. **Basic Consent Mode (yalnızca Google Analytics, isteğe bağlı anahtar):** Adresin sonuna `?consentbasic=1` eklenince gtag.js ancak Analytics izni verilirse yüklenir; izin geri çekilince `_ga` çerezleri silinir. Normal ziyaretçiler için hiçbir şey değişmedi (varsayılan Advanced aynen devam ediyor). AdSense kodu ve CMP betiği dokunulmadı.
4. **Veri azaltma:** Analytics'te Google Signals ve reklam kişiselleştirme kapatıldı. Sunucu günlüğüne SQL sorguları artık yazılmıyor. Kontaktformular IP takma adı 24 saatte siliniyor. Yerel yedekler artık kişisel veri içermiyor (`backup-recipes.js`).
5. **Yedek:** Yeni yedek `scripts/new-recipes/backup-recipes-1797577553690.json` (294 tarif, kişisel veri yok). Geri yükleme testi: 294/294, 0 fark. Eski yedekler için temizleme planı: `scripts/audit/backup-cleanup-plan.md` (hiçbir şey silinmedi).
6. **Impressum:** Sahte temsilci, adres veya hukuki bilgi eklenmedi.

## B. Testler
- **İletişim formu (test şeması):** tuzak alan dolu → kayıt yok; çok hızlı gönderim, geçersiz e-posta, çok kısa mesaj, 3 bağlantı → reddedildi; geçerli → kaydedildi; 4. mesaj → sınır (429); 25 saatlik kayıttan IP takma adı silindi; 95 günlük kayıt silindi; `/kontakt` formu gösteriyor.
- **Basic Consent Mode (yerel, simüle edilmiş onay):** onaydan önce gtag.js yok ve `_ga` yok; "Reddet" sonrası yok; "Kabul" sonrası gtag.js yüklendi ve `_ga` oluştu; "Geri çek" sonrası `_ga` çerezleri silindi. Varsayılan mod (parametresiz) eskisi gibi hemen yüklüyor.
- **Sayfalar:** Ana sayfa, Datenschutz, Kontakt, Impressum, tarifler, Wochenplan, Küchenwissen ve sitemap 200 veriyor.
- **CMP önizleme:** `https://goldene-rezepte.com/?fc=alwaysshow&fctype=gdpr` ile denendi. **Onay kutusu görünmedi.** Sayfada Google'ın `googlefcInactive` çerçevesi var ve `getConsentStatus()` 0 (bilinmiyor) dönüyor. Yani Google çerez mesajını bu sitede şu an "etkin değil" gösteriyor. Bu, AdSense'te aylardır 0 görüntülenme görmenizle uyumlu. Sebebi hesap tarafında olabilir (mesajın yayın durumu, hedefleme veya site eşleşmesi). AdSense hesabınıza oturum açık değildi, bu yüzden oradan bakamadım.

## C. Karar bekleyenler
1. **CMP neden etkin değil?** AdSense → Gizlilik ve mesajlaşma → "Avrupa düzenlemeleri" mesajının durumuna, hedeflenen ülkelere ve sitenin `goldene-rezepte.com` olarak eklendiğine bakın. Bunu çözmeden Basic Consent Mode'a geçmeyin. Çünkü şu an Google "etkin değil" diyor ve Basic modda Analytics hiç yüklenmez (herkes için veri kaybı).
2. **Basic Consent Mode varsayılan olsun mu?** Yukarıdaki sorun çözülüp AB'de (VPN ile) Kabul/Reddet/Geri çekme akışı gerçek kutuyla denenince karar verin. Hazır anahtar: `?consentbasic=1`.
3. Önceki turdaki maddeler (AB temsilcisi, § 18 MStV, KVKK, GA4 saklama süresi) geçerli.

## D. Hesap sahibinin yapacakları (sağlayıcı ve sözleşme işleri)
- **Vercel:** Plan: Pro (hesap ekranında "Pro" etiketi görünüyor). Vercel DPA'sı AB Standart Sözleşme Maddelerini ve EU-US Data Privacy Framework sertifikasını içeriyor. **Türkiye'ye özel KVKK standart sözleşmesi hakkında Vercel'in herhangi bir yayını bulamadım.** Vercel'e yazıp Türk standart sözleşmesini (Modül 2: veri sorumlusu → veri işleyen) imzalayıp imzalamayacağını sorun. Bazı barındırıcılar (örnek: Railway) müşteri şablonunu imzalamayı reddediyor.
- **Supabase:** Plan: Pro (siz ödediniz). DPA'sı AB SCC'lerini (Karar 2021/914) içeriyor, proje Frankfurt'ta. **KVKK standart sözleşmesi hakkında Supabase belgesi bulamadım.** Aynı soruyu Supabase'e yazın.
- **Google (Analytics, AdSense, Gmail):** Analytics'te Veri İşleme Koşullarını kabul edin. KVKK için Google'ın standart sözleşme yaklaşımını Google'a sorun.
- Bunların hiçbirini ben imzalamadım ve ücretli abonelik başlatmadım.
- KVKK m.9: Standart sözleşme imzalandıktan sonra 5 iş günü içinde Kurum'a bildirilmelidir. Sağlayıcılar imzalamazsa seçenekler sınırlıdır: bir KVKK avukatına danışın.
- **AdSense:** Çerez mesajının durumunu kontrol edin (C1).
- **E-posta bildirimi yok:** Kontaktformular mesajları için e-posta bildirimi gönderilmiyor (yeni hesap/sözleşme gerektirirdi). `/admin/messages` sayfasına zaman zaman bakın. İsterseniz sonra bildirimli bir e-posta servisi ekleriz.
- **Yedekler:** `backup-cleanup-plan.md` içindeki adımları onaylayın.
- **Test şeması:** İş bitince `test` şeması silinecek (içinde Ingrid'in satırının kopyası var).

## E. Kaynaklar (2. tur)
- [KVKK standart sözleşmeler](https://kvkk.gov.tr/Icerik/7991/Standard-Contracts)
- [KVKK standart sözleşme bildirim modülü](https://www.kvkk.gov.tr/Icerik/8043/Standart-Sozlesme-Bildirim-Modulu-Hakkinda-Kamuoyu-Duyurusu)
- [Vercel DPA](https://vercel.com/legal/dpa.md), [Vercel DPF](https://vercel.com/kb/guide/is-vercel-certified-under-dpf)
- [Supabase DPA](https://supabase.com/legal/customer-resources/data-processing-addendum)
- [Railway: KVKK sözleşmesini imzalamıyor (örnek)](https://station.railway.com/feedback/turkish-kvkk-standard-contract-cross-bo-332347a8)
