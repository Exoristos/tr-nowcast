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
let orta=null;
const harca=$('#harca');
function hesapla(){
  const h=Number(harca.value.replace(/\D/g,''));if(orta===null||!h){$('#fark').textContent='';return;}
  const f=Math.round(Math.abs(h*orta/100)).toLocaleString(EN?'en-US':'tr-TR');
  $('#fark').textContent=EN?`The same shopping costs ${f} lira ${orta<0?'less':'more'} than last month.`:`Aynı alışveriş geçen aya göre ${f} lira ${orta<0?'ucuz':'pahalı'}.`;
}
harca.oninput=()=>{const h=harca.value.replace(/\D/g,'').slice(0,9);harca.value=h?Number(h).toLocaleString(EN?'en-US':'tr-TR'):'';hesapla();};

function modeller(l){
  const en=Math.floor(Math.min(0,...l.map(f=>f.lower??f.point))),bo=Math.ceil(Math.max(...l.map(f=>f.upper??f.point))),X=v=>(v-en)/(bo-en)*100+'%';
  const sec=i=>{const f=l[i],k=KOD.indexOf(f.model);document.querySelectorAll('#modeller button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    $('#mAd').textContent=AD[k];$('#mPazar').textContent=ANLAT[k][0];$('#mSayi').textContent=tr(f.point);$('#mPara').textContent=(EN?'per 100 lira: ':'100 lirada ')+(f.point<0?'−':'')+para(f.point);$('#mRapor').textContent=ANLAT[k][1];$('#mBant').textContent=f.lower===null?'':EN?`80% band: ${tr(f.lower)} to ${tr(f.upper)}.`:`%80 bandı: ${tr(f.lower)} ile ${tr(f.upper)} arası.`;};
  $('#modeller').replaceChildren(...l.map((f,i)=>{
    const li=yap('li'),b=yap('button'),iz=yap('span','iz'),u=yap('u'),n=yap('b');b.type='button';u.style.left=X(orta);n.style.left=X(f.point);
    if(f.lower!==null){const bant=yap('i');bant.style.left=X(f.lower);bant.style.right=100-parseFloat(X(f.upper))+'%';iz.append(bant);}
    iz.append(u,n);b.append(yap('span','ad',AD[KOD.indexOf(f.model)]),iz,yap('span','deger',tr(f.point)));b.onclick=()=>sec(i);li.append(b);return li;}));
  const o=$('#olcek');o.replaceChildren();for(let v=en;v<=bo;v++){const e=yap('span','',yz(tr(v,0)));e.style.left=X(v);o.append(e);}
  sec(Math.max(0,l.findIndex(f=>f.model==='bridge')));
}
al('nowcast.json').then(n=>{
  const l=n.forecasts.filter(f=>f.ok&&KOD.includes(f.model)).sort((a,b)=>a.point-b.point),o=l.length>>1;orta=l.length%2?l[o].point:(l[o-1].point+l[o].point)/2;
  const ay=+n.target_month.split('-')[1]-1,y=n.yillik,az=orta<0;
  $('#b').textContent=EN?`How much are prices rising in ${AY[ay]}?`:`${AYDA[ay]} fiyatlar ne kadar artıyor?`;
  $('#sayi').textContent=tr(orta);
  $('#pazarCumle').textContent=EN?`100 lira of shopping ${az?'gets cheaper by':'goes up by'} ${para(orta)}.`:az?`100 liralık alışveriş ${para(orta)} ucuzluyor.`:`100 liralık alışverişe ${para(orta)} ekleniyor.`;
  $('#raporCumle').textContent=EN?`CPI for ${tarih(n.target_month)} is forecast at ${tr(orta)}% month on month.`:`${tarih(n.target_month)} için aylık TÜFE tahmini ${yz(tr(orta))}.`;
  $('#aralik').textContent=tr(l[0].point)+(EN?' to ':' ile ')+tr(l.at(-1).point);$('#yillik').textContent=y?yz(tr(y.point)):'–';$('#kesit').textContent=tarih(n.generated_at);
  $('#modelBas').textContent=EN?`${SAYI[l.length]} models, ${l.length>1?SAYI[l.length].toLowerCase()+' different answers':'one answer'}.`:`${SAYI[l.length]} model, ${SAYI[l.length].toLocaleLowerCase('tr')} ayrı cevap.`;
  hesapla();modeller(l);
  const gun=Math.floor((Date.now()-new Date(n.generated_at+'T00:00'))/864e5),not=[];
  if(!l.some(f=>f.model==='anket_pka'))not.push(EN?'The economist survey for this month is not in yet.':'Bu ayın ekonomist anketi henüz gelmedi.');
  if(gun>35)not.push(EN?`No new forecast for ${gun} days.`:`${gun} gündür yeni tahmin gelmedi.`);
  $('#hNot').textContent=not.join(' ');
}).catch(e=>{console.error(e);$('#pazarCumle').textContent=EN?'The forecast did not load.':'Tahmin yüklenemedi.';$('#raporCumle').textContent=EN?'The data file could not be reached. Try reloading the page.':'Veri dosyasına ulaşılamadı. Sayfayı yenilemeyi dene.';$('#modelBas').textContent=EN?'The model forecasts did not load.':'Modellerin tahminleri yüklenemedi.';});

/* Geçmiş ve sıralama aynı veriden beslenir. */
let skor=VERI,donem=0,kim=2,yer=VERI.g.length-1,bant=null;
const svg=$('#gecmisCizim'),kaydir=$('#ayKaydir');let sol=0,genis=1;
function gecmis(){
  const W=svg.clientWidth,H=svg.clientHeight;if(!H)return;const t=skor.t[kim],n=skor.g.length,hep=[...skor.g,...t.filter(v=>v!==null)],bo=Math.max(...hep)*1.04,al2=Math.min(0,...hep);
  sol=38;genis=(W-sol)/n;const Y=v=>16+(bo-v)/(bo-al2)*(H-46),l=[],G=[];
  for(let v=0;v<bo;v+=W<600?4:2)l.push(cizgi('line',{x1:sol,x2:W,y1:Y(v),y2:Y(v),class:'ince'}),cizgi('text',{x:0,y:Y(v)+5},yz(v)));
  const adim=W<600?2:1;for(let i=0;i<n;i+=12*adim)l.push(cizgi('text',{x:sol+i*genis,y:H-6},2019+i/12));
  const kutu=(v,i,c)=>cizgi('rect',{x:sol+i*genis,width:Math.max(1,genis-(genis>6?2:.6)),y:Y(Math.max(v,0)),height:Math.abs(Y(v)-Y(0)),class:c});
  t.forEach((v,i)=>{if(v!==null)l.push(kutu(v,i,'f'));});skor.g.forEach((v,i)=>G.push(kutu(v,i,'g')));
  const m=Math.max(skor.g[yer],t[yer]??0),x=sol+yer*genis;
  svg.replaceChildren(...l,...G,cizgi('rect',{x:x-2,width:genis+2,y:Y(m)-3,height:Y(Math.min(0,t[yer]??0))-Y(m)+6,class:'yer'}));
  kaydir.max=n-1;kaydir.value=yer;kaydir.setAttribute('aria-valuetext',ayAdi(yer));
  const g=skor.g[yer],v=t[yer],f=v===null?null:Math.abs(v-g),isaret=v=>(v<0?'−':'')+para(v);
  $('#gAy').textContent=ayAdi(yer);
  $('#gPazar').textContent=v===null?(EN?`${AD[kim]} made no forecast. It turned out to be ${isaret(g)} per 100 lira.`:`${AD[kim]} tahmin yapmadı. 100 lirada ${isaret(g)} çıktı.`):EN?`${AD[kim]} said ${isaret(v)} per 100 lira. It turned out to be ${isaret(g)}.`:`${AD[kim]} 100 lirada ${isaret(v)} dedi, ${isaret(g)} çıktı.`;
  $('#gRapor').textContent=v===null?(EN?`Actual ${tr(g)}%.`:`Gerçekleşen ${yz(tr(g))}.`):EN?`Forecast ${tr(v)}%, actual ${tr(g)}%, absolute error ${tr(f)} points.`:`Tahmin ${yz(tr(v))}, gerçekleşen ${yz(tr(g))}, mutlak hata ${tr(f)} puan.`;
}
$('#kimler').append(...AD.map((ad,i)=>{const b=yap('button','sade',ad);b.type='button';b.setAttribute('aria-pressed',i===kim);b.onclick=()=>{kim=i;[...$('#kimler').children].forEach((d,j)=>d.setAttribute('aria-pressed',i===j));gecmis();};return b;}));
kaydir.oninput=()=>{yer=+kaydir.value;gecmis();};
const bul=e=>{const i=Math.floor((e.clientX-svg.getBoundingClientRect().left-sol)/genis);if(i>=0&&i<skor.g.length&&i!==yer){yer=i;gecmis();}};
svg.onpointermove=svg.onpointerdown=bul;
new ResizeObserver(gecmis).observe(svg);

// n=0 tüm ayları alır. Tahmini olmayan ay o modelin ortalamasına girmez.
const hata=n=>skor.t.map(t=>{const h=t.map((v,i)=>v===null?null:v-skor.g[i]).slice(-n).filter(v=>v!==null),o=f=>h.reduce((a,b)=>a+f(b),0)/h.length;return h.length?{mae:o(Math.abs),rmse:Math.sqrt(o(v=>v*v))}:null;});
const satir=AD.map(ad=>{const r=yap('tr'),h=yap('th','',ad),c=yap('td','cubuk'),i=yap('i');h.scope='row';c.setAttribute('aria-hidden','true');c.append(i);r.append(h,c,yap('td','pz'),yap('td','rp'),yap('td','rp'),yap('td','rp'));return r;});
function sirala(){
  const m=hata(donem),s=m.map((_,i)=>i).sort((a,b)=>(m[a]?.mae??99)-(m[b]?.mae??99)),en=Math.max(...m.map(e=>e?.mae??0));
  $('#tablo').replaceChildren(...s.map(i=>{const r=satir[i],e=m[i],d=r.children,b=bant?.find(z=>z.model===KOD[i]&&z.window===(donem?'son 24 ay':'2019→bugün'))?.hit80_rate;
    d[1].firstChild.style.transform=`scaleX(${e?e.mae/en:0})`;d[2].replaceChildren(...(e?para(e.mae).split(' ').flatMap((x,j)=>j?[' ',x]:[x]):['–']));d[3].textContent=e?tr(e.mae):'–';d[4].textContent=e?tr(e.rmse):'–';d[5].textContent=b===undefined?'–':yz(Math.round(b*100));return r;}));
  // Başlık anketin önde olduğunu söylüyor; yeni ay bunu değiştirirse yazı da değişsin.
  const bir=n=>{const h=hata(n).map(e=>e?.mae??99);return h.indexOf(Math.min(...h));},a=bir(0),z=bir(24);
  if(a||z)$('#siraBas').textContent=a?(EN?`Leading now: ${AD[a]}.`:`Şu an önde: ${AD[a]}.`):(EN?'Over the long run, humans still lead.':'Uzun vadede hâlâ insan önde.');
}
document.querySelectorAll('#donem button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#donem button').forEach(d=>d.setAttribute('aria-pressed',d===b));donem=+b.dataset.n;sirala();});
sirala();
al('scores.json').then(s=>{bant=s.scores;sirala();}).catch(e=>console.warn('bant isabeti yüklenemedi',e));
cek(DEPO+'oyun.json').then(o=>{if(o.t?.length!==AD.length||o.g?.length<VERI.g.length)return;if(yer===skor.g.length-1)yer=o.g.length-1;skor=o;sirala();gecmis();}).catch(e=>console.warn('sıralama yayınla gelen kopyadan',e));

/* Soru */
const q=$('#q'),cevap=$('#cevap');
document.querySelectorAll('.ornek button').forEach(b=>b.onclick=()=>{q.value=b.textContent;$('#f').requestSubmit();});
$('#f').onsubmit=async e=>{
  e.preventDefault();const soru=q.value.trim();if(!soru){q.focus();return;}cevap.textContent=EN?'Looking…':'Bakıyorum…';
  try{const r=await fetch(KOK+'api/sohbet',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({soru,dil:EN?'en':'tr'})});if(r.status===429){cevap.textContent=EN?'Too many questions at once. Try again in a minute.':'Çok hızlı soru geldi. Bir dakika sonra tekrar dene.';return;}if(!r.ok)throw Error(r.status);const y=await r.json();cevap.textContent=y.cevap+(y.dikkat?`\n\n${EN?'Note: one of these numbers is not in the site data.':'Dikkat: '+y.dikkat}`:'');}
  catch(h){console.warn(h);cevap.textContent=EN?'No answer right now. Questions only work on the live site.':'Şu an cevap alamadım. Soru gönderme yalnız canlı sitede çalışır.';}
};
}
