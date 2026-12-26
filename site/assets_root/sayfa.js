{
// Her tahmincinin iki anlatımı: önce günlük dil, sonra teknik karşılığı. Sıra AD ile aynı.
const ANLAT=EN?[
['The central bank asks people who work in markets what this month will be. This is the average answer.','CBRT Survey of Market Participants, current-month CPI expectation, trimmed mean.'],
['A ready-made AI trained on many other time series. It looks only at past inflation.','Amazon Chronos-2, univariate, no fine-tuning. Point is the median, band is the 10th to 90th percentile.'],
['Looks at the last three months of inflation, plus the dollar, oil and world food prices.','Ridge regression, alpha 1. Inflation at lags 1 to 3, USD/TRY and Brent at lag 1, FAO food index at lag 2.'],
['Google’s ready-made AI. Besides inflation it also sees the dollar, oil and food.','TimesFM 3.0, drivers as past-only covariates, no fine-tuning. Band is the 10th to 90th percentile.'],
['Says that after a jump, inflation drifts back towards its average.','ARIMA(1,0,0) with a constant. Band is the 80% confidence interval.'],
['Counts recent months more than old ones and extends the direction they were heading.','Exponential smoothing, additive trend, no seasonality. Band is 1.28 residual standard deviations.'],
['Says this month will simply repeat last month.','Naive forecast, last observation. Band is the 80th percentile of past absolute errors.'],
['Says this month will repeat the same month last year.','Seasonal naive, lag 12. Band is the 80th percentile of past absolute errors.']]:[
['Merkez Bankası piyasada çalışanlara "bu ay kaç olur?" diye sorar. Bu, cevapların ortalaması.','TCMB Piyasa Katılımcıları Anketi, cari ay aylık TÜFE beklentisi, uygun ortalama.'],
['Başka pek çok veriyle eğitilmiş hazır bir yapay zekâ. Yalnız geçmiş enflasyona bakar.','Amazon Chronos-2, tek değişkenli, ince ayarsız. Nokta medyan, bant %10 ile %90 çeyreklikleri.'],
['Enflasyonun son üç ayına, dolara, petrole ve dünya gıda fiyatlarına bakar.','Ridge regresyonu, alfa 1. Enflasyon 1-3 ay, USD/TRY ve Brent 1 ay, FAO gıda endeksi 2 ay gecikmeli.'],
['Google’ın hazır yapay zekâsı. Enflasyonun yanında doları, petrolü ve gıdayı da görür.','TimesFM 3.0, sürücüler geçmiş kovaryatı, ince ayarsız. Bant %10 ile %90 çeyreklikleri.'],
['"Enflasyon sıçradıysa ardından ortalamasına doğru döner" der.','ARIMA(1,0,0), sabit terimli. Bant %80 güven aralığı.'],
['Yeni ayları eskilerden daha çok sayar ve gidişatı uzatır.','Üstel düzeltme, toplamsal trend, mevsimsellik yok. Bant 1,28 artık standart sapması.'],
['"Geçen ay ne olduysa bu ay da o olur" der.','Naif tahmin, son gözlem. Bant geçmiş mutlak hataların %80 persentili.'],
['"Geçen yıl bu ay ne olduysa yine o olur" der.','Mevsimsel naif, 12 ay gecikme. Bant geçmiş mutlak hataların %80 persentili.']];
const SAYI=EN?['','One','Two','Three','Four','Five','Six','Seven','Eight']:['','Bir','İki','Üç','Dört','Beş','Altı','Yedi','Sekiz'];
const tarih=s=>{const [y,a,g]=s.split('-').map(Number);return (g?g+' ':'')+AY[a-1]+' '+y;};
// Güncelleme her ay veriyi GitHub'a yazar; sayfa oradan okur ki yeniden yayın gerekmesin.
// Oraya ulaşılamazsa sayfayla gelen son kopya kullanılır.
const cek=u=>fetch(u,{signal:AbortSignal.timeout(6000)}).then(r=>{if(!r.ok)throw Error(r.status);return r.json();});
const DEPO='https://raw.githubusercontent.com/Exoristos/tr-nowcast/master/data/site/';
const al=f=>cek(DEPO+f).catch(()=>cek(KOK+f));

/* Bu ayın tahmini */
const harca=$('#harca');
function hesapla(){
  const h=Number(harca.value.replace(/\D/g,''));if(D.orta===null||!h){$('#fark').textContent='';return;}
  const f=binlik(Math.round(Math.abs(h*D.orta/100)));
  $('#fark').textContent=EN?`This month the same shopping takes ${f} lira ${D.orta<0?'less':'more'}.`:`Aynı alışveriş bu ay ${f} lira ${D.orta<0?'daha az':'daha fazla'} tutar.`;
}
harca.oninput=()=>{const h=harca.value.replace(/\D/g,'').slice(0,8);harca.value=h?binlik(Number(h)):'';hesapla();};

function modelSec(i){
  D.secili=i;const f=D.modeller[i],k=KOD.indexOf(f.model);$$('#modeller button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('#mAd').textContent=EN?`${AD[k]} says ${tr(f.point)}%`:`${AD[k]}: ${yz(tr(f.point))}`;$('#mDuz').textContent=ANLAT[k][0];
  $('#mTeknik').textContent=ANLAT[k][1]+(f.lower===null?'':EN?` 80% band ${tr(f.lower)} to ${tr(f.upper)}.`:` %80 bandı ${tr(f.lower)} ile ${tr(f.upper)}.`);uyandir();
}
al('nowcast.json').then(n=>{
  const l=n.forecasts.filter(f=>f.ok&&KOD.includes(f.model)).sort((a,b)=>a.point-b.point),o=l.length>>1,orta=l.length%2?l[o].point:(l[o-1].point+l[o].point)/2;
  const ay=+n.target_month.split('-')[1]-1,y=n.yillik,az=orta<0,sayi=EN?SAYI[l.length].toLowerCase():SAYI[l.length].toLocaleLowerCase('tr');D.orta=orta;D.modeller=l;
  $('#b').textContent=EN?(az?`In ${AY[ay]}, 100 lira of shopping gets ${para(orta)} cheaper.`:`In ${AY[ay]}, 100 lira needs another ${para(orta)}.`):az?`${AYDA[ay]} 100 liralık alışveriş ${para(orta)} ucuzluyor.`:`${AYDA[ay]} 100 liranın yanına ${para(orta)} daha lazım.`;
  $('#basTeknik').textContent=EN?`CPI forecast for ${tarih(n.target_month)}: ${yz(tr(orta))} month on month. Median of ${sayi} models, made on ${tarih(n.generated_at)}.`:`${tarih(n.target_month)} aylık TÜFE tahmini ${yz(tr(orta))}. ${SAYI[l.length]} modelin ortancası, ${tarih(n.generated_at)} günü üretildi.`;
  $('#kareTeknik').textContent=y?(EN?`If it holds, annual inflation comes to ${yz(tr(y.point))}, with a band of ${tr(y.lower)} to ${tr(y.upper)}.`:`Tahmin tutarsa yıllık enflasyon ${yz(tr(y.point))} olur; bandı ${tr(y.lower)} ile ${tr(y.upper)}.`):(EN?'1 percent means 1 lira in 100.':'Yüzde 1, 100 lirada 1 lira demektir.');
  $('#ihtOrta b').textContent=EN?`median ${yz(tr(orta))}`:`ortanca ${yz(tr(orta))}`;
  $('#modeller').replaceChildren(...l.map((f,i)=>{const b=yap('button','',AD[KOD.indexOf(f.model)]);b.type='button';b.onclick=()=>modelSec(i);return b;}));
  hesapla();modelSec(Math.max(0,l.findIndex(f=>f.model==='bridge')));
  const gun=Math.floor((Date.now()-new Date(n.generated_at+'T00:00'))/864e5),not=[];
  if(!l.some(f=>f.model==='anket_pka'))not.push(EN?'The economist survey for this month is not in yet.':'Bu ayın ekonomist anketi henüz gelmedi.');
  if(gun>35)not.push(EN?`No new forecast for ${gun} days.`:`${gun} gündür yeni tahmin gelmedi.`);
  $('#hNot').textContent=not.join(' ');uyandir();
}).catch(e=>{console.error(e);$('#basTeknik').textContent=EN?'The forecast did not load. Try reloading the page.':'Tahmin yüklenemedi. Sayfayı yenilemeyi dene.';});

/* Geçmiş: noktalar gerçekleşeni, kırmızı çizgi seçilen tahminciyi gösterir. */
const svg=$('#gecmisCizgi'),kaydir=$('#ayKaydir');
function gecmis(){
  const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  const {g}=D.skor,t=D.skor.t[D.kim],n=g.length,{bo,al:alt}=gecmisOlcek(),X=i=>(i+.5)*W/n,Y=v=>(bo-v)/(bo-alt)*H,l=[],dar=W<600,i=D.yer;
  for(let v=dar?4:2;v<bo;v+=dar?4:2)l.push(cizgi('line',{x1:0,x2:W,y1:Y(v),y2:Y(v),class:'iz'}),cizgi('text',{x:0,y:Y(v)-6},yz(v)));
  for(let k=0;k<n;k+=dar?24:12)l.push(cizgi('text',{x:k*W/n,y:H+24},2019+k/12));
  let d='',kopuk=true;t.forEach((v,k)=>{if(v===null){kopuk=true;return;}d+=(kopuk?'M':'L')+X(k)+' '+Y(v);kopuk=false;});
  l.push(cizgi('line',{x1:0,x2:W,y1:Y(0),y2:Y(0),class:'d'}),cizgi('path',{d,class:'t'}));if(t[i]!==null)l.push(cizgi('circle',{cx:X(i),cy:Y(t[i]),r:7,class:'n'}));
  svg.replaceChildren(...l);kaydir.max=n-1;kaydir.value=i;kaydir.setAttribute('aria-valuetext',ayAdi(i));
  const v=t[i],e=g[i],isaret=v=>(v<0?'−':'')+para(v);
  $('#gDuz').replaceChildren(yap('b','',ayAdi(i)+'. '),v===null?(EN?`${AD[D.kim]} made no forecast; it came to ${isaret(e)} per 100 lira.`:`${AD[D.kim]} tahmin yapmadı; 100 lirada ${isaret(e)} çıktı.`):EN?`${AD[D.kim]} said ${isaret(v)} per 100 lira. It came to ${isaret(e)}.`:`${AD[D.kim]} 100 lirada ${isaret(v)} dedi, ${isaret(e)} çıktı.`);
  $('#gTeknik').textContent=v===null?(EN?`Actual ${yz(tr(e))}.`:`Gerçekleşen ${yz(tr(e))}.`):EN?`Forecast ${yz(tr(v))}, actual ${yz(tr(e))}, absolute error ${tr(Math.abs(v-e))} points.`:`Tahmin ${yz(tr(v))}, gerçekleşen ${yz(tr(e))}, mutlak hata ${tr(Math.abs(v-e))} puan.`;uyandir();
}
$('#kimler').append(...AD.map((ad,i)=>{const b=yap('button','',ad);b.type='button';b.setAttribute('aria-pressed',i===D.kim);b.onclick=()=>{D.kim=i;[...$('#kimler').children].forEach((d,j)=>d.setAttribute('aria-pressed',i===j));gecmis();};return b;}));
kaydir.oninput=()=>{D.yer=+kaydir.value;gecmis();};
const bul=e=>{const r=svg.getBoundingClientRect(),i=Math.floor((e.clientX-r.left)/r.width*D.skor.g.length);if(i>=0&&i<D.skor.g.length&&i!==D.yer){D.yer=i;gecmis();}};
svg.parentNode.onpointermove=svg.parentNode.onpointerdown=bul;new ResizeObserver(gecmis).observe(svg);

/* Sıralama. n=0 tüm aylar; tahmini olmayan ay o modelin ortalamasına girmez. */
let bant=null;
const hata=n=>D.skor.t.map(t=>{const h=t.map((v,i)=>v===null?null:v-D.skor.g[i]).slice(-n).filter(v=>v!==null),o=f=>h.reduce((a,b)=>a+f(b),0)/h.length;return h.length?{mae:o(Math.abs),rmse:Math.sqrt(o(v=>v*v))}:null;});
function sirala(){
  const m=hata(D.donem);D.sira=m.map((_,i)=>i).sort((a,b)=>(m[a]?.mae??99)-(m[b]?.mae??99));
  $('#tablo').replaceChildren(...D.sira.map(i=>{const e=m[i],h=bant?.find(z=>z.model===KOD[i]&&z.window===(D.donem?'son 24 ay':'2019→bugün'))?.hit80_rate,r=yap('li');
    r.append(yap('b','',AD[i]),yap('span'),yap('b','',e?para(e.mae):'–'),yap('span','',e?tr(e.mae):'–'),yap('span','',e?tr(e.rmse):'–'),yap('span','',h===undefined?'–':yz(Math.round(h*100))));return r;}));
  // Başlık anketin önde olduğunu söylüyor; yeni ay bunu değiştirirse yazı da değişsin.
  const bir=n=>{const h=hata(n).map(e=>e?.mae??99);return h.indexOf(Math.min(...h));},a=bir(0),z=bir(24);
  if(a||z)$('#siraBas').textContent=a?(EN?`Leading now: ${AD[a]}.`:`Şu an önde: ${AD[a]}.`):(EN?'Over the long run, humans still lead.':'Uzun vadede hâlâ insan önde.');
  uyandir();
}
$$('#donem button').forEach(b=>b.onclick=()=>{$$('#donem button').forEach(d=>d.setAttribute('aria-pressed',d===b));D.donem=+b.dataset.n;sirala();});
function eriBas(){const e=D.skor.g.reduce((a,v)=>a*(1+v/100),1),k=100/e;$('#erBas').textContent=EN?`100 lira from the end of 2018 now does the work of ${tr(k,1)}.`:`2018 sonundaki 100 lira, bugün ${tr(k,1)} liralık iş görüyor.`;}
sirala();eriBas();D.kur();
al('scores.json').then(s=>{bant=s.scores;sirala();}).catch(e=>console.warn('bant isabeti yüklenemedi',e));
cek(DEPO+'oyun.json').then(o=>{if(o.t?.length!==AD.length||o.g?.length<VERI.g.length)return;if(D.yer===D.skor.g.length-1)D.yer=o.g.length-1;D.skor=o;sirala();gecmis();eriBas();}).catch(e=>console.warn('sıralama yayınla gelen kopyadan',e));

/* Soru */
const q=$('#q'),cevap=$('#cevap');
$$('#ornek button').forEach(b=>b.onclick=()=>{q.value=b.textContent;$('#f').requestSubmit();});
$('#f').onsubmit=async e=>{
  e.preventDefault();const soru=q.value.trim();if(!soru){q.focus();return;}cevap.textContent=EN?'Looking…':'Bakıyorum…';D.dusunuyor=true;uyandir();
  try{const r=await fetch(KOK+'api/sohbet',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({soru,dil:EN?'en':'tr'})});if(r.status===429){cevap.textContent=EN?'Too many questions at once. Try again in a minute.':'Çok hızlı soru geldi. Bir dakika sonra tekrar dene.';return;}if(!r.ok)throw Error(r.status);const y=await r.json();cevap.textContent=y.cevap+(y.dikkat?`\n\n${EN?'Note: one of these numbers is not in the site data.':'Dikkat: '+y.dikkat}`:'');}
  catch(h){console.warn(h);cevap.textContent=EN?'No answer right now. Questions only work on the live site.':'Şu an cevap alamadım. Soru gönderme yalnız canlı sitede çalışır.';}
  finally{D.dusunuyor=false;uyandir();}
};
}
