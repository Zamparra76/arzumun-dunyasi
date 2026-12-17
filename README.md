# Arzum'un Dünyası

Her kılınan vakitle büyüyen, uzayda süzülen minik bir low-poly gezegen. iPhone'da Safari ile açılıp **Paylaş → Ana Ekrana Ekle** denince uygulama gibi çalışır, internet olmadan da açılır.

## Nasıl çalışır

- Her vakit 1 **nur** eder. Belirli nurlarda gezegende yeni şeyler açılır (vaha, orman, göl, dağlar, hayvanlar…).
- 200 nur (5 vakitle 40 gün) sonunda gökkuşağı çıkar. Sonrasında her 15 nurda bir küçük sürpriz eklenmeye devam eder.
- Her gün bir hadis kartı açılır (40 günlük döngü).
- Üstteki seri rozetine dokununca **takvim** açılır: her gün kılınan vakit kadar dolan halkalar, 5/5 günlere yıldız, seri ve en uzun seri. Geçmiş günler takvimden düzenlenebilir.
- Kayıtlar sadece telefonda durur. **Ayarlar → Yedekleme** bölümünden yedek alınıp geri yüklenebilir. Sesler de Ayarlar'dan açılıp kapanır.
- Adresin sonuna `#deneme` eklenirse Ayarlar'da günleri ileri saran deneme araçları görünür.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `js/stages.js` | Açılacak her şey ve sonsuz sürpriz havuzu. Yeni paket buraya eklenir |
| `js/models.js` | Low-poly modeller |
| `js/planet.js` | Gezegen yüzeyi ve biyomlar |
| `js/hadis.js` | 40 günlük hadis kartları |
| `js/sound.js` | Kodla üretilen sesler |
| `js/space.js` | Uzay arka planı |
| `js/state.js`, `js/backup.js` | Kayıtlar, seri ve yedekleme |
| `js/calendar.js` | Takvim |
| `js/ui.js`, `js/main.js` | Ekran ve ana döngü |
| `sw.js` | İnternetsiz çalışma |

## Güncelleme

Dosyaları değiştirdikten sonra `sw.js` içindeki `VERSION`'ı ve `js/main.js` içindeki sürüm yazısını bir artır (`v2` → `v3`) ve gönder. Telefon bir sonraki açılışta yeni sürümü alır.

3D için [three.js](https://threejs.org) r128 (MIT lisansı) kullanılır, `vendor/` klasöründedir.
