// site/src/worker.ts — assets servis + POST /api/sohbet.
// MOCK kod yolu yalnız test ortamı içindir; deploy edilen worker'da MOCK var'ı
// tanımlı değildir, sohbet canlı LLM'e gider (plan T27: MOCK kaldırıldı).
import { dogrula } from "./dogrula";
import {
  derle,
  dilBul,
  enIyiCevabi,
  enIyiMi,
  esikCevabi,
  gelecekSorulariMi,
  kesinlikCevabi,
  kesinlikSorulariMi,
  tavsiyeSorulariMi,
  veriKonuMu,
  yapimSorulariMi,
  KESINLIK_SABIT_SAYILARI,
  TAVSIYE_REDI,
  TAVSIYE_REDI_EN,
  VERI_DISI_REDI,
  VERI_DISI_REDI_EN,
  YAPIM_BILGISI,
  YAPIM_BILGISI_EN,
  type Kaynak,
  type SiteVeri,
} from "./prompt";

export interface Env {
  AI: Ai;
  ASSETS: Fetcher;
  /** "1" ise LLM çağrısı yapılmaz; sabit yanıt döner (CI/yerel test güvencesi). */
  MOCK?: string;
  /** Güncel site verisinin kökü (GitHub). Tanımsızsa yayınla gelen kopya okunur. */
  VERI_KOK?: string;
  /** Kişi başı ve toplam soru sınırı; testte tanımsız olabilir. */
  KISI_SINIRI?: RateLimit;
  TOPLAM_SINIR?: RateLimit;
}

export interface SohbetYanit {
  cevap: string;
  kaynak: Kaynak;
  dikkat: string | null;
}

const AZAMI_SORU = 300; // sayfadaki maxlength ile aynı
const AZAMI_GOVDE = 4000;
const SOHBET_YOLU = "/api/sohbet";
const AI_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

// exoristos.dev/tr-nowcast altındaki istekler aynı worker'ı kullanır: önek burada
// soyulur, geri kalan mantık kök yollarla çalışır. Önek zorunlu değildir —
// öneksiz (workers.dev) istek birebir eski davranışı sürdürür.
const ONEK = "/tr-nowcast";

function onekSoyu(pathname: string): { yol: string; onek: string } {
  if (pathname === ONEK) return { yol: "/", onek: ONEK };
  if (pathname.startsWith(`${ONEK}/`)) return { yol: pathname.slice(ONEK.length), onek: ONEK };
  return { yol: pathname, onek: "" };
}

// Sayfa her ekrana uyar; ayrı mobil sayfa 2026-12'de kalktı. Eski /m/ bağlantıları
// ana sayfaya gider.
function eskiMobil(yol: string, onek: string, url: URL): Response | null {
  if (yol !== "/m" && yol !== "/m/" && yol !== "/m/index.html") return null;
  const hedef = new URL(`${onek}/`, url.origin);
  hedef.search = url.search;
  return new Response(null, { status: 308, headers: { location: hedef.toString() } });
}

// Önekli girişte uzantısız ve slash'sız yol bir dizindir (/tr-nowcast,
// /tr-nowcast/en): sayfanın göreli URL tabanı ancak trailing slash ile doğru
// kurulur; ASSETS'in kendi dizin yönlendirmesi de önek dışına mutlak yol
// yazabilir. Bu yüzden normalleştirmeyi worker üstlenir; öneksiz isteklerde
// ASSETS'e bırakılır (mevcut davranış değişmez).
function dizinYonlendir(url: URL, onek: string): Response | null {
  if (onek === "") return null;
  const yol = url.pathname;
  const son = yol.slice(yol.lastIndexOf("/") + 1);
  if (yol.endsWith("/") || son.includes(".")) return null;
  const hedef = new URL(`${onek}${yol.slice(ONEK.length)}/`, url.origin);
  hedef.search = url.search;
  return new Response(null, { status: 308, headers: { location: hedef.toString() } });
}

// README'de belgelenmiş site seri seti; ASSETS binding'inin dizin listeleme API'si
// olmadığından dosya adları sabit tutulur. Eksik dosya normal iş akışıdır (atlanır).
const SERI_DOSYALARI = ["tufe_aylik", "usd_aylik", "brent_aylik", "fao_aylik", "anket_pka"];

function jsonYanit(govde: SohbetYanit | { hata: string }, durum: number): Response {
  return new Response(JSON.stringify(govde), {
    status: durum,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

// Assets sınırında minimal şekil doğrulaması: şema dışı veri 503 ile düşer,
// handler'ın derinlerine şema dışı nesne sızmaz.
function sekilHatalari(veri: SiteVeri): string[] {
  const hatalar: string[] = [];
  const n = veri.nowcast;
  if (!n || typeof n.target_month !== "string" || !Array.isArray(n.forecasts)) {
    hatalar.push("nowcast: target_month/forecasts eksik");
  }
  if (!veri.scores || !Array.isArray(veri.scores.scores)) {
    hatalar.push("scores: scores dizisi eksik");
  }
  if (!veri.meta || typeof veri.meta.registry !== "object" || veri.meta.registry === null) {
    hatalar.push("meta: registry eksik");
  }
  if (veri.seriler !== undefined) {
    if (!Array.isArray(veri.seriler)) {
      hatalar.push("seriler: dizi olmalı");
    } else {
      veri.seriler.forEach((s, i) => {
        if (!s || typeof s.series !== "string" || !Array.isArray(s.points)) {
          hatalar.push(`seriler[${i}]: series/points eksik`);
        }
      });
    }
  }
  return hatalar;
}

type Oku = (yol: string) => Promise<Response>;

// Sayfa tahmini GitHub'dan okur; sohbet de aynı yerden okur ki ikisi farklı ay
// söylemesin. Oraya ulaşılamazsa tüm set yayınla gelen kopyadan alınır (karışmaz).
async function veriYukle(env: Env, temel: string): Promise<SiteVeri> {
  const yerel: Oku = (yol) => env.ASSETS.fetch(new Request(new URL(yol, temel).toString()));
  if (env.VERI_KOK) {
    const kok = env.VERI_KOK;
    try {
      return await veriOku((yol) =>
        fetch(kok + yol, { signal: AbortSignal.timeout(4000), cf: { cacheTtl: 300 } }),
      );
    } catch (hata) {
      console.warn("güncel veri okunamadı, yayındaki kopya kullanılıyor", hata);
    }
  }
  return veriOku(yerel);
}

async function sinirAsildi(env: Env, istek: Request): Promise<boolean> {
  const kisi = istek.headers.get("cf-connecting-ip") ?? "bilinmiyor";
  if (env.KISI_SINIRI && !(await env.KISI_SINIRI.limit({ key: kisi })).success) return true;
  return env.TOPLAM_SINIR !== undefined && !(await env.TOPLAM_SINIR.limit({ key: "hepsi" })).success;
}

async function veriOku(oku: Oku): Promise<SiteVeri> {
  const [nowcast, scores, meta] = await Promise.all(
    ["/nowcast.json", "/scores.json", "/meta.json"].map(async (yol) => {
      const yanit = await oku(yol);
      if (!yanit.ok) throw new Error(`site verisi okunamadı: ${yol} (${yanit.status})`);
      return yanit.json() as Promise<unknown>;
    }),
  );
  const seriHammaddeleri = await Promise.all(
    SERI_DOSYALARI.map(async (ad) => {
      const yanit = await oku(`/series/${ad}.json`);
      if (!yanit.ok) return null; // eksik seri normal: atlanır
      return yanit.json() as Promise<unknown>;
    }),
  );
  const seriler = seriHammaddeleri.filter((s) => s !== null);
  // Veri kendi export aracımızın çıktısı; yine de sınırda şekil doğrulanır.
  const veri = { nowcast, scores, meta, seriler } as SiteVeri;
  const hatalar = sekilHatalari(veri);
  if (hatalar.length > 0) {
    throw new Error(`site verisi şema dışı: ${hatalar.join("; ")}`);
  }
  return veri;
}

export default {
  async fetch(request, env, _ctx): Promise<Response> {
    const url = new URL(request.url);
    const { yol, onek } = onekSoyu(url.pathname);
    const yonlendirme = eskiMobil(yol, onek, url);
    if (yonlendirme) return yonlendirme;
    if (yol !== SOHBET_YOLU) {
      const dizin = dizinYonlendir(url, onek);
      if (dizin) return dizin;
      if (onek === "") return env.ASSETS.fetch(request);
      // Önekli istek ASSETS'e soyulmuş yolla gider; sorgu dizisi korunur.
      const soyulmus = new URL(url.toString());
      soyulmus.pathname = yol;
      return env.ASSETS.fetch(new Request(soyulmus, request));
    }

    if (request.method !== "POST") {
      return jsonYanit({ hata: "yalnızca POST kabul edilir" }, 405);
    }

    let soru: unknown;
    let sayfaDili: unknown;
    try {
      const metin = await request.text();
      if (metin.length > AZAMI_GOVDE) return jsonYanit({ hata: "soru çok uzun" }, 413);
      const govde = JSON.parse(metin) as { soru?: unknown; dil?: unknown };
      soru = govde.soru;
      sayfaDili = govde.dil;
    } catch {
      return jsonYanit({ hata: "gövde geçerli JSON değil" }, 400);
    }
    if (typeof soru !== "string" || soru.trim().length === 0) {
      return jsonYanit({ hata: "'soru' alanı boş olmayan bir metin olmalı" }, 400);
    }

    if (soru.length > AZAMI_SORU) {
      return jsonYanit({ hata: `soru en fazla ${AZAMI_SORU} karakter olabilir` }, 400);
    }
    const dil = dilBul(soru, sayfaDili);
    const en = dil === "en";

    // Beklenmedik her hata (veri yüklenememesi, bağlam derleme sorunları) JSON
    // gövdesiyle döner; workerd çökmesine izin verilmez.
    try {
      if (await sinirAsildi(env, request)) return jsonYanit({ hata: "çok fazla soru" }, 429);
      let veri: SiteVeri;
      try {
        veri = await veriYukle(env, url.origin);
      } catch (hata) {
        console.error("site verisi yüklenemedi", hata);
        return jsonYanit({ hata: "site verisi yüklenemedi" }, 503);
      }

      // Kod seviyesi kalkanlar — LLM'e bırakılmaz (Review Focus 3 ve 4).
      if (tavsiyeSorulariMi(soru)) {
        return jsonYanit({ cevap: en ? TAVSIYE_REDI_EN : TAVSIYE_REDI, kaynak: "tavsiye_redi", dikkat: null }, 200);
      }
      if (kesinlikSorulariMi(soru)) {
        const cevap = kesinlikCevabi(veri, dil);
        // Şablon sabiti (%80) yalnız bu kod-üretimi cevap için beyaz listelenir.
        const { uyari } = dogrula(
          cevap,
          derle(soru, veri).baglam,
          KESINLIK_SABIT_SAYILARI,
        );
        return jsonYanit({ cevap, kaynak: "veri", dikkat: uyari }, 200);
      }
      // Yapım sorusu bağlamda olmadığından LLM'e gitmez; sabit kendini tanıtma.
      if (yapimSorulariMi(soru)) {
        return jsonYanit({ cevap: en ? YAPIM_BILGISI_EN : YAPIM_BILGISI, kaynak: "yapim", dikkat: null }, 200);
      }
      if (gelecekSorulariMi(soru)) {
        return jsonYanit({ cevap: en ? VERI_DISI_REDI_EN : VERI_DISI_REDI, kaynak: "red", dikkat: null }, 200);
      }
      const hesap = enIyiMi(soru) ? enIyiCevabi(veri, dil) : esikCevabi(soru, veri, dil);
      if (hesap !== null) return jsonYanit({ cevap: hesap, kaynak: "veri", dikkat: null }, 200);

      // MOCK=1: LLM çağrısı hiç yapılmaz (plan Global Constraint).
      if (env.MOCK === "1") {
        if (veriKonuMu(soru)) {
          const derlenen = derle(soru, veri);
          const cevap =
            `MOCK modu — LLM çağrısı yapılmadı. Derlenen bağlam:\n\n` +
            `${derlenen.kullanici}`;
          // Cevap kullanici metninin birebir yansıması; kendisiyle doğrulanır.
          const { uyari } = dogrula(cevap, derlenen.kullanici);
          return jsonYanit({ cevap, kaynak: "veri", dikkat: uyari }, 200);
        }
        return jsonYanit({ cevap: VERI_DISI_REDI, kaynak: "red", dikkat: null }, 200);
      }

      const { system, kullanici, baglam } = derle(soru, veri, dil);
      try {
        const sonuc = (await env.AI.run(AI_MODEL, {
          messages: [
            { role: "system", content: system },
            { role: "user", content: kullanici },
          ],
          max_tokens: 500,
          temperature: 0.2,
        })) as { response?: unknown };
        const cevap = typeof sonuc.response === "string" ? sonuc.response.trim() : "";
        if (cevap.length === 0) return jsonYanit({ hata: "LLM boş yanıt döndürdü" }, 502);
        // Çıkış doğrulaması (Review Focus 2): cevaptaki sayılar YALNIZ BAĞLAM
        // bölümüyle karşılaştırılır; SORU satırı kullanıcı kontrolünde olduğundan
        // oradaki sayılar doğrulanmış sayılamaz. Doğrulanamayan sayı "dikkat"
        // ile işaretlenir — sessiz geçilmez.
        const { uyari } = dogrula(cevap, baglam);
        return jsonYanit({ cevap, kaynak: "veri", dikkat: uyari }, 200);
      } catch (hata) {
        console.error("LLM çağrısı başarısız", hata);
        return jsonYanit({ hata: "cevap üretilemedi" }, 502);
      }
    } catch (hata) {
      console.error("yanıt üretilemedi", hata);
      return jsonYanit({ hata: "yanıt üretilemedi" }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
