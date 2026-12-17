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
- Sesler `js/sound.js` içinde Web Audio ile üretilir; ses dosyası ve müzik kullanılmaz.
- Hadisler `js/hadis.js` içinde, anlamı korunarak sadeleştirilmiş; kaynak olarak sadece eser adı yazılır.

## Plan

- 40 günde bir yeni içerik paketi (fikirler: deniz kıyısı, kiraz bahçesi, ateş böcekleri, mevsimler, yeni bir küçük ada/ay).
- Paketlerle birlikte yeni sesler.
