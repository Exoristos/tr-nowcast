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
const cek=u=>{const d=new AbortController(),z=setTimeout(()=>d.abort(),6000);return fetch(u,{signal:d.signal}).finally(()=>clearTimeout(z)).then(r=>{if(!r.ok)throw Error(r.status);return r.json();});};
const DEPO='https://raw.githubusercontent.com/Exoristos/tr-nowcast/master/data/site/';
const al=f=>cek(DEPO+f).catch(()=>cek(KOK+f));

/* Bu ayın tahmini */
let orta=null,simdi={},hedefAy=null,skor=VERI,kim=2,uzun=false,yer=null,donem=0,bant=null;
const isaret=v=>(v<0?'−':'')+para(v),harca=$('#harca');
function hesapla(){
  const h=Number(harca.value.replace(/\D/g,''));if(orta===null||!h){$('#fark').textContent='';return;}
  $('#fark').textContent=(orta<0?'−':'+')+binlik(Math.round(Math.abs(h*orta/100)))+' lira';
}
harca.oninput=()=>{const h=harca.value.replace(/\D/g,'').slice(0,8);harca.value=h?binlik(Number(h)):'';hesapla();};

function modeller(l){
  const en=Math.floor(Math.min(0,...l.map(f=>f.lower??f.point))),bo=Math.ceil(Math.max(...l.map(f=>f.upper??f.point))),X=v=>(v-en)/(bo-en)*100;
  const sec=i=>{const f=l[i],k=KOD.indexOf(f.model);$$('#modeller button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    $('#mAd').textContent=AD[k];$('#mSayi').textContent=yz(tr(f.point));$('#mDuz').textContent=ANLAT[k][0];
    $('#mTeknik').textContent=ANLAT[k][1]+(f.lower===null?'':EN?` 80% band ${tr(f.lower)} to ${tr(f.upper)}.`:` %80 bandı ${tr(f.lower)} ile ${tr(f.upper)}.`);};
  $('#modeller').replaceChildren(...l.map((f,i)=>{
    const li=yap('li'),b=yap('button'),iz=yap('span','iz'),u=yap('u'),n=yap('b');b.type='button';u.style.left=X(orta)+'%';n.style.left=X(f.point)+'%';
    if(f.lower!==null){const c=yap('i');c.style.left=X(f.lower)+'%';c.style.right=100-X(f.upper)+'%';iz.append(c);}
    iz.append(u,n);b.append(yap('span','ad',AD[KOD.indexOf(f.model)]),iz,yap('span','deger',tr(f.point)));b.onclick=()=>sec(i);li.append(b);return li;}));
  $('#olcek').replaceChildren(...Array.from({length:bo-en+1},(_,j)=>{const e=yap('span','',yz(tr(en+j,0)));e.style.left=X(en+j)+'%';return e;}));
  sec(Math.max(0,l.findIndex(f=>f.model==='bridge')));
}
al('nowcast.json').then(n=>{
  const l=n.forecasts.filter(f=>f.ok&&KOD.includes(f.model)).sort((a,b)=>a.point-b.point),o=l.length>>1;orta=l.length%2?l[o].point:(l[o-1].point+l[o].point)/2;
  const [yil,ay]=n.target_month.split('-').map(Number),y=n.yillik,az=orta<0,sayi=SAYI[l.length].toLocaleLowerCase(EN?'en':'tr');
  hedefAy=(yil-2019)*12+ay-1;simdi=Object.fromEntries(l.map(f=>[KOD.indexOf(f.model),f]));
  $('#b').textContent=EN?`How much are prices rising in ${AY[ay-1]} ${yil}?`:`${AYDA[ay-1]} fiyatlar ne kadar artıyor?`;
  $('#sayi').textContent=yz(tr(orta));
  $('#duz').textContent=EN?`100 lira of shopping ${az?'gets cheaper by':'goes up by'} ${para(orta)}.`:az?`100 liralık alışveriş ${para(orta)} ucuzluyor.`:`100 liralık alışverişe ${para(orta)} ekleniyor.`;
  $('#teknik').textContent=EN?`Monthly CPI forecast, median of ${sayi} models. Made on ${tarih(n.generated_at)}, before the official figure.`:`Aylık TÜFE tahmini, ${sayi} modelin ortancası. ${tarih(n.generated_at)} günü, resmî açıklamadan önce üretildi.`;
  $('#aralik').textContent=tr(l[0].point)+(EN?' to ':' ile ')+tr(l[l.length-1].point);$('#yillik').textContent=y?yz(tr(y.point)):'–';
  $('#modelBas').textContent=EN?`${SAYI[l.length]} models, ${sayi} different answers`:`${SAYI[l.length]} model, ${sayi} ayrı cevap`;
  yer=null;hesapla();modeller(l);grafik();
  const gun=Math.floor((Date.now()-new Date(n.generated_at+'T00:00'))/864e5),not=[];
  if(!l.some(f=>f.model==='anket_pka'))not.push(EN?'The economist survey for this month is not in yet.':'Bu ayın ekonomist anketi henüz gelmedi.');
  if(gun>35)not.push(EN?`No new forecast for ${gun} days.`:`${gun} gündür yeni tahmin gelmedi.`);
  $('#hNot').textContent=not.join(' ');
}).catch(e=>{console.error(e);$('#duz').textContent=EN?'The forecast did not load.':'Tahmin yüklenemedi.';$('#teknik').textContent=EN?'The data file could not be reached. Try reloading the page.':'Veri dosyasına ulaşılamadı. Sayfayı yenilemeyi dene.';});

/* Ana grafik: beyaz gerçekleşen, yeşil seçilen tahminci. Son açıklanan aydan sonra yalnız tahmin var. */
const svg=$('#grafik'),kaydir=$('#ayKaydir');let bas=0,son=0,X0=0,XA=1;
function grafik(){
  const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
  const g=skor.g,t=skor.t[kim],n=g.length,f=hedefAy===n?simdi[kim]:null,dar=W<560;son=f?n:n-1;bas=uzun?0:Math.max(0,n-(dar?24:36));
  const v=[];for(let i=bas;i<n;i++){v.push(g[i]);if(t[i]!==null)v.push(t[i]);}if(f)v.push(f.point,f.upper??f.point,f.lower??f.point);
  const bo=Math.max(...v)*1.06,al2=Math.min(0,...v)*1.1,Y=q=>14+(bo-q)/(bo-al2)*(H-48);X0=44;XA=(W-X0-14)/(son-bas);const X=i=>X0+(i-bas)*XA,l=[],ad=bo>9?(dar?4:2):dar?2:1;
  for(let q=Math.ceil(al2/ad)*ad;q<bo;q+=ad)l.push(cizgi('line',{x1:X0,x2:W,y1:Y(q),y2:Y(q),class:q?'iz':'sifir'}),cizgi('text',{x:0,y:Y(q)+5},yz(tr(q,0))));
  for(let i=Math.ceil(bas/12)*12;i<=son;i+=12)l.push(cizgi('text',{x:X(i),y:H-6,'text-anchor':i===bas?'start':'middle'},2019+i/12));
  if(f&&f.lower!==null){l.push(cizgi('rect',{x:X(n)-6,width:12,y:Y(f.upper),height:Y(f.lower)-Y(f.upper),rx:6,class:'bant'}));}
  const yol=(a,b)=>{let d='',k=true;for(let i=a;i<=b;i++){const q=i<n?t[i]:f.point;if(q===null){k=true;continue;}d+=(k?'M':'L')+X(i).toFixed(1)+' '+Y(q).toFixed(1);k=false;}return d;};
  l.push(cizgi('path',{d:yol(bas,son),class:'tahmin'}),cizgi('path',{d:g.slice(bas).map((q,i)=>(i?'L':'M')+X(bas+i).toFixed(1)+' '+Y(q).toFixed(1)).join(''),class:'gercek'}));
  if(yer===null||yer<bas||yer>son)yer=son;const q=yer<n?t[yer]:f.point;
  l.push(cizgi('line',{x1:X(yer),x2:X(yer),y1:14,y2:H-34,class:'imlec'}));if(q!==null)l.push(cizgi('circle',{cx:X(yer),cy:Y(q),r:7,class:'nt'}));if(yer<n)l.push(cizgi('circle',{cx:X(yer),cy:Y(g[yer]),r:7,class:'ng'}));
  svg.replaceChildren(...l);kaydir.min=bas;kaydir.max=son;kaydir.value=yer;kaydir.setAttribute('aria-valuetext',ayAdi(yer));
  const A=AD[kim];$('#gAy').textContent=ayAdi(yer);
  $('#gDuz').textContent=yer>=n?(EN?`${A} expects ${isaret(q)} per 100 lira. The real figure is not out yet.`:`${A} 100 lirada ${isaret(q)} bekliyor. Gerçek sayı henüz açıklanmadı.`):q===null?(EN?`${A} made no forecast. It came to ${isaret(g[yer])} per 100 lira.`:`${A} tahmin yapmadı. 100 lirada ${isaret(g[yer])} çıktı.`):EN?`${A} said ${isaret(q)} per 100 lira. It came to ${isaret(g[yer])}.`:`${A} 100 lirada ${isaret(q)} dedi, ${isaret(g[yer])} çıktı.`;
  $('#gTeknik').textContent=yer>=n?(EN?`Forecast ${yz(tr(q))}`:`Tahmin ${yz(tr(q))}`)+(f.lower===null?'':EN?`, 80% band ${tr(f.lower)} to ${tr(f.upper)}`:`, %80 bandı ${tr(f.lower)} ile ${tr(f.upper)}`)+'.':q===null?(EN?`Actual ${yz(tr(g[yer]))}.`:`Gerçekleşen ${yz(tr(g[yer]))}.`):EN?`Forecast ${yz(tr(q))}, actual ${yz(tr(g[yer]))}, absolute error ${tr(Math.abs(q-g[yer]))} points.`:`Tahmin ${yz(tr(q))}, gerçekleşen ${yz(tr(g[yer]))}, mutlak hata ${tr(Math.abs(q-g[yer]))} puan.`;
}
const kimSec=$('#kim');AD.forEach((ad,i)=>{const o=yap('option','',ad);o.value=i;o.selected=i===kim;kimSec.append(o);});
kimSec.onchange=()=>{kim=+kimSec.value;grafik();};kaydir.oninput=()=>{yer=+kaydir.value;grafik();};
$$('#sure button').forEach(b=>b.onclick=()=>{$$('#sure button').forEach(d=>d.setAttribute('aria-pressed',d===b));uzun=b.dataset.u==='1';grafik();});
const bul=e=>{const i=Math.max(bas,Math.min(son,Math.round((e.clientX-svg.getBoundingClientRect().left-X0)/XA)+bas));if(i!==yer){yer=i;grafik();}};
svg.onpointermove=svg.onpointerdown=bul;addEventListener('resize',()=>{grafik();erime();});

/* Küçük çizgi: veri dosyalarındaki son iki yıl */
function minik(el,v){const W=200,H=52,en=Math.min(...v),bo=Math.max(...v),d=v.map((q,i)=>(i?'L':'M')+(i/(v.length-1)*(W-8)+4).toFixed(1)+' '+(H-6-(q-en)/((bo-en)||1)*(H-12)).toFixed(1)).join('');el.replaceChildren(cizgi('path',{d,class:'gercek','vector-effect':'non-scaling-stroke'}));}
$$('[data-seri]').forEach(e=>al('series/'+e.dataset.seri+'.json').then(s=>{
  const p=s.points.slice(-24),a=p[p.length-1],b=p[p.length-2],f=(a[1]/b[1]-1)*100;
  e.querySelector('b').textContent=tr(a[1],+e.dataset.hane)+(e.dataset.birim||'');
  e.querySelector('small').textContent=EN?`${AY[+a[0].slice(5,7)-1]} average, ${f<0?'down':'up'} ${tr(Math.abs(f),1)}% on the month`:`${AY[+a[0].slice(5,7)-1]} ortalaması, bir ayda ${yz(tr(Math.abs(f),1))} ${f<0?'düştü':'arttı'}`;
  minik(e.querySelector('svg'),p.map(q=>q[1]));
}).catch(h=>{console.warn(h);e.hidden=true;}));

/* Alım gücü: 2018 sonundaki 100 liranın bugünkü karşılığı */
function erime(){
  const s=$('#erime'),W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;let e=100;const v=[100,...skor.g.map(q=>1e4/(e*=1+q/100))],n=v.length-1,X=i=>i/n*(W-4)+2,Y=q=>10+(100-q)/100*(H-40);
  const d=v.map((q,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(q).toFixed(1)).join('');
  s.replaceChildren(cizgi('path',{d:d+`L${X(n)} ${Y(0)}L${X(0)} ${Y(0)}Z`,class:'dolgu'}),cizgi('line',{x1:0,x2:W,y1:Y(0),y2:Y(0),class:'sifir'}),cizgi('path',{d,class:'gercek'}),cizgi('circle',{cx:X(n)-5,cy:Y(v[n]),r:7,class:'nt'}),cizgi('text',{x:0,y:H-6},EN?'End of 2018':'2018 sonu'),cizgi('text',{x:W,y:H-6,'text-anchor':'end'},ayAdi(n-1)));
  $('#erSayi').textContent=tr(v[n],1)+' lira';$('#erTeknik').textContent=EN?`What cost 100 lira then costs ${binlik(Math.round(e))} now. Cumulative CPI ${binlik(Math.round(e-100))}%.`:`O gün 100 lira olan şey bugün ${binlik(Math.round(e))} lira. Birikimli TÜFE %${binlik(Math.round(e-100))}.`;
}

/* Sıralama. n=0 tüm aylar; tahmini olmayan ay o modelin ortalamasına girmez. */
const hata=n=>skor.t.map(t=>{const h=t.map((v,i)=>v===null?null:v-skor.g[i]).slice(-n).filter(v=>v!==null),o=f=>h.reduce((a,b)=>a+f(b),0)/h.length;return h.length?{mae:o(Math.abs),rmse:Math.sqrt(o(v=>v*v))}:null;});
function sirala(){
  const m=hata(donem),s=m.map((_,i)=>i).sort((a,b)=>((m[a]||{}).mae??99)-((m[b]||{}).mae??99)),en=Math.max(...m.map(e=>e?e.mae:0));
  $('#tablo').replaceChildren(...s.map((i,k)=>{const e=m[i],z=bant&&bant.find(z=>z.model===KOD[i]&&z.window===(donem?'son 24 ay':'2019→bugün')),r=yap('tr'),h=yap('th','',AD[i]),c=yap('td','cubuk'),u=yap('i');h.scope='row';c.setAttribute('aria-hidden','true');u.style.width=(e?e.mae/en*100:0)+'%';if(!k)r.className='bir';c.append(u);
    r.append(yap('td','no',k+1),h,c,yap('td','kr',e?para(e.mae):'–'),yap('td','',e?tr(e.mae):'–'),yap('td','',e?tr(e.rmse):'–'),yap('td','',z?yz(Math.round(z.hit80_rate*100)):'–'));return r;}));
  // Başlık anketin önde olduğunu söylüyor; yeni ay bunu değiştirirse yazı da değişsin.
  const bir=n=>{const h=hata(n).map(e=>e?e.mae:99);return h.indexOf(Math.min(...h));},a=bir(0),z=bir(24);
  if(a||z)$('#siraBas').textContent=a?(EN?`Leading now: ${AD[a]}`:`Şu an önde: ${AD[a]}`):(EN?'Over the long run, humans still lead':'Uzun vadede hâlâ insan önde');
}
$$('#donem button').forEach(b=>b.onclick=()=>{$$('#donem button').forEach(d=>d.setAttribute('aria-pressed',d===b));donem=+b.dataset.n;sirala();});
const hepsi=()=>{$('#gecenAy').textContent=yz(tr(skor.g[skor.g.length-1]));sirala();grafik();erime();};hepsi();
al('scores.json').then(s=>{bant=s.scores;sirala();}).catch(e=>console.warn('bant isabeti yüklenemedi',e));
cek(DEPO+'oyun.json').then(o=>{if(!o.t||o.t.length!==AD.length||o.g.length<VERI.g.length)return;skor=o;yer=null;hepsi();}).catch(e=>console.warn('sıralama yayınla gelen kopyadan',e));

/* Soru */
const q=$('#q'),cevap=$('#cevap');
$$('#ornek button').forEach(b=>b.onclick=()=>{q.value=b.textContent;$('#f').requestSubmit();});
$('#f').onsubmit=async e=>{
  e.preventDefault();const soru=q.value.trim();if(!soru){q.focus();return;}cevap.textContent=EN?'Looking…':'Bakıyorum…';
  try{const r=await fetch(KOK+'api/sohbet',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({soru,dil:EN?'en':'tr'})});if(r.status===429){cevap.textContent=EN?'Too many questions at once. Try again in a minute.':'Çok hızlı soru geldi. Bir dakika sonra tekrar dene.';return;}if(!r.ok)throw Error(r.status);const y=await r.json();cevap.textContent=y.cevap+(y.dikkat?`\n\n${EN?'Note: one of these numbers is not in the site data.':'Dikkat: '+y.dikkat}`:'');}
  catch(h){console.warn(h);cevap.textContent=EN?'No answer right now. Questions only work on the live site.':'Şu an cevap alamadım. Soru gönderme yalnız canlı sitede çalışır.';}
};
}
