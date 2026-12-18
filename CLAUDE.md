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
- Gezegenler: 0 = Yeşil Gezegen (`stages.js`, `terrain1.js`, `models.js`), 1 = Kiraz Gezegeni (`stages2.js`, `terrain2.js`, `models2.js`). `worlds.js` hepsini tek sıraya dizer.
- Kiraz Gezegeni'nin başlangıcı `S.w2` (nur) kayıtta; ilk açılışta `ensureW2` ile bir kez hesaplanır: `max(260, o anki nur + 25)`. Arzum v5'i açtığında 66 günü (≈330 nur) vardı, bu yüzden onda ≈355. Bunu sonradan değiştirme.
- `stages2.js` içindeki `n` yeni gezegenin başlangıcına göredir (yerel); `TRANSIT` içindeki `off` başlangıca göre eksi gün. 1. gezegenin küçük sürprizleri geçiş dönemi başlayınca (w2-25) durur.
- Aşama kimlikleri (`s0`, `b1`, `p2s0`, `p2b1`, `t0`, `w2`…) ve mevcut `n` eşikleri değişmemeli; yeni şeyleri sonuna yeni eşiklerle ekle (açılmış şeyler kaybolmasın). Üçüncü gezegen eklenecekse aynı kalıp: yeni terrain/stages/models dosyası + `worlds.js`'e ekle.
- Nesneler gezegene `place.js` `put()` ile konur; yükseklik nesnenin bağlı olduğu gezegenden (`planetOf`) okunur.
- "Sıradaki" ne açılacağı gösterilmez; her şey sürprizdir.
- Seri = 5/5 kılınan art arda günler; bugün bitmediyse seri dünden sayılır. Takvimden geçmiş günler düzenlenebilir.
- Sesler `js/sound.js` içinde Web Audio ile üretilir; ses dosyası ve müzik kullanılmaz.
- Günün sözü kartları `js/hadis.js` içinde. `HADIS` (Yeşil Gezegen) 40 ayet, 28. günü İnşirâh Sûresi'nin tamamı (Arzum bu sureyi çok seviyor); `HADIS2` (Kiraz Gezegeni, `S.h2` gününden sayılır) ilk gün "Allah güzeldir, güzelliği sever" hadisi, sonra 39 ayet. Ayetler kuran.diyanet.gov.tr mealiyle tek tek karşılaştırılıp sadeleştirildi; kaynak "Sure no/ayet no". Savaş, ceza, korkutma içeren ayet ve bağlamlar seçilmez (uygulamanın havası). `k: 'ayet'` olanlarda başlık "Günün ayeti". Yeni gezegen gelirse yeni bir 40'lık seri eklenir, öncekilerle tekrar etmemeli.

## Plan

- 38 günde bir güncelleme: hem iyileştirmeler hem yeni içerik paketi (kalan fikirler: mevsimler, kar yağışı, gece/gündüz, üçüncü gezegen).
- Paketlerle birlikte yeni sesler.
- Hatırlatma: `.github/workflows/guncelleme-hatirlatici.yml` her gün çalışır; 2026-12-17'den itibaren 38'in katı olan günlerde "Güncelleme vakti" issue'su açıp Zamparra76'ya atar (GitHub mail gönderir). Bir güncelleme oturumu bu issue'yu kapatarak biter.
- GitHub, 60 gün hiç commit olmayan herkese açık depolarda zamanlanmış görevleri durdurur. Düzenli güncellemeler bunu önler; durursa depoda Actions sekmesinden yeniden etkinleştir.
