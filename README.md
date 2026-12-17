# Arzum'un Dünyası

Her kılınan vakitle büyüyen, uzayda süzülen minik bir low-poly gezegen. iPhone'da Safari ile açılıp **Paylaş → Ana Ekrana Ekle** denince uygulama gibi çalışır, internet olmadan da açılır.

## Nasıl çalışır

- Her vakit 1 **nur** eder. Belirli nurlarda gezegende yeni şeyler açılır (vaha, orman, göl, dağlar, hayvanlar…).
- 200 nur (5 vakitle 40 gün) sonunda gökkuşağı çıkar. Sonrasında her 15 nurda bir küçük sürpriz eklenir.
- Ardından birkaç günlük **geçiş dönemi** gelir (ateş böcekleri, dilek fenerleri; gökte yeni bir gezegen belirip gün gün yaklaşır) ve **Kiraz Gezegeni**'ne geçilir: deniz, deniz feneri, kuzu, balina, yel değirmeni, kiraz bahçesi… Eski gezegen gökte küçük bir top olarak kalır, dokununca ziyaret edilir.
- Yeni gezegenin başlangıcı ilk açılışta bir kez hesaplanır: en erken 260 nur; uygulamaya geç başlayan biri için o günden 25 nur (5 gün) sonra.
- Her gün bir hadis kartı açılır (40 günlük döngü).
- Üstteki seri rozetine dokununca **takvim** açılır: her gün kılınan vakit kadar dolan halkalar, 5/5 günlere yıldız, seri ve en uzun seri. Geçmiş günler takvimden düzenlenebilir.
- Kayıtlar sadece telefonda durur. **Ayarlar → Yedekleme** bölümünden yedek alınıp geri yüklenebilir. Sesler de Ayarlar'dan açılıp kapanır.
- Adresin sonuna `#deneme` eklenirse Ayarlar'da günleri ileri saran deneme araçları görünür.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `js/worlds.js` | Gezegenleri ve sıralamayı birleştirir: hangi nurda ne açılır |
| `js/stages.js`, `js/stages2.js` | 1. ve 2. gezegende açılacaklar, küçük sürpriz havuzları, geçiş dönemi |
| `js/models.js`, `js/models2.js` | Low-poly modeller |
| `js/planet.js` | Gezegen yapıcı (yüzey geometrisi, yumuşak geçişler) |
| `js/terrain1.js`, `js/terrain2.js` | Her gezegenin yüzeyi ve biyomları |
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
