# Yerel yedekler: kişisel veri envanteri ve temizleme planı (18.12.2026)

Bu dosya bir PLANDIR. Hiçbir dosya silinmedi.

## 1. Güncel, doğrulanmış yedek (kişisel veri YOK)

`scripts/new-recipes/backup-recipes-1797577553690.json`
- İçerik: 294 tarif (tüm sütunlar), blog tabloları (şu an boş). Okur fotoğrafı ve iletişim mesajı İÇERMEZ.
- Doğrulama (`backup-recipes.js verify`): geçici bir şemaya geri yüklendi, canlıyla satır satır karşılaştırıldı (views ve updatedAt sayaçları hariç): 294/294 tarif, 0 fark. Geçici şema silindi.
- Yeniden yapmak için: `node --env-file=.env scripts/audit/backup-recipes.js backup` ve ardından `verify --file=<dosya>`.

## 2. Kişisel veri içeren yerel dosyalar (Leserfoto: Ad, yorum, IP hash)

| Dosya | Tarih | Boyut | İçerik |
|---|---|---|---|
| `scripts/new-recipes/backup-overhaul-1797514885001.json` | 17.12. | 1,3 MB | 294 tarif + 1 okur fotoğrafı satırı (Ingrid: ad, yorum, eski IP hash) |
| `scripts/new-recipes/backup-before-times-1797518259074.json` | 17.12. | 1,3 MB | aynı |
| `scripts/new-recipes/backup-final-pre-migration-1797536181121.json` | 17.12. | 1,3 MB | aynı |
| scratchpad: `readerphoto-backup-before-consent-column.json` | 18.12. | küçük | yalnızca okur fotoğrafı tablosu (1 satır) |

Başka yerlerde bulunan kopyalar (envanter):
- Canlı veritabanı: Leserfoto tablosu (Ingrid, onaylı) ve Supabase'in günlük yedekleri (7 gün).
- Test şeması (`test`, aynı veritabanında): canlıdan kopyalanmış tarifler ve Ingrid'in satırı. Test işi bitince silinmeli.
- 198 eski `backup-*.json` (Ekim–Aralık): yalnızca tarif verisi, kişisel veri yok. Disk dolduruyor (yaklaşık 140 MB), gizlilik açısından sorun değil.
- 3 `snap-*.json` ve 1 `export-*.json`: yalnızca sayaçlar/süre verisi, kişisel veri yok.

## 3. Önerilen temizleme (siz onaylayınca)

Sıra önemli. Önce güvence, sonra silme:

1. Güncel yedeğin (bölüm 1) doğrulandığını teyit edin. Bu rapor onu doğruladı.
2. Üç Aralık yedeği için iki yol:
   - **A (önerilen):** `node scripts/audit/backup-recipes.js strip --file=<dosya>` ile her biri için okur fotoğrafı satırı olmayan kopya üretin (`*-ohne-personendaten.json`), sonra orijinal üç dosyayı silin. Tarif verisi aynen kalır, geçiş öncesi duruma dönme imkânı korunur.
   - **B:** Geçiş öncesi duruma dönme ihtimali kalmadıysa üç dosyayı doğrudan silin.
3. Scratchpad'deki `readerphoto-backup-before-consent-column.json` dosyasını silin (içerik zaten canlı veritabanında; IP hash eskiydi ve canlıdan silindi).
4. Test işi bitince test şemasını silin: `DROP SCHEMA test CASCADE` (yalnızca test kopyalarını içerir; canlı public şemasına dokunmaz).
5. Eski 198 yedekten son 5–10 tanesi hariç hepsini silmek isteğe bağlıdır (disk alanı).
6. Bundan sonra yerel yedekleri her zaman `backup-recipes.js backup` ile alın. Bu komut kişisel veri yazmaz.
7. Supabase'deki 7 günlük yedekler Supabase'in kendi ayarıdır, elle silinmez; 7 gün sonra kendiliğinden düşer.

Not: Kontaktformular mesajları (yeni) yerel yedeklere HİÇ yazılmıyor. Yalnızca veritabanında duruyor ve 90 gün sonra otomatik siliniyor.
