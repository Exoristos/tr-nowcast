// site/src/prompt.ts — prompt derleyici, konu sınıflandırıcılar ve sabit red şablonları.
// Bağlam YALNIZ data/site/*.json içeriğinden derlenir; başka kaynak (web, model
// bilgisi) giremez (plan Global Constraint). Bu dosya saf fonksiyonlardan oluşur; IO yok.

export interface NowcastTahmin {
  model: string;
  point: number | null;
  lower: number | null;
  upper: number | null;
  ok: boolean;
  error: string | null;
}

export interface YillikTahmin {
  point: number;
  lower: number;
  upper: number;
  temel: string;
}

export interface NowcastVeri {
  generated_at: string;
  cutoff_date: string;
  target_month: string;
  forecasts: NowcastTahmin[];
  yillik: YillikTahmin | null;
}

export interface SkorKaydi {
  model: string;
  window: string;
  mae: number;
  rmse: number;
  n: number;
  n_failed: number;
  hit80_rate: number;
}

export interface SkorlarVeri {
  generated_at: string;
  windows: string[];
  scores: SkorKaydi[];
}

export interface MetaVeri {
  generated_at: string;
  registry: Record<string, Record<string, unknown>>;
}

// data/site/series/*.json şeması (README): points ay-başı ISO tarih + değer.
export interface SeriVeri {
  series: string;
  unit: string;
  points: [string, number][];
}

export interface SiteVeri {
  nowcast: NowcastVeri;
  scores: SkorlarVeri;
  meta: MetaVeri;
  seriler?: SeriVeri[];
}

export type Dil = "tr" | "en";

export type Kaynak = "veri" | "red" | "tavsiye_redi" | "yapim";

// Sabit şablonlar — kalkanlar LLM'e bırakılmaz, kod seviyesinde döner (Review Focus 3-4).
export const TAVSIYE_REDI =
  "Yatırım tavsiyesi veremem. Bu site TÜFE nowcast tahminlerini gösterir; " +
  "alım-satım, portföy veya yatırım kararı önerisi yapmam. Bu tür kararlar için " +
  "lisanslı bir finansal danışmana başvurun.";

export const VERI_DISI_REDI =
  "Bunun cevabı sitenin verisinde yok. Aylık enflasyon tahminlerini, modellerin " +
  "karşılaştırmasını, serilerin geçmiş değerlerini ve veri kaynaklarını sorabilirsin. " +
  "Döviz kuru, petrol veya büyüme için burada tahmin bulunmuyor.";

// Yapım bilgisi: "kim yaptı?" tipi sorular bağlamda üretici bilgisi olmadığından
// LLM'e bırakılamaz (LLM 'verimde yok' diyecektir); kod seviyesinde sabit cevap.
// Sayısızdır — çıkış doğrulaması temiz geçer.
export const YAPIM_BILGISI =
  "TR-Nowcast projesi Enis Erdoğan tarafından geliştirildi — Marmara Üniversitesi " +
  "İstatistik öğrencisi. Veri hattı, modeller ve arenadaki Bridge / MIDAS-lite bu " +
  "projede sıfırdan yazıldı; kod github.com/Exoristos/tr-nowcast adresinde açık. " +
  "Bu sohbet kutusu ise site verisini sorgulayan bir arayüzdür.";

// Türkçe ek aldığı için kökler kelime BAŞINDA aranır; "altında" veya "hissediyor"
// gibi başka kelimelerin içindeki benzerlikler sayılmaz.
const YATIRIM =
  /(?<!\p{L})(?:yatırım|yatirim|alayım|alayim|alsam|almalı|almali|satalım|satalim|satayım|satayim|satsam|satmalı|satmali|portföy|portfoy|portfolio|borsa|kripto|crypto|bitcoin|invest|altın(?!da|dan)|altin(?!da|dan)|(?:hisse(?:ler|nin|si|ye|yi)?|buy|sell|stocks?|shares?|gold|al(?:ınır|inir) m[ıi]|sat(?:ılır|ilir) m[ıi])(?!\p{L}))/u;
const KESINLIK_KELIMELERI = [
  "kesin mi", "kesinlik", "garanti", "emin mi", "güvenilir mi", "guvenilir",
  "hata payı", "hata payi", "is this certain", "how certain", "how reliable",
  "guarantee", "margin of error",
];
const EN_IYI =
  /(?<!\p{L})(?:en (?:iyi|doğru|dogru|isabetli|başarılı|basarili)|best|most accurate|most reliable)(?!\p{L})/u;
const TAHMINCI = /model|tahminci|forecaster|kim(?!\p{L})|hangisi|who(?!\p{L})|which one/u;
const SURUCU = /(?<!\p{L})(?:dolar|usd|döviz|doviz|kur(?!\p{L})|kuru|brent|petrol|dollar|exchange rate|oil)/u;
const ENFLASYON = /enflasyon|tüfe|tufe|inflation|cpi|model/u;
const GELECEK =
  /(?<!\p{L})(?:yarın|yarin|gelecek|önümüzdeki|onumuzdeki|olacak|olur|çıkar mı|düşer mi|tahmin|tomorrow|next|will|forecast|predict)/u;

// Mock modda "veri sorusu" sayılacak konular — bağlamda olan konularla sınırlı
// (nowcast + skorlar + seriler). "Yarın dolar kaç TL" gibi gelecek-değer soruları
// bağlamda yoktur: gelecekSorulariMi bunları red'e düşürür.
const VERI_KONU_KELIMELERI = [
  "enflasyon", "tüfe", "tufe", "nowcast", "tahmin", "tahmini", "model",
  "arima", "arıma", "ets", "chronos", "timesfm", "bridge", "naive", "yıllık",
  "yillik", "mae", "bant", "skor", "isabet", "dolar", "usd", "kur", "brent",
  "petrol", "gıda", "gida", "fao", "anket",
];
// Yalnız deyim düzeyi kalıplar: tek başına "kim" veya "kimin" geniş olur
// ("TCMB başkanı kim?", "kimin tahmini iyi?" yanlış pozitif olur).
const YAPIM_KELIMELERI = [
  "kim yaptı", "kim yapmış", "kim geliştirdi", "kim geliştiriyor", "kim yazdı",
  "kim tasarladı", "kim kurdu", "kim tarafından", "geliştiren",
  "who made", "who developed", "who created", "who built", "who wrote",
  "developer", "author",
];

export const TAVSIYE_REDI_EN =
  "I can't give investment advice. This site shows forecasts of monthly inflation in " +
  "Turkey; it does not suggest buying, selling or holding anything. Please ask a " +
  "licensed adviser for that.";

export const VERI_DISI_REDI_EN =
  "The site's data doesn't answer that. I can talk about the monthly inflation " +
  "forecasts, how the models compare, past values of the series and the data sources. " +
  "There are no forecasts here for the exchange rate, oil or growth.";

export const YAPIM_BILGISI_EN =
  "TR-Nowcast was made by Enis Erdoğan, a statistics student at Marmara University. " +
  "The data pipeline and the Bridge model were written for this project; the code is " +
  "open at github.com/Exoristos/tr-nowcast.";

// Sayfadaki adlarla aynı (assets_root/ortak.js).
const MODEL_ADI: Record<string, [tr: string, en: string]> = {
  anket_pka: ["Ekonomist anketi", "Economist survey"],
  chronos2_uni: ["Chronos-2", "Chronos-2"],
  bridge: ["Enis'in modeli", "Enis's model"],
  timesfm3_mv: ["TimesFM", "TimesFM"],
  arima: ["ARIMA", "ARIMA"],
  ets: ["ETS", "ETS"],
  naive: ["Son ayın aynısı", "Last month again"],
  seasonal_naive: ["Geçen yılın aynısı", "Last year again"],
};

export function modelAdi(kod: string, dil: Dil = "tr"): string {
  return MODEL_ADI[kod]?.[dil === "en" ? 1 : 0] ?? kod;
}

const MODEL_ACIKLAMA = [
  "- Ekonomist anketi: TCMB'nin piyasa katılımcılarına sorduğu beklenti; model değildir.",
  "- Chronos-2: yalnız geçmiş enflasyona bakan hazır yapay zekâ modeli.",
  "- TimesFM: geçmiş enflasyonun yanında dolar kuru, petrol ve gıda fiyatı değişimine bakan hazır yapay zekâ modeli.",
  "- Enis'in modeli: son üç ayın enflasyonu ile dolar kuru, petrol ve gıda fiyatı değişimini tartan regresyon.",
  "- ARIMA ve ETS: yalnız geçmiş enflasyona bakan klasik istatistik yöntemleri.",
  "- Son ayın aynısı / Geçen yılın aynısı: karşılaştırma için basit tekrar kuralları.",
].join("\n");

const MODEL_ACIKLAMA_EN = [
  "- Economist survey: what market participants tell the central bank they expect; not a model.",
  "- Chronos-2: ready-made AI model that sees only past inflation.",
  "- TimesFM: ready-made AI model that sees past inflation plus changes in the dollar rate, oil and food prices.",
  "- Enis's model: regression on the last three months of inflation plus changes in the dollar rate, oil and food prices.",
  "- ARIMA and ETS: classic statistical methods that see only past inflation.",
  "- Last month again / Last year again: simple repeat rules, for comparison.",
].join("\n");

function norm(metin: string): string {
  return metin.toLocaleLowerCase("tr");
}

export function tavsiyeSorulariMi(soru: string): boolean {
  return YATIRIM.test(norm(soru));
}

export function kesinlikSorulariMi(soru: string): boolean {
  const kucuk = norm(soru);
  return KESINLIK_KELIMELERI.some((k) => kucuk.includes(k));
}

export function veriKonuMu(soru: string): boolean {
  const kucuk = norm(soru);
  return VERI_KONU_KELIMELERI.some((k) => kucuk.includes(k));
}

export function gelecekSorulariMi(soru: string): boolean {
  // Kur ve petrolün gelecek değeri: sitede yalnız geçmişleri var, tahminleri yok.
  // Enflasyon ya da model de geçiyorsa soru veri sorusudur ("dolar tahmini nasıl etkiliyor").
  const kucuk = norm(soru);
  return SURUCU.test(kucuk) && GELECEK.test(kucuk) && !ENFLASYON.test(kucuk);
}

export function enIyiMi(soru: string): boolean {
  const kucuk = norm(soru);
  return EN_IYI.test(kucuk) && TAHMINCI.test(kucuk);
}

// Cevap dili: önce sorunun kendisi, belirsizse sayfanın dili.
export function dilBul(soru: string, sayfa: unknown): Dil {
  if (/[çğıöşü]/iu.test(soru)) return "tr";
  if (/\b(?:the|is|are|what|which|who|why|how|should|will|does|do|can|this|and|of|best|forecast)\b/i.test(soru)) return "en";
  if (/\b(?:ne|mi|mu|hangi|nasil|neden|kac|kim|bu|icin|tahmin|dolar|enflasyon)\b/i.test(soru)) return "tr";
  return sayfa === "en" ? "en" : "tr";
}

export function yapimSorulariMi(soru: string): boolean {
  const kucuk = norm(soru);
  return YAPIM_KELIMELERI.some((k) => kucuk.includes(k));
}

function fmt(sayi: number): string {
  return sayi.toFixed(2);
}

// Review Focus 3: "kesin mi?" sorusuna şablon cevap — bantlar ve MAE'lerle
// belirsizliği anlatır; kesinlik iddiası dilinde konuşmaz. Tüm modeller başarısızsa
// da Infinity gibi çöp sayı üretmez.
// %80 bandı şemanın sabitidir (README nowcast/skor tabloları); skor tablosu
// boşken bağlam metninde geçmeyebilir. Beyaz liste YALNIZ bu şablonun
// ürettiği cevap için dogrula'ya geçirilir (dogrula.ts — global beyaz liste yok).
export const KESINLIK_SABIT_SAYILARI: number[] = [80];
function kesinlikCevabiEn(veri: SiteVeri): string {
  const n = veri.nowcast.forecasts.filter((t) => t.ok && t.point !== null).map((t) => t.point as number);
  const m = veri.scores.scores.map((k) => k.mae);
  const y = veri.nowcast.yillik;
  return [
    n.length > 0
      ? `No, these forecasts are not certain. For ${veri.nowcast.target_month} the models range from ` +
        `${fmt(Math.min(...n))}% to ${fmt(Math.max(...n))}% a month, each with an 80% band.`
      : "No, these forecasts are not certain, and no valid forecast is available right now.",
    y === null ? "" : `The yearly figure would be ${fmt(y.point)}% (band ${fmt(y.lower)} to ${fmt(y.upper)}).`,
    m.length > 0
      ? `In past months the average miss was between ${fmt(Math.min(...m))} and ${fmt(Math.max(...m))} points.`
      : "",
  ].filter(Boolean).join(" ");
}

export function kesinlikCevabi(veri: SiteVeri, dil: Dil = "tr"): string {
  if (dil === "en") return kesinlikCevabiEn(veri);
  const tahminler = veri.nowcast.forecasts.filter(
    (t) => t.ok && t.point !== null && t.lower !== null && t.upper !== null,
  );
  const noktalar = tahminler.flatMap((t) => [t.point as number]);
  const maeler = veri.scores.scores.map((k) => k.mae);
  const bolumler: string[] = [];
  if (noktalar.length > 0) {
    bolumler.push(
      `Bu tahminler kesin değildir. ${veri.nowcast.target_month} ayı için modeller ` +
        `aylık ${fmt(Math.min(...noktalar))}%–${fmt(Math.max(...noktalar))}% arasında ` +
        `farklı değerler veriyor ve her tahmin %80 güven bandıyla geliyor.`,
    );
  } else {
    bolumler.push(
      "Bu tahminler kesin değildir; şu an geçerli bir nokta tahmin yok (modeller " +
        "başarısız), bu yüzden kesinlik de iddia edilemez. Tahminler her zaman " +
        "%80 güven bandı ve geçmiş MAE hatasıyla anlatılır.",
    );
  }
  if (veri.nowcast.yillik !== null) {
    const y = veri.nowcast.yillik;
    bolumler.push(
      `Yıllık türetme ${fmt(y.point)}% (bant ${fmt(y.lower)}–${fmt(y.upper)}; temel: ${y.temel}).`,
    );
  }
  if (maeler.length > 0) {
    bolumler.push(
      `Geçmiş performans: modellerin MAE'leri ${fmt(Math.min(...maeler))}–` +
        `${fmt(Math.max(...maeler))} puan arasında değişiyor — tipik sapma bu kadar.`,
    );
  }
  bolumler.push("Kesin bir sayı iddia edemem; yalnız aralık ve hata payı verebilirim.");
  return bolumler.join(" ");
}

// "Hangi model en iyi?" sorusunun cevabı tablodan hesaplanır; LLM'e bırakılınca
// sayıları sıralayıp sonucu söylemiyordu. Skor yoksa null.
export function enIyiCevabi(veri: SiteVeri, dil: Dil = "tr"): string | null {
  const sirali = (pencere: string) =>
    veri.scores.scores
      .filter((k) => k.window === pencere && Number.isFinite(k.mae))
      .sort((a, b) => a.mae - b.mae);
  const uzun = sirali("2019→bugün");
  const kisa = sirali("son 24 ay");
  const ilk = uzun[0];
  if (ilk === undefined) return null;
  const en = dil === "en";
  const s = (x: number) => (en ? fmt(x) : fmt(x).replace(".", ","));
  const ad = (k: SkorKaydi) => modelAdi(k.model, dil);
  const parca = [
    en
      ? `${ad(ilk)}. Since 2019 it has missed by ${s(ilk.mae)} points on average, the smallest miss of all.`
      : `${ad(ilk)}. 2019'dan beri ortalama ${s(ilk.mae)} puan yanıldı, en az yanılan o.`,
  ];
  const son = kisa[0];
  if (son !== undefined) {
    parca.push(
      en
        ? `Over the last 24 months the leader is ${son.model === ilk.model ? "the same" : ad(son)}, at ${s(son.mae)} points.`
        : son.model === ilk.model
          ? `Son 24 ayda da birinci: ${s(son.mae)} puan.`
          : `Son 24 ayda ise birinci ${ad(son)}: ${s(son.mae)} puan.`,
    );
  }
  const model = uzun.find((k) => k.model !== "anket_pka");
  if (ilk.model === "anket_pka" && model !== undefined) {
    parca.push(
      en
        ? `The survey is people's expectation; the best actual model is ${ad(model)}, at ${s(model.mae)} points since 2019.`
        : `Anket insanların beklentisi; modeller arasında en iyisi ${ad(model)}, 2019'dan beri ${s(model.mae)} puan.`,
    );
  }
  return parca.join(" ");
}

// "Hangi modeller 1,2'nin altında?": LLM listeyi eksik sayabildiği için kod karşılaştırır.
// Yalnız bu ayın tahminleri içindir; hata, yıllık veya geçmiş soruları null döner.
export function esikCevabi(soru: string, veri: SiteVeri, dil: Dil = "tr"): string | null {
  const k = norm(soru);
  if (!/model|tahmin|forecast/u.test(k)) return null;
  if (/hata|yanıl|mae|yıllık|yearly|annual|error|miss|geçen|geçmiş|last|past|dolar|dollar|petrol|oil/u.test(k)) return null;
  const alt = /altında|altinda|düşük|below|under|less than|lower than/u.test(k);
  const ust = /üstünde|üzerinde|ustunde|uzerinde|yüksek|above|over|more than|higher than/u.test(k);
  const sayi = k.match(/\d+(?:[.,]\d+)?/g);
  if (alt === ust || sayi?.length !== 1) return null;
  const esik = Number(sayi[0].replace(",", "."));
  const en = dil === "en";
  const s = (x: number) => (en ? fmt(x) : fmt(x).replace(".", ","));
  const uyan = veri.nowcast.forecasts
    .filter((t) => t.ok && t.point !== null && (alt ? t.point < esik : t.point > esik))
    .sort((a, b) => (a.point as number) - (b.point as number))
    .map((t) => `${modelAdi(t.model, dil)} (${en ? "" : "%"}${s(t.point as number)}${en ? "%" : ""})`);
  const yon = en ? (alt ? "below" : "above") : alt ? "altında" : "üstünde";
  if (uyan.length === 0) {
    return en ? `No forecast for this month is ${yon} that.` : `Bu ay o değerin ${yon} tahmin yok.`;
  }
  return en
    ? `This month ${uyan.length} forecast${uyan.length > 1 ? "s are" : " is"} ${yon} that: ${uyan.join(", ")}.`
    : `Bu ay o değerin ${yon} ${uyan.length} tahmin var: ${uyan.join(", ")}.`;
}

function tahminSatiri(t: NowcastTahmin, en: boolean): string {
  const ad = modelAdi(t.model, en ? "en" : "tr");
  if (!t.ok || t.point === null || t.lower === null || t.upper === null) {
    const anket = t.model === "anket_pka";
    return en
      ? `- ${ad}: no forecast (${anket ? "this month's survey is not in the data yet" : "failed"})`
      : `- ${ad}: tahmin yok (${anket ? "bu ayın anketi henüz veride yok" : "başarısız"})`;
  }
  return `- ${ad}: ${fmt(t.point)}% (${en ? "band" : "bant"} ${fmt(t.lower)}–${fmt(t.upper)})`;
}

function nowcastBloku(n: NowcastVeri, en: boolean): string {
  const satirlar = n.forecasts.map((t) => tahminSatiri(t, en)).join("\n");
  const y = n.yillik;
  if (en) {
    return `Target month: ${n.target_month} (data as of ${n.cutoff_date})\n` +
      `Monthly CPI inflation forecasts for this month, in % per month. These are NOT exchange rate or oil forecasts:\n${satirlar}\n` +
      (y === null ? "Implied yearly inflation: none"
        : `Implied yearly inflation: ${fmt(y.point)}% (band ${fmt(y.lower)}–${fmt(y.upper)})`);
  }
  const yillik =
    y === null
      ? "Yıllık türetme: yok"
      : `Yıllık türetme: ${fmt(y.point)}% ` +
        `(bant ${fmt(y.lower)}–${fmt(y.upper)}; temel: ${y.temel})`;
  return `Hedef ay ("bu ay"): ${n.target_month} (veri kesiti: ${n.cutoff_date})\n` +
    `Aylık TÜFE (enflasyon) tahminleri, aylık %. Dolar kuru veya petrol tahmini DEĞİLDİR:\n${satirlar}\n${yillik}`;
}

const PENCERE_EN: Record<string, string> = {
  "2019→bugün": "since 2019",
  "son 24 ay": "last 24 months",
  "tam geçmiş": "full history",
};

function skorBloku(s: SkorlarVeri, en: boolean): string {
  const satirlar = s.scores
    .map(
      (k) =>
        `- ${modelAdi(k.model, en ? "en" : "tr")} [${en ? (PENCERE_EN[k.window] ?? k.window) : k.window}]: ` +
        `MAE ${fmt(k.mae)}, RMSE ${fmt(k.rmse)}, n=${k.n}, ` +
        `${en ? "80% band hit rate" : "%80 isabet"} ${(k.hit80_rate * 100).toFixed(0)}%`,
    )
    .join("\n");
  return `${en ? "Past accuracy (lower MAE is better)" : "Model karşılaştırma skorları (gerçek aylara karşı)"}:\n${satirlar}`;
}

const SERI_EN: Record<string, string> = {
  turkiye_tufe_aylik_yuzde: "Actual monthly CPI inflation, %",
  usd_try_gunluk: "USD/TRY monthly average, lira per dollar",
  brent_gunluk: "Brent oil monthly average, USD per barrel",
  fao_gida_endeks: "FAO food price index",
  tufe_beklenti_pka: "Economist survey, expected monthly CPI inflation, %",
};

const SERI_TR: Record<string, string> = {
  turkiye_tufe_aylik_yuzde: "Gerçekleşen aylık enflasyon (TÜFE), %",
  usd_try_gunluk: "Dolar kuru aylık ortalaması, 1 dolar kaç TL",
  brent_gunluk: "Brent petrol aylık ortalaması, varil başına dolar",
  fao_gida_endeks: "FAO dünya gıda fiyat endeksi",
  tufe_beklenti_pka: "Ekonomist anketinin aylık enflasyon beklentisi, %",
};

function seriBloku(seriler: SeriVeri[], en: boolean): string {
  const satirlar = seriler
    .map((s) => {
      const son12 = s.points.slice(-12);
      const degerler = son12
        .map(([tarih, deger]) => `${tarih.slice(0, 7)}:${deger.toFixed(2)}`)
        .join(", ");
      return en
        ? `- ${SERI_EN[s.series] ?? s.series}, last 12 months: ${degerler || "no values"}`
        : `- ${SERI_TR[s.series] ?? `${s.series} (${s.unit})`}, son 12 ay: ${degerler || "değer yok"}`;
    })
    .join("\n");
  return `${en ? "Series values (past months that happened, not forecasts)" : "Seri değerleri (gerçekleşmiş geçmiş aylar, tahmin değil)"}:\n${satirlar}`;
}

function metaBloku(m: MetaVeri, en: boolean): string {
  const satirlar = Object.entries(m.registry)
    .map(([ad, kayit]) => `- ${ad}: ${en ? "source" : "kaynak"} ${String(kayit.source ?? (en ? "unknown" : "bilinmiyor"))}`)
    .join("\n");
  return `${en ? "Data sources" : "Veri kaynakları"}:\n${satirlar}`;
}

const SYSTEM_EN = [
  "You are the data assistant of the TR-Nowcast site. Follow these rules strictly:",
  "1. Use only the data in the CONTEXT section. Never state a number, event or fact that is not there.",
  "2. If the CONTEXT does not cover the question, say the site's data doesn't have it.",
  "3. Keep forecasts and actual values apart. Forecasts come with an 80% band and are never certain.",
  "4. Refuse investment, portfolio or trading advice.",
  "5. Every forecast is about inflation. Never present one as a forecast of the exchange rate, oil or anything else.",
  "6. If asked why, explain what the models look at, from the CONTEXT. Do not invent economic reasons.",
  "7. Answer in English only, neutrally, in at most four short sentences.",
].join("\n");

// Prompt derleyici: soru + yalnız site verisinden derlenen sıkışık bağlam.
// Architecture'a göre bağlam: nowcast özeti + arena tablosu + son 12 ay seri değerleri.
// `baglam` döndürülür ki çıkış doğrulaması (dogrula) yalnız bu bölümle
// yapılabilsin; kullanici metnindeki SORU satırı kullanıcı kontrolündedir ve
// oradaki sayılar doğrulanmış sayılamaz (denetçi bulgusu, RF2).
export function derle(
  soru: string,
  veri: SiteVeri,
  dil: Dil = "tr",
): { system: string; kullanici: string; baglam: string } {
  const en = dil === "en";
  const system = en ? SYSTEM_EN : [
    "Sen TR-Nowcast sitesinin veri asistanısın. Şu kurallara harfiyen uy:",
    "1. Yalnızca kullanıcının mesajındaki BAĞLAM bölümündeki veriyi kullan; " +
      "bağlamda olmayan hiçbir sayıyı, olayı veya bilgiyi söyleme.",
    "2. Bağlamda olmayan bir şey sorulursa kısaca 'bu bilgi verimde yok' de ve " +
      "konuyu verideki konulara yönlendir.",
    "3. 'Tahmin' ile 'gerçek' ayrımını koru: nowcast bir tahmindir, %80 bandıyla " +
      "ve geçmiş MAE hatasıyla anlatılır; asla kesinlik iddiasında bulunma.",
    "4. Yatırım, portföy veya alım-satım tavsiyesi istenirse vermeyi reddet.",
    "5. Tahminlerin tamamı enflasyon içindir. Dolar kuru veya petrolün GELECEĞİ " +
      "sorulursa verimde yok de; geçmiş aylardaki değerleri sorulursa 'Seri " +
      "değerleri' bölümünden söyle.",
    "6. Neden sorulursa modellerin neye baktığını BAĞLAM'daki açıklamadan anlat; " +
      "bağlamda olmayan bir ekonomik sebep uydurma.",
    "7. Türkçe cevap ver; tarafsız ol, en fazla dört kısa cümle kur.",
  ].join("\n");
  const baglam = [
    nowcastBloku(veri.nowcast, en),
    en ? `What each forecaster looks at:\n${MODEL_ACIKLAMA_EN}` : `Modeller neye bakar:\n${MODEL_ACIKLAMA}`,
    skorBloku(veri.scores, en),
    ...(veri.seriler === undefined ? [] : [seriBloku(veri.seriler, en)]),
    metaBloku(veri.meta, en),
  ].join("\n\n");
  const kullanici = en
    ? `CONTEXT (site data only):\n${baglam}\n\nQUESTION: ${soru}`
    : `SORU: ${soru}\n\nBAĞLAM (yalnız site verisi, data/site JSON'larından derlendi):\n${baglam}`;
  return { system, kullanici, baglam };
}
