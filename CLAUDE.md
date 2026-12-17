# Arzum'un Dünyası — proje notları

Eşim Arzum için yapılan, namaz takibine dayalı tatlı bir PWA. Her kılınan vakit 1 "nur" eder; nur biriktikçe uzayda süzülen low-poly minik gezegende yeni şeyler açılır.

- Canlı adres: https://zamparra76.github.io/arzumun-dunyasi/ (GitHub Pages, `main` dalının kökü)
- Depo: https://github.com/Zamparra76/arzumun-dunyasi
- Arayüz dili Türkçe; kod yorumları da Türkçe.
- Derleme adımı yok: düz HTML + ES modülleri. three.js r128 `vendor/three.min.js` içinde (global `THREE`).

## Yerelde çalıştırma

```
python -m http.server 8080 --bind 127.0.0.1
```
Sonra http://127.0.0.1:8080/#deneme (deneme araçları Ayarlar içinde görünür). `.claude/launch.json` aynı sunucuyu tanımlar.

## Kurallar

- **Her yayında sürümü artır:** `sw.js` içindeki `VERSION` ve `js/main.js` içindeki `$('ver').textContent` aynı olmalı (`v2` → `v3`). Yoksa telefon eski sürümü göstermeye devam eder.
- Yeni dosya eklenirse `sw.js` içindeki `FILES` listesine de ekle.
- Kayıt biçimi (`state.js`, localStorage anahtarı `minik-gezegen.v1`) değişmemeli; değişirse eski kayıtları dönüştür. Yedek dosyaları da bu biçimdedir.
- Yeni içerik `js/stages.js` içine eklenir. Mevcut aşamaların `n` eşiklerini değiştirme, sonuna yeni eşiklerle ekle (açılmış şeyler kaybolmasın).
- "Sıradaki" ne açılacağı gösterilmez; her şey sürprizdir.
- Seri = 5/5 kılınan art arda günler; bugün bitmediyse seri dünden sayılır. Takvimden geçmiş günler düzenlenebilir.
- Sesler `js/sound.js` içinde Web Audio ile üretilir; ses dosyası ve müzik kullanılmaz.
- Hadisler `js/hadis.js` içinde, anlamı korunarak sadeleştirilmiş; kaynak olarak sadece eser adı yazılır.

## Plan

- 38 günde bir güncelleme: hem iyileştirmeler hem yeni içerik paketi (fikirler: deniz kıyısı, kiraz bahçesi, ateş böcekleri, mevsimler, yeni bir küçük ada/ay).
- Paketlerle birlikte yeni sesler.
- Hatırlatma: `.github/workflows/guncelleme-hatirlatici.yml` her gün çalışır; 2026-12-17'den itibaren 38'in katı olan günlerde "Güncelleme vakti" issue'su açıp Zamparra76'ya atar (GitHub mail gönderir). Bir güncelleme oturumu bu issue'yu kapatarak biter.
- GitHub, 60 gün hiç commit olmayan herkese açık depolarda zamanlanmış görevleri durdurur. Düzenli güncellemeler bunu önler; durursa depoda Actions sekmesinden yeniden etkinleştir.
