"""Sürücü serileri (kur, petrol, gıda) için ortak dönüşüm.

Hedef aylık % değişim olduğundan sürücüler de aylık % değişim olarak verilir:
kurun SEVİYESİ sürekli yükseldiği için modele ham girince tahmini bozar.
"""

from __future__ import annotations

import pandas as pd

SURUCULER = ("usd_try_gunluk", "brent_gunluk", "fao_gida_endeks")


def aylik_degisim(kesit: dict[str, pd.DataFrame], ad: str) -> pd.Series | None:
    """Sürücünün aylık % değişimi (PeriodIndex'li); seri yok/boşsa None.

    Değişim takvimdeki bir önceki aya göredir: önceki ay kesitte yoksa o ayın
    değişimi NaN kalır, iki aylık değişim aylık diye etiketlenmez.
    """
    df = kesit.get(ad)
    if df is None or df.empty:
        return None
    s = df["value"].astype(float).dropna()
    if s.empty:
        return None
    s = pd.Series(s.to_numpy(), index=s.index.to_period("M")).sort_index()
    s = s.reindex(pd.period_range(s.index[0], s.index[-1], freq="M"))
    return s.pct_change(fill_method=None) * 100.0
