// site/tests/yonlendirme.test.ts — eski mobil adres ve /tr-nowcast önek soyma.
// İki taban birden test edilir: workers.dev kökü (öneksiz) ve exoristos.dev/tr-nowcast.
import { describe, expect, it } from "vitest";
import { calistir, ctx, MASAUSTU_UA, mockEnv, MOBIL_UA } from "./ortam";
import { veri } from "./veri";

describe("tek sayfa her ekranda", () => {
  it.each([["/", "/"], ["/tr-nowcast/", "/"]])("mobil UA ile GET %s yönlendirilmez", async (yol, asset) => {
    const giden: string[] = [];
    const istek = new Request(`https://site.test${yol}`, { headers: { "user-agent": MOBIL_UA } });
    const yanit = await calistir(istek, mockEnv({ kayit: giden }), ctx);
    expect(yanit.status).toBe(200);
    expect(giden).toEqual([asset]);
  });

  it.each([["/m/", "/"], ["/tr-nowcast/m/", "/tr-nowcast/"], ["/tr-nowcast/m", "/tr-nowcast/"]])(
    "eski mobil adres %s → 308 %s",
    async (yol, hedef) => {
      const yanit = await calistir(new Request(`https://site.test${yol}`), mockEnv(), ctx);
      expect(yanit.status).toBe(308);
      expect(yanit.headers.get("location")).toBe(`https://site.test${hedef}`);
    },
  );

  it("mobil UA ile GET /en/ → 200 (EN masaüstü sayfası yönlendirilmez)", async () => {
    const istek = new Request("https://site.test/en/", {
      headers: { "user-agent": MOBIL_UA },
    });
    const yanit = await calistir(istek, mockEnv(), ctx);
    expect(yanit.status).toBe(200);
    expect(await yanit.text()).toContain("ingilizce");
  });

  it("masaüstü UA ile GET / → 200 (passthrough)", async () => {
    const istek = new Request("https://site.test/", {
      headers: { "user-agent": MASAUSTU_UA },
    });
    const yanit = await calistir(istek, mockEnv(), ctx);
    expect(yanit.status).toBe(200);
    expect(await yanit.text()).toContain("yer tutucu");
  });

  it("mobil UA ile POST /api/sohbet yönlendirilmez (endpoint çalışır)", async () => {
    const istek = new Request("https://site.test/api/sohbet", {
      method: "POST",
      headers: { "user-agent": MOBIL_UA, "content-type": "application/json" },
      body: JSON.stringify({ soru: "enflasyon ne?" }),
    });
    const yanit = await calistir(istek, mockEnv(), ctx);
    expect(yanit.status).toBe(200);
  });
});

describe("base-path öneki (/tr-nowcast altında da servis)", () => {
  it("POST /tr-nowcast/api/sohbet → önek soyulur, sohbet akışı çalışır", async () => {
    const istek = new Request("https://site.test/tr-nowcast/api/sohbet", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ soru: "Yatırım için hangi modelden alayım?" }),
    });
    const yanit = await calistir(istek, mockEnv(), ctx);
    expect(yanit.status).toBe(200);
    const govde = (await yanit.json()) as Record<string, unknown>;
    expect(govde.kaynak).toBe("tavsiye_redi");
  });

  it("GET /tr-nowcast/nowcast.json → ASSETS /nowcast.json yolunu görür, gövde aynen döner", async () => {
    const giden: string[] = [];
    const istek = new Request("https://site.test/tr-nowcast/nowcast.json");
    const yanit = await calistir(istek, mockEnv({ kayit: giden }), ctx);
    expect(yanit.status).toBe(200);
    expect(await yanit.json()).toEqual(veri.nowcast);
    expect(giden).toEqual(["/nowcast.json"]);
  });

  it("GET /tr-nowcast/ (masaüstü) → ASSETS kökü (/) servis eder", async () => {
    const giden: string[] = [];
    const istek = new Request("https://site.test/tr-nowcast/", {
      headers: { "user-agent": MASAUSTU_UA },
    });
    const yanit = await calistir(istek, mockEnv({ kayit: giden }), ctx);
    expect(yanit.status).toBe(200);
    expect(await yanit.text()).toContain("yer tutucu");
    expect(giden).toEqual(["/"]);
  });

  it("slash'sız /tr-nowcast → 308 /tr-nowcast/ (göreli URL tabanı ancak böyle doğru kurulur)", async () => {
    const istek = new Request("https://site.test/tr-nowcast", {
      headers: { "user-agent": MASAUSTU_UA },
    });
    const yanit = await calistir(istek, mockEnv(), ctx);
    expect(yanit.status).toBe(308);
    expect(yanit.headers.get("location")).toBe("https://site.test/tr-nowcast/");
  });

  it("slash'sız /tr-nowcast/en → 308 /tr-nowcast/en/ (dizin normalleşir, önek korunur)", async () => {
    const istek = new Request("https://site.test/tr-nowcast/en", {
      headers: { "user-agent": MASAUSTU_UA },
    });
    const yanit = await calistir(istek, mockEnv(), ctx);
    expect(yanit.status).toBe(308);
    expect(yanit.headers.get("location")).toBe("https://site.test/tr-nowcast/en/");
  });

  it("mobil UA GET /tr-nowcast/en/ → 200 (EN sayfası önek altında da yönlendirilmez)", async () => {
    const istek = new Request("https://site.test/tr-nowcast/en/", {
      headers: { "user-agent": MOBIL_UA },
    });
    const yanit = await calistir(istek, mockEnv(), ctx);
    expect(yanit.status).toBe(200);
    expect(await yanit.text()).toContain("ingilizce");
  });

  it("GET /tr-nowcast/api/sohbet → 405 (dizin normalleştirmesi sohbete dokunmaz)", async () => {
    const istek = new Request("https://site.test/tr-nowcast/api/sohbet", { method: "GET" });
    const yanit = await calistir(istek, mockEnv(), ctx);
    expect(yanit.status).toBe(405);
  });
});
