// Yapay zekâya giden soruların sayacı. Cloudflare'ın hazır "ratelimit" bağlaması her
// makinede ayrı saydığı için 30 ardışık soruyu bile durdurmadı (2026-12-26 denemesi);
// Durable Object tek yerde sayar.
import { DurableObject } from "cloudflare:workers";

export const KISI_DAKIKA = 8;
export const TOPLAM_GUN = 500;

/** Son bir dakikadaki soruları kişi başına tutar. IP yalnız bellekte durur, saklanmaz. */
export class DakikaSayaci {
  private kayit = new Map<string, number[]>();

  izin(kisi: string, simdi: number): boolean {
    for (const [k, zamanlar] of this.kayit) {
      const taze = zamanlar.filter((z) => simdi - z < 60_000);
      if (taze.length > 0) this.kayit.set(k, taze);
      else this.kayit.delete(k);
    }
    const benim = this.kayit.get(kisi) ?? [];
    if (benim.length >= KISI_DAKIKA) return false;
    this.kayit.set(kisi, [...benim, simdi]);
    return true;
  }
}

export class Kota extends DurableObject {
  private dakika = new DakikaSayaci();

  async izin(kisi: string): Promise<boolean> {
    const simdi = Date.now();
    const gun = new Date(simdi).toISOString().slice(0, 10);
    const kayit = await this.ctx.storage.get<{ gun: string; adet: number }>("gun");
    const adet = kayit?.gun === gun ? kayit.adet : 0;
    if (adet >= TOPLAM_GUN || !this.dakika.izin(kisi, simdi)) return false;
    await this.ctx.storage.put("gun", { gun, adet: adet + 1 });
    return true;
  }
}
