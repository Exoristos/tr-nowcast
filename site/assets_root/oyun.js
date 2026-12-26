{
// Her nokta bir kuruş: ziyaretçi sütunu yükseltir, gerçekleşen kuruşlar üstüne yağar.
const TUR=[35,42,54,84,94],O=D.oyun,sahne=$('[data-sahne=oyun]'),g=$('#g'),ac=$('#ac'),sonuc=$('#sonuc'),yaris=$('#yaris'),kol=$('#kol'),gercek=$('#gercek');
let tur=0,tut=false,bitti=false,hata=[];
const kolYaz=()=>{kol.style.bottom=O.tahmin/O.ust*100+'%';kol.firstChild.textContent=tr(O.tahmin,1);};
function soyle(v){if(O.acik||bitti)return;O.tahmin=Math.max(0,Math.min(15,Math.round(v*10)/10));g.value=O.tahmin;g.setAttribute('aria-valuetext',EN?tr(O.tahmin,1)+' percent':'yüzde '+tr(O.tahmin,1));if(O.tahmin>O.ust-.5)O.ust=Math.min(16,O.tahmin+2);kolYaz();uyandir();}
function kur(){
  O.acik=false;bitti=false;O.a=TUR[tur];const o=VERI.g[O.a-1];O.ust=Math.max(5,...VERI.g.slice(O.a-11,O.a))*1.25;
  $('#oyunAy').textContent=ayAdi(O.a);$('#oyunBas').textContent=ayAdi(O.a-11);ac.textContent=EN?'Let it rain':'Kuruşları yağdır';g.disabled=false;yaris.replaceChildren();gercek.textContent='';
  sonuc.textContent=EN?`${ayAdi(O.a)}. The month before, 100 lira needed ${para(o)} more. How much this time?`:`${ayAdi(O.a)}. Bir önceki ay 100 liraya ${para(o)} eklenmişti. Bu ay ne kadar?`;soyle(Math.round(o*10)/10);
}
function liste(l,ben){yaris.replaceChildren(...[...l,[EN?'You':'Sen',ben,1]].sort((a,b)=>a[1]-b[1]).map(([ad,v,m])=>{const e=yap('li',m?'ben':'');e.append(yap('span','',ad),yap('span','',(EN?'off by ':'')+tr(v)+(EN?'':' puan')));return e;}));}
function goster(){
  const a=O.a,ger=VERI.g[a],f=Math.abs(O.tahmin-ger);hata.push(f);O.acik=true;g.disabled=true;O.ust=Math.max(5,ger,O.tahmin,...VERI.g.slice(a-11,a))*1.1;kolYaz();gercek.textContent=tr(ger);
  const l=AD.map((ad,m)=>[ad,VERI.t[m][a]]).filter(e=>e[1]!==null).map(([ad,v])=>[ad,Math.abs(v-ger)]),n=l.filter(e=>e[1]>f).length;
  sonuc.replaceChildren(yap('b','',EN?`${para(ger)} came down. `:`${para(ger)} yağdı. `),EN?`You were off by ${para(f)} and beat ${n||'none'} of the ${l.length} forecasters.`:`${para(f)} yanıldın, ${l.length} tahminciden ${n===l.length?'hepsini geçtin.':n?n+' tanesini geçtin.':'hiçbirini geçemedin.'}`);
  liste(l,f);ac.textContent=tur<TUR.length-1?(EN?'Next month':'Sıradaki ay'):(EN?'My result':'Sonucum');D.yagmur?.();
}
function bitir(){
  bitti=true;const ort=l=>l.reduce((a,b)=>a+b,0)/l.length,ben=ort(hata),d=AD.map((ad,m)=>[ad,ort(TUR.filter(a=>VERI.t[m][a]!==null).map(a=>Math.abs(VERI.t[m][a]-VERI.g[a])))]),yer=d.filter(e=>e[1]<ben).length+1;
  sonuc.replaceChildren(yap('b','',EN?`You came ${yer}${['st','nd','rd'][yer-1]??'th'} out of nine. `:`Dokuz kişide ${yer}. oldun. `),EN?`Over five months you were off by ${para(ben)} per 100 lira on average.`:`Beş ayda 100 lira başına ortalama ${para(ben)} yanıldın.`);
  liste(d,ben);ac.textContent=EN?'Play again':'Baştan oyna';
}
ac.onclick=()=>{if(bitti){tur=0;hata=[];kur();}else if(!O.acik)goster();else if(tur<TUR.length-1){tur++;kur();}else bitir();};
g.oninput=()=>soyle(+g.value);
const oku=e=>{const r=sahne.getBoundingClientRect();soyle((r.bottom-e.clientY)/r.height*O.ust);};
sahne.onpointerdown=e=>{if(O.acik)return;tut=true;sahne.setPointerCapture(e.pointerId);oku(e);};sahne.onpointermove=e=>{if(tut)oku(e);};sahne.onpointerup=sahne.onpointercancel=()=>{tut=false;};
D.kur=kur;
}
