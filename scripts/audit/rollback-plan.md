# Geri-Dönüş Planı (Rollback) – Süre alanları + Küchenwissen blog

Prensip: Migration **yalnızca ekleme** yapar (11 yeni isteğe bağlı sütun + 2 yeni tablo). Mevcut tarif, görsel, URL ve süre verilerine dokunmaz. Bu yüzden eski kod yeni veritabanıyla, yeni kod da eski yedekle çalışabilir.

## Hazır olanlar (canlıya geçmeden önce)
- Yedek: `scripts/new-recipes/backup-before-times-*.json` (tüm tarifler + okur fotoğrafları, yeniden alınır)
- Önceki dağıtım: Vercel panelinde "Deployments" listesinde duruyor (tek tıkla geri alınır).
- Araçlar: `scripts/audit/db-migrate.js`, `rollback-plan.sql`, `restore-from-backup.js`.

## Senaryolar
| Sorun | Ne yapılır | Veri kaybı |
|---|---|---|
| Site hata veriyor / sayfa bozuk | Vercel → Deployments → önceki dağıtım → "Promote to Production" (≈1 dk). Veritabanı değişmeden kalabilir, eski kod çalışır. | Yok |
| Süreler yanlış görünüyor | `node --env-file=.env scripts/audit/db-migrate.js clear-times --schema=public --yes` → tüm yeni süre verileri silinir, eski prep/cook süreleri aynen gösterilir. İstenirse düzeltilmiş `times-final.json` ile `apply` yeniden çalışır. | Yok (yalnızca yeni süre alanları) |
| Blog sorunu | Yazıları yayından kaldır (panelde "Zurück zu Entwurf") ya da kodu geri al. Tablolar kalabilir. | Yok |
| Migration'ın tamamı geri alınacak | 1) `db-migrate.js export --schema=public` (yeni verileri JSON'a yedekler) 2) `db-migrate.js rollback --schema=public --yes` (yeni sütunları ve blog tablolarını kaldırır) 3) `db-migrate.js compare --schema=public --snap=<önceki snapshot>` (içerik aynı mı?) | Yalnızca yeni sütunlar/blog içeriği (export ile saklanır) |
| Felaket (tarifler bozuldu/silindi) | `restore-from-backup.js --file=<yedek> --schema=public --mode=missing --yes` (eksik satırları ekler) veya `--mode=full` (eski sütunları yedekle eşitler; yeni sütunlara dokunmaz) | Yedekten sonraki ziyaretçi sayaçları |

## Doğrulanan
- Kopya şemada (canlının birebir kopyası) migration + veri + rollback denendi: eski sütunların özet değerleri (hash) değişmedi, rollback sonrası 20 sütun / 294 tarif aynen geri geldi.
- Yedek, boş bir şemaya yüklendi: 294 tarif ve 1 okur fotoğrafı içerik olarak canlıyla birebir aynı (yalnızca `views`/`updatedAt` ziyaretçi sayaçları farklı).

## Canlıya geçiş sırası (yanlış sıra sayfaları bozar)
1. Taze yedek + snapshot → 2. Migration → 3. Karşılaştırma → 4. Süre verisi → 5. Karşılaştırma → 6. Kod yayını → 7. Canlı kontrol.
Kod, yeni sütunları okuduğu için migration'dan ÖNCE yayınlanmamalıdır.
