# Popeye Bugs 0.02

Paket `com.jawk.popeyebugs`. Ekran dikey, 720 × 1280. Hedef yaş 13+. AdMob içerik derecesi T.

## Oyun

Yön tuşları veya WASD ile hareket et. Boşluk tuşuyla ateş et. O tam ekranı, P duraklatmayı açıp kapatır. Telefonda sol çubuğu sürüklerken sağ düğmeye basılı tut. Ayarlardan otomatik ateşi seçebilirsin.

Her zincirin başı kendi yolunu seçer. Parlak halkalı böcekler güç bırakır. Mor kafataslı bir engele yaklaşan baş aşağı dalar. Dört isabet engeli kaldırır. Alt bölgedeki hasarlı engeller dalga sonunda onarılır ve puan kazandırır.

Üç canla başlarsın. 12.000 puanda bir ek can alırsın. Her oyunda bir kez ödülle devam edebilirsin. Her üç dalga geçişinde bir geçiş reklamı gösterilir. Dalga sonu ödülü toplanan altını ve dalga bonusunu ikiye katlar.

Bahçe, iskele, fener ve yağmurlu tarla beşer dalgada değişir. Kraliçe yavru bırakır, kabuklu ana zırhıyla saldırır, mekanik böcek tarama yapar. Üçlü boss döngüsü 15 dalgada tekrarlanır. Aynı anda en çok beş başlangıç zinciri vardır. Her birinde en fazla 27 böcek bulunur. Bölünmeler ek başlar oluşturabilir.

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
