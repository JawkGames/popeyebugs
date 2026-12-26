# Popeye Bugs 0.03

Paket `com.jawk.popeyebugs`. Ekran dikey, 720 × 1280. Hedef yaş 13+. AdMob içerik derecesi T.

## Oyun

Yön tuşları veya WASD ile hareket et. Boşluk tuşuyla ateş et. O tam ekranı, P duraklatmayı açıp kapatır. Telefonda sol çubuğu sürüklerken sağ düğmeye basılı tut. Ayarlardan otomatik ateşi seçebilirsin.

Her zincirin başı kendi yolunu seçer. Parlak halkalı böcekler güç bırakır. Mor kafataslı bir engele yaklaşan baş aşağı dalar. Dört isabet engeli kaldırır. Alt bölgedeki hasarlı engeller dalga sonunda onarılır ve puan kazandırır.

Üç canla başlarsın. 12.000 puanda bir ek can alırsın. Her oyunda bir kez ödülle devam edebilirsin. Her üç dalgada geçiş reklamı fırsatı vardır; iki geçiş arası en az 110 s, ödüllüden sonra 60 s sessiz süre korunur. Dalga sonu ödülü toplanan altını ve dalga bonusunu ikiye katlar.

Bahçe, iskele, fener ve yağmurlu tarla beşer dalgada değişir. Kraliçe yavru bırakır, kabuklu ana zırhıyla saldırır, mekanik böcek tarama yapar. Üçlü boss döngüsü 15 dalgada tekrarlanır; dalga sayısı sınırsız, şef canı, zincir uzunluğu/hızı ve takviye sayısı dengeli üst sınırda kalır. Aynı anda en çok beş başlangıç zinciri vardır. Her birinde en fazla 27 böcek bulunur. Bölünmeler ek başlar oluşturabilir.

## Derleme

```sh
npm ci
node scripts/hazirla.js www
node scripts/hazirla.js config
npx cap add android
node scripts/hazirla.js android
npx cap sync android
cd android
./gradlew :app:assembleDebug :app:bundleRelease
```

JDK 21 ve Android SDK 36 kullan. Mevcut Android projesinde cap add adımını atla. Üretim imzası için iş akışındaki UPLOAD_KEYSTORE_BASE64 ve UPLOAD_KEY_PASSWORD sırları gerekir. Anahtarsız derleme imzasız AAB üretir. Test APK’sında reklamlar simüle edilir.

## Sürüm notları

- 0.02: Dalış yapan sinek artık başı aşağıda, oyuncuya doğru bakarak iner (`foes.fly.face`, sprite yönü düşman tablosundan).

- 0.03: Popeye Road / Marble / Popeye 1929 örneklerinden esinlenen canlı çizgi film arayüzü. Geliştirilmiş üç kademeli ses, 16 dilde açılır dil listesi, parlak renkli oyun düğmeleri, daha belirgin çift dokunmatik kontrol, canlı seçili Popeye kostümüyle ana menü, sayfalı dalga haritası.
- Her dalga tohumlu dizilim, 1-15 özgün zincir düzeni korunarak sonrası farklı giriş ve zamanlama. Sonsuz kademeli dalgalar, boss ve düşman hızı/sağlık üst sınırları, sınırlı takviye; dalga tamamlanınca en yüksek açılan dalga saklanır, yeni oyun veya eski dalgalar seçilebilir. İlk kayıtlar (altın, rekor, kıyafet, beceri) korunur.
- İki yeni saydam ImageGen sprite seti: 3 yeni tam kostüm × 4 poz, 9 arayüz ikonu. Önceki renkler dahil 6 kostüm. Altın veya isteğe bağlı ödüllü reklamla kostüm/beceri ilerlemesi; 6 kalıcı beceri (atış, kalkan, can, süre, mıknatıs, başlangıç ıspanağı). Günlük şans sandığı 1 ücretsiz + 6 isteğe bağlı ödüllü açım. Dalga sonunda 3 güç seçeneğinden biri ücretsiz sonraki dalgaya taşınır, ayrı bir isteğe bağlı ödüllüyle belirtilen ikinci güç açılır; duraklatmada dalga başına +5 sn ıspanak. Altın ×2 ve devam korunur.
- AdMob kimlikleri korunur; UMP izin olmadan gerçek reklam isteği yok, ödül kazanım olayı olmadan ödül yok, kapatma tek başına ödül vermez. Web/debug reklam simülasyonu açıkça etiketli ve iptal edilebilir. Arka planda/görünmezken, reklamdayken ses ve oyun durur. AAB/APK veya mağaza işlemi yapılmadı; gerçek cihaz ve üretim reklamı kullanıcı kontrolünde.
