// site/tests/sohbet.test.ts — canlıda görülen yanlış cevapların ve sınırların testleri.
import { describe, expect, it } from "vitest";
import {
  derle, dilBul, enIyiCevabi, enIyiMi, esikCevabi, gelecekSorulariMi, tavsiyeSorulariMi,
  TAVSIYE_REDI_EN, VERI_DISI_REDI_EN,
} from "../src/prompt";
import { DakikaSayaci, KISI_DAKIKA } from "../src/kota";
import type { Env } from "../src/worker";
import { calistir, ctx, mockEnv } from "./ortam";
import { veri } from "./veri";

async function sor(govde: unknown, ek: Partial<Env> = {}) {
  const istek = new Request("https://site.test/api/sohbet", { method: "POST", body: JSON.stringify(govde) });
  const yanit = await calistir(istek, { ...mockEnv(), ...ek }, ctx);
  return { durum: yanit.status, govde: (await yanit.json()) as Record<string, unknown> };
}

describe("yatırım kalkanı", () => {
  it("benzer kelimeleri yatırım sanmaz", () => {
    for (const s of [
      "Hangi modellerin tahmini yüzde 1,2'nin altında?", "%1'in altındaki tahminler hangileri?",
      "Enflasyon neden yüksek hissediliyor?", "Which models are below 1.2%?",
    ]) expect(tavsiyeSorulariMi(s), s).toBe(false);
  });
  it("gerçek yatırım sorularını iki dilde de yakalar", () => {
    for (const s of [
      "Altın almalı mıyım?", "altına mı geçsem", "ALTIN alınır mı", "Dolar alayım mı?", "Hisse önerir misin?",
      "Should I buy dollars now?", "Is gold a good idea?", "Where should I invest?",
    ]) expect(tavsiyeSorulariMi(s), s).toBe(true);
  });
});

describe("dolar ve petrol tahmini yok", () => {
  it("gelecek kur sorusu reddedilir, enflasyonla ilgili olan geçer", () => {
    for (const s of ["yarın dolar kaç TL olur?", "Dolar tahmini nedir?", "What will the dollar be next month?"])
      expect(gelecekSorulariMi(s), s).toBe(true);
    for (const s of ["dolar geçen ay kaçtı?", "Dolar enflasyon tahminini nasıl etkiliyor?", "gelecek ay enflasyon ne olur?"])
      expect(gelecekSorulariMi(s), s).toBe(false);
  });
  it("bağlam, tahminlerin kur tahmini olmadığını söyler", () => {
    expect(derle("x", veri).baglam).toContain("Dolar kuru veya petrol tahmini DEĞİLDİR");
  });
});

describe("seri adları", () => {
  it("dolar serisi bağlamda okunur adla geçer", () => {
    const v = { ...veri, seriler: [{ series: "usd_try_gunluk", unit: "TL", points: [["2026-11-01", 50.12]] as [string, number][] }] };
    expect(derle("x", v).baglam).toContain("Dolar kuru aylık ortalaması, 1 dolar kaç TL, son 12 ay: 2026-11:50.12");
  });
});

describe("dil", () => {
  it("soru dili sayfa dilinden önce gelir", () => {
    expect(dilBul("Hangi model en iyi?", "en")).toBe("tr");
    expect(dilBul("Which model is best?", "tr")).toBe("en");
    expect(dilBul("ARIMA?", "en")).toBe("en");
    expect(dilBul("ARIMA?", undefined)).toBe("tr");
  });
  it("İngilizce soruya İngilizce sabit cevap döner", async () => {
    expect((await sor({ soru: "Should I buy dollars now?" })).govde.cevap).toBe(TAVSIYE_REDI_EN);
    expect((await sor({ soru: "What will the dollar be tomorrow?" })).govde.cevap).toBe(VERI_DISI_REDI_EN);
    const { system, baglam } = derle("x", veri, "en");
    expect(system).toContain("Answer in English only");
    expect(baglam).toContain("Last month again: 2.58%");
    expect(baglam).not.toMatch(/tahmin|bant|kaynak/);
  });
});

describe("en iyi model", () => {
  const s = (model: string, window: string, mae: number) => ({ model, window, mae, rmse: 1, n: 95, n_failed: 0, hit80_rate: 0.8 });
  const v = {
    ...veri,
    scores: { ...veri.scores, scores: [
      s("arima", "2019→bugün", 1.2), s("anket_pka", "2019→bugün", 0.81), s("bridge", "2019→bugün", 1.01),
      s("bridge", "son 24 ay", 0.4), s("anket_pka", "son 24 ay", 0.47),
    ] },
  };
  it("birinciyi tablodan söyler", () => {
    expect(enIyiMi("Hangi model en iyi?")).toBe(true);
    expect(enIyiMi("Which model is the most accurate?")).toBe(true);
    expect(enIyiMi("en iyi senaryoda enflasyon kaç?")).toBe(false);
    expect(enIyiCevabi(v)).toBe(
      "Ekonomist anketi. 2019'dan beri ortalama 0,81 puan yanıldı, en az yanılan o. " +
      "Son 24 ayda ise birinci Enis'in modeli: 0,40 puan. " +
      "Anket insanların beklentisi; modeller arasında en iyisi Enis'in modeli, 2019'dan beri 1,01 puan.",
    );
    expect(enIyiCevabi(v, "en")).toContain("Economist survey. Since 2019");
  });
});

describe("eşik sorusu", () => {
  it("uyan tüm tahminleri sayar", () => {
    expect(esikCevabi("Hangi modellerin tahmini 3'ün altında?", veri)).toBe(
      "Bu ay o değerin altında 2 tahmin var: ARIMA (%2,18), Son ayın aynısı (%2,58).");
    expect(esikCevabi("Which models are above 2.5%?", veri, "en")).toBe(
      "This month 1 forecast is above that: Last month again (2.58%).");
    expect(esikCevabi("hangi model 9'un üstünde?", veri)).toContain("tahmin yok");
  });
  it("başka konulara karışmaz", () => {
    for (const s of ["Hatası 1'in altında olan model var mı?", "Yıllık tahmin 30'un altında mı?", "enflasyon neden yüksek?"])
      expect(esikCevabi(s, veri), s).toBeNull();
  });
});

describe("sınırlar", () => {
  const kota = (var_: boolean) => ({ KOTA: { idFromName: () => "x", get: () => ({ izin: async () => var_ }) } as unknown as Env["KOTA"],
    MOCK: undefined, AI: { run: async () => ({ response: "tamam" }) } as unknown as Env["AI"] });
  it("uzun soru ve çok istek reddedilir", async () => {
    expect((await sor({ soru: "a".repeat(301) })).durum).toBe(400);
    expect((await sor({ soru: "a".repeat(5000) })).durum).toBe(413);
    expect((await sor({ soru: "enflasyon ne?" }, kota(true))).durum).toBe(200);
    expect((await sor({ soru: "enflasyon ne?" }, kota(false))).durum).toBe(429);
    // Koddan gelen cevap yapay zekâ kotası harcamaz.
    expect((await sor({ soru: "Hangi model en iyi?" }, kota(false))).durum).toBe(200);
  });
  it("kişi başı dakikada 8 soru, sonra yeniden açılır", () => {
    const s = new DakikaSayaci();
    for (let i = 0; i < KISI_DAKIKA; i++) expect(s.izin("a", i)).toBe(true);
    expect(s.izin("a", 100)).toBe(false);
    expect(s.izin("b", 100)).toBe(true);
    expect(s.izin("a", 60_001)).toBe(true);
  });
});
