{
const KOK=EN?'../':'';
const KOD={anket_pka:0,chronos2_uni:1,bridge:2,timesfm3_mv:3,arima:4,ets:5,naive:6,seasonal_naive:7};
const tablo=$('#tablo');tablo.append(...AD.map(ad=>{const l=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b');s.textContent=ad;l.append(s,b);return l;}));
function sirala(n){
  const m=VERI.t.map(t=>t.slice(-n).reduce((s,v,i)=>s+Math.abs(v-VERI.g[VERI.g.length-n+i]),0)/n),s=m.map((_,i)=>i).sort((a,b)=>m[a]-m[b]),en=Math.max(...m);
  s.forEach((i,k)=>{const l=tablo.children[i];l.style.setProperty('--k',k);l.style.setProperty('--o',m[i]/en);l.lastChild.textContent=tr(m[i]);l.setAttribute('aria-posinset',k+1);});
}
document.querySelectorAll('.sec button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.sec button').forEach(d=>d.setAttribute('aria-pressed',d===b));sirala(+b.dataset.n);});sirala(VERI.g.length);

const tarih=s=>{const [y,a,g]=s.split('-').map(Number);return (g?g+' ':'')+AY[a-1]+' '+y;};
// Güncelleme her ay veriyi GitHub'a yazar; sayfa oradan okur ki yeniden yayın gerekmesin.
// Oraya ulaşılamazsa sayfayla gelen son kopya kullanılır.
const al=u=>fetch(u,{signal:AbortSignal.timeout(6000)}).then(r=>{if(!r.ok)throw Error(r.status);return r.json();});
al('https://raw.githubusercontent.com/Exoristos/tr-nowcast/master/data/site/nowcast.json').catch(()=>al(KOK+'nowcast.json')).then(n=>{
  const l=n.forecasts.filter(f=>f.ok).sort((a,b)=>a.point-b.point),o=l.length>>1,med=l.length%2?l[o].point:(l[o-1].point+l[o].point)/2;
  $('#hAy').textContent=tarih(n.target_month);fiyat($('#hSayi'),med,2);$('#hAlt').textContent=EN?`Monthly rise, median of ${l.length} models`:`Aylık artış, ${l.length} modelin ortancası`;
  $('#hList').append(...l.map(f=>{const e=document.createElement('li'),b=document.createElement('b');b.textContent=yz(tr(f.point));e.append(AD[KOD[f.model]]??f.model,b);return e;}));
  const gun=Math.floor((Date.now()-new Date(n.generated_at+'T00:00'))/864e5);
  $('#hNot').textContent=EN?`Made on ${tarih(n.generated_at)}. If it holds, yearly inflation will be ${tr(n.yillik.point)}%.`+(gun>35?` No new forecast for ${gun} days.`:''):`${tarih(n.generated_at)} günü üretildi. Bu tahmin tutarsa yıllık enflasyon %${tr(n.yillik.point)} olur.`+(gun>35?` ${gun} gündür yeni tahmin gelmedi.`:'');
}).catch(e=>{console.error(e);$('#hAy').textContent=EN?'Forecast did not load':'Tahmin yüklenemedi';$('#hNot').textContent=EN?'The data file could not be reached. Try reloading the page.':'Veri dosyasına ulaşılamadı. Sayfayı yenilemeyi dene.';});

const q=$('#q'),cevap=$('#cevap');
document.querySelectorAll('.ornek button').forEach(b=>b.onclick=()=>{q.value=b.textContent;q.focus();});
$('#f').onsubmit=async e=>{
  e.preventDefault();const soru=q.value.trim();if(!soru){q.focus();return;}cevap.textContent=EN?'Looking…':'Bakıyorum…';
  try{const r=await fetch(KOK+'api/sohbet',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({soru})});if(!r.ok)throw Error(r.status);const y=await r.json();cevap.textContent=y.cevap+(y.dikkat?`\n\n${EN?'Note':'Dikkat'}: ${y.dikkat}`:'');}
  catch(h){console.warn(h);cevap.textContent=EN?'No answer right now. Questions only work on the live site.':'Şu an cevap alamadım. Soru gönderme yalnız canlı sitede çalışır.';}
};
}
