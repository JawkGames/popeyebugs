import { LANGUAGES } from './languages.js';
import { read, save } from './save.js';
export { LANGUAGES };
// The title is invariant across all 16 locales.
export const gameTitle = 'Popeye Bugs';
const data = {
  en: 'Play|Wave|Pause|Resume|Menu|Game over|One more life|Wave clear|Best|Spinach|Language|Retry|Shop|Fire|Auto fire|Fire rate|Shield|Lives|Power duration|Settings',
  tr: 'Oyna|Dalga|Duraklat|Devam|Menü|Oyun bitti|Bir hak daha|Dalga tamam|Rekor|Ispanak|Dil|Tekrar|Dükkan|ATEŞ|Otomatik ateş|Atış hızı|Kalkan|Can|Güç süresi|Ayarlar',
  es: 'Jugar|Oleada|Pausa|Seguir|Menú|Fin|Una vida más|¡Superada!|Récord|Espinaca|Idioma|Reintentar|Tienda|Fuego|Disparo automático|Cadencia|Escudo|Vidas|Duración|Ajustes',
  fr: 'Jouer|Vague|Pause|Reprendre|Menu|Fin|Une vie de plus|Victoire !|Record|Épinards|Langue|Rejouer|Boutique|Tir|Tir automatique|Cadence|Bouclier|Vies|Durée|Réglages',
  de: 'Spielen|Welle|Pause|Weiter|Menü|Spielende|Noch ein Leben|Geschafft!|Rekord|Spinat|Sprache|Neustart|Laden|Feuer|Automatikfeuer|Feuerrate|Schild|Leben|Effektdauer|Optionen',
  pt: 'Jogar|Onda|Pausa|Voltar|Menu|Fim de jogo|Mais uma vida|Concluída!|Recorde|Espinafre|Idioma|Repetir|Loja|Atirar|Tiro automático|Cadência|Escudo|Vidas|Duração|Ajustes',
  ru: 'Играть|Волна|Пауза|Далее|Меню|Конец игры|Ещё жизнь|Победа!|Рекорд|Шпинат|Язык|Снова|Магазин|Огонь|Автоогонь|Скорострельность|Щит|Жизни|Длительность|Настройки',
  id: 'Main|Gelombang|Jeda|Lanjut|Menu|Tamat|Satu nyawa lagi|Berhasil!|Rekor|Bayam|Bahasa|Ulang|Toko|Tembak|Tembak otomatis|Laju tembak|Perisai|Nyawa|Durasi|Pengaturan',
  vi: 'Chơi|Đợt|Tạm dừng|Tiếp tục|Menu|Kết thúc|Thêm một mạng|Hoàn tất!|Kỷ lục|Cải bó xôi|Ngôn ngữ|Chơi lại|Cửa hàng|Bắn|Tự động bắn|Tốc độ bắn|Khiên|Mạng|Thời lượng|Cài đặt',
  ja: 'プレイ|ウェーブ|一時停止|再開|メニュー|ゲーム終了|もう一機|クリア！|最高|ほうれん草|言語|再挑戦|ショップ|発射|自動射撃|連射速度|シールド|残機|効果時間|設定',
  zh: '开始|波次|暂停|继续|菜单|游戏结束|再来一条命|过关！|最高分|菠菜|语言|重试|商店|射击|自动射击|射速|护盾|生命|持续时间|设置',
  ko: '시작|웨이브|일시 정지|계속|메뉴|게임 종료|목숨 추가|성공!|최고|시금치|언어|재시도|상점|발사|자동 사격|발사 속도|보호막|목숨|지속 시간|설정',
  hi: 'खेलें|लहर|विराम|जारी रखें|मेनू|खेल खत्म|एक और जीवन|सफल!|रिकॉर्ड|पालक|भाषा|फिर खेलें|दुकान|गोली|ऑटो फ़ायर|गोली की गति|ढाल|जीवन|शक्ति अवधि|सेटिंग्स',
  ar: 'العب|موجة|توقف|استئناف|القائمة|انتهت اللعبة|حياة إضافية|نجحت!|الأفضل|سبانخ|اللغة|إعادة|المتجر|إطلاق|إطلاق تلقائي|سرعة الإطلاق|درع|حياة|مدة القوة|الإعدادات',
  bn: 'খেলুন|ঢেউ|বিরতি|চালিয়ে যান|মেনু|খেলা শেষ|আরেকটি জীবন|সফল!|সেরা|পালং|ভাষা|আবার|দোকান|গুলি|স্বয়ংক্রিয় গুলি|গুলির গতি|ঢাল|জীবন|শক্তির সময়|সেটিংস',
  ur: 'کھیلیں|لہر|وقفہ|جاری رکھیں|مینو|کھیل ختم|ایک اور جان|کامیابی!|ریکارڈ|پالک|زبان|دوبارہ|دکان|فائر|خودکار فائر|فائر کی رفتار|ڈھال|جانیں|طاقت کا دورانیہ|ترتیبات',
};
let lang = read('lang', (globalThis.navigator?.language||'en').split('-')[0]);
export function select(k) {
  lang = k;
  save('lang', k);
}
export const t = (i) => (data[lang] || data.en).split('|')[i];

export const currentLanguage=()=>lang;
const keys=['outfits','skills','chest','watch','free','open','draws','prize','progress','nextPower','extraPower','waveSelect','continueWave','newRun','privacy','magnet','start','unavailable','ready','wear','triple','double','today','full','effects','mute','allSound','back'];
const extra={
en:'Outfits|Skills|Lucky chest|Watch ad|Free|Open|draws left|Prize|Progress +1|Next wave power|Extra power|Waves|Continue wave|New run|Privacy choices|Coin magnet|Starting spinach|Ad unavailable|Ready|Wear|Triple shot|Double gold|Come back tomorrow|Fullscreen|Effects only|Silent|Music + effects|Back',
tr:'Kostümler|Beceriler|Şans sandığı|Reklam izle|Ücretsiz|Aç|hak kaldı|Ödül|İlerleme +1|Sonraki dalga gücü|Ek güç|Dalgalar|Dalga devam|Yeni oyun|Gizlilik tercihleri|Altın mıknatısı|Başlangıç ıspanağı|Reklam hazır değil|Hazır|Giy|Üçlü atış|Altını ikiye katla|Yarın tekrar gel|Tam ekran|Yalnız efekt|Sessiz|Müzik + efekt|Geri',
es:'Trajes|Habilidades|Cofre de suerte|Ver anuncio|Gratis|Abrir|intentos restantes|Premio|Progreso +1|Poder de siguiente oleada|Poder extra|Oleadas|Continuar oleada|Nueva partida|Privacidad|Imán de monedas|Espinaca inicial|Anuncio no disponible|Listo|Usar|Disparo triple|Doble oro|Vuelve mañana|Pantalla completa|Solo efectos|Silencio|Música + efectos|Atrás',
fr:'Tenues|Compétences|Coffre chanceux|Voir pub|Gratuit|Ouvrir|tirages restants|Prix|Progression +1|Pouvoir prochaine vague|Pouvoir bonus|Vagues|Continuer vague|Nouvelle partie|Confidentialité|Aimant à pièces|Épinards au départ|Pub indisponible|Prêt|Porter|Tir triple|Or doublé|Reviens demain|Plein écran|Effets seuls|Muet|Musique + effets|Retour',
de:'Kostüme|Fähigkeiten|Glückstruhe|Werbung ansehen|Gratis|Öffnen|Versuche übrig|Preis|Fortschritt +1|Kraft der nächsten Welle|Extrakraft|Wellen|Welle fortsetzen|Neues Spiel|Datenschutz|Münzmagnet|Startspinat|Werbung nicht verfügbar|Bereit|Anziehen|Dreifachschuss|Doppelgold|Morgen wiederkommen|Vollbild|Nur Effekte|Stumm|Musik + Effekte|Zurück',
pt:'Trajes|Habilidades|Baú da sorte|Ver anúncio|Grátis|Abrir|tentativas restantes|Prêmio|Progresso +1|Poder da próxima onda|Poder extra|Ondas|Continuar onda|Novo jogo|Privacidade|Ímã de moedas|Espinafre inicial|Anúncio indisponível|Pronto|Vestir|Tiro triplo|Ouro dobrado|Volta amanhã|Ecrã inteiro|Só efeitos|Silêncio|Música + efeitos|Voltar',
ru:'Костюмы|Навыки|Сундук удачи|Смотреть рекламу|Бесплатно|Открыть|попыток осталось|Приз|Прогресс +1|Сила следующей волны|Доп. сила|Волны|Продолжить волну|Новая игра|Конфиденциальность|Магнит монет|Стартовый шпинат|Реклама недоступна|Готово|Надеть|Тройной выстрел|Двойное золото|Приходи завтра|Полный экран|Только эффекты|Тишина|Музыка + эффекты|Назад',
id:'Kostum|Keterampilan|Peti keberuntungan|Tonton iklan|Gratis|Buka|kesempatan tersisa|Hadiah|Kemajuan +1|Daya gelombang berikut|Daya tambahan|Gelombang|Lanjut gelombang|Mulai baru|Privasi|Magnet koin|Bayam awal|Iklan tidak tersedia|Siap|Pakai|Tembakan rangkap|Emas ganda|Kembali besok|Layar penuh|Efek saja|Senyap|Musik + efek|Kembali',
vi:'Trang phục|Kỹ năng|Rương may mắn|Xem quảng cáo|Miễn phí|Mở|lượt còn lại|Phần thưởng|Tiến độ +1|Sức mạnh đợt sau|Sức mạnh thêm|Các đợt|Tiếp tục đợt|Chơi mới|Quyền riêng tư|Nam châm xu|Rau bina lúc đầu|Quảng cáo chưa có|Sẵn sàng|Mặc|Bắn ba|Gấp đôi vàng|Quay lại ngày mai|Toàn màn hình|Chỉ hiệu ứng|Im lặng|Nhạc + hiệu ứng|Quay lại',
ja:'衣装|スキル|幸運の宝箱|広告を見る|無料|開く|残り回数|賞品|進捗 +1|次のウェーブの力|追加パワー|ウェーブ|ウェーブ続行|新しいゲーム|プライバシー|コイン磁石|開始時ほうれん草|広告なし|準備完了|着る|三連射|ゴールド2倍|明日また来て|全画面|効果音のみ|消音|音楽＋効果音|戻る',
zh:'服装|技能|幸运宝箱|观看广告|免费|打开|剩余次数|奖励|进度 +1|下一波能力|额外能力|波次|继续波次|新游戏|隐私设置|金币磁铁|初始菠菜|广告不可用|就绪|穿戴|三重射击|金币翻倍|明天再来|全屏|仅音效|静音|音乐+音效|返回',
ko:'의상|스킬|행운 상자|광고 보기|무료|열기|남은 횟수|보상|진행 +1|다음 웨이브 파워|추가 파워|웨이브|웨이브 계속|새 게임|개인정보|코인 자석|시작 시금치|광고 없음|준비|착용|삼중 발사|골드 두 배|내일 다시 오세요|전체 화면|효과만|음소거|음악 + 효과|뒤로',
hi:'पोशाक|कौशल|भाग्य संदूक|विज्ञापन देखें|मुफ्त|खोलें|मौके बाकी|इनाम|प्रगति +1|अगली लहर की शक्ति|अतिरिक्त शक्ति|लहरें|लहर जारी|नया खेल|गोपनीयता|सिक्का चुंबक|शुरुआती पालक|विज्ञापन नहीं|तैयार|पहनें|तीन गोली|दोगुना सोना|कल वापस आएँ|पूर्ण स्क्रीन|केवल प्रभाव|मौन|संगीत + प्रभाव|वापस',
ar:'أزياء|مهارات|صندوق الحظ|شاهد إعلانًا|مجاني|افتح|محاولات متبقية|جائزة|تقدم +1|قوة الموجة التالية|قوة إضافية|الموجات|تابع الموجة|لعبة جديدة|الخصوصية|مغناطيس العملات|سبانخ البداية|الإعلان غير متاح|جاهز|ارتدِ|إطلاق ثلاثي|ذهب مضاعف|عد غدًا|ملء الشاشة|مؤثرات فقط|صامت|موسيقى + مؤثرات|رجوع',
bn:'পোশাক|দক্ষতা|ভাগ্যের সিন্দুক|বিজ্ঞাপন দেখুন|বিনামূল্যে|খুলুন|সুযোগ বাকি|পুরস্কার|অগ্রগতি +1|পরের ঢেউয়ের শক্তি|বাড়তি শক্তি|ঢেউ|ঢেউ চালিয়ে যান|নতুন খেলা|গোপনীয়তা|কয়েন চুম্বক|শুরুর পালং|বিজ্ঞাপন নেই|প্রস্তুত|পরুন|তিন গুলি|দ্বিগুণ সোনা|কাল আবার আসুন|পূর্ণ পর্দা|শুধু ইফেক্ট|নীরব|সংগীত + ইফেক্ট|পিছনে',
ur:'لباس|مہارتیں|قسمت کا صندوق|اشتہار دیکھیں|مفت|کھولیں|مواقع باقی|انعام|پیش رفت +1|اگلی لہر کی طاقت|اضافی طاقت|لہریں|لہر جاری|نیا کھیل|رازداری|سکہ مقناطیس|ابتدائی پالک|اشتہار دستیاب نہیں|تیار|پہنیں|تین گولیاں|دوگنا سونا|کل واپس آئیں|فل سکرین|صرف اثرات|خاموش|موسیقی + اثرات|واپس'
};
export const u=k=>(extra[lang]||extra.en).split('|')[keys.indexOf(k)]||k;
